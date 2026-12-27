//! A turn is a unit of evidence. Two unrelated questions in the same
//! conversation must not jointly supply the missing half of a match.
use super::{
    evidence::{request_text, Record},
    passages::{Ranking, CORROBORATED},
};
use crate::backend::{ingest, sessions::queries::has_legacy_claude_text, Result};
use rusqlite::{params, Connection, OptionalExtension, Row};
use serde::Serialize;
use std::collections::{BTreeMap, BTreeSet};

const INTERIOR: usize = 8;
const LIMIT: usize = INTERIOR + 4;

struct Sample {
    id: String,
    sequence: i64,
    text: String,
}

fn sample(row: &Row<'_>) -> rusqlite::Result<Sample> {
    Ok(Sample {
        id: row.get(0)?,
        sequence: row.get(1)?,
        text: row.get(2)?,
    })
}

// Use the existing (session, sequence, event type, source line) index.
// Short histories need only one query. For longer ones seek into disjoint
// intervals so arbitrarily long tool runs do not multiply the scan cost.
fn samples(conn: &Connection, id: i64) -> Result<Vec<Sample>> {
    const SELECT: &str = "SELECT id,sequence,substr(text,1,1201) FROM activity_events
        WHERE session_id=? AND event_type='message' AND role='user' AND text IS NOT NULL";
    let mut head = conn.prepare_cached(&format!(
        "{SELECT} ORDER BY sequence,event_type,source_line LIMIT ?"
    ))?;
    let mut rows = head
        .query_map(params![id, LIMIT + 1], sample)?
        .collect::<rusqlite::Result<Vec<_>>>()?;
    if rows.len() <= LIMIT {
        return Ok(rows);
    }
    rows.truncate(2);
    let mut tail = conn.prepare_cached(&format!(
        "{SELECT} ORDER BY sequence DESC,event_type DESC,source_line DESC LIMIT 2"
    ))?;
    let last = tail
        .query_map([id], sample)?
        .collect::<rusqlite::Result<Vec<_>>>()?;
    let start = i128::from(rows[1].sequence) + 1;
    let width = i128::from(last[1].sequence) - start;
    let mut middle = conn.prepare_cached(&format!(
        "{SELECT} AND sequence >= ? AND sequence < ? ORDER BY sequence,event_type,source_line LIMIT 1"
    ))?;
    for n in 0..INTERIOR {
        let boundary = |k: usize| start + width * k as i128 / INTERIOR as i128;
        let (low, high) = (boundary(n), boundary(n + 1));
        if low < high {
            if let Some(row) = middle
                .query_row(params![id, low as i64, high as i64], sample)
                .optional()?
            {
                rows.push(row);
            }
        }
    }
    rows.extend(last.into_iter().rev());
    Ok(rows)
}

// Bit zero is the displayed title. The other bits address sampled user
// messages, in source order. Neither terms nor masks enter the response.
#[derive(Default)]
pub(super) struct Questions {
    pub events: Vec<String>,
    pub words: BTreeMap<String, u16>,
    tickets: BTreeMap<String, u16>,
    pub handoffs: BTreeMap<String, String>,
}

impl Questions {
    fn add(&mut self, id: String, text: &str) {
        self.events.push(id);
        let bit = 1 << self.events.len();
        let mut question = Record::default();
        // Apply exactly the title tokenizer, including case and clipping.
        // This private record never contributes public title terms.
        question.collect_terms(text, true);
        if let Some(ticket) = question.ticket {
            *self.tickets.entry(ticket).or_default() |= bit;
        }
        for word in question.terms.into_keys() {
            if informative(&word) {
                *self.words.entry(word).or_default() |= bit;
            }
        }
    }

    fn title_question(&self) -> Option<usize> {
        let positions_in_common = self
            .words
            .values()
            .filter(|bits| **bits & 1 != 0)
            .copied()
            .reduce(|bits, next| bits & next)?;
        positions(positions_in_common & !1).last()
    }

    fn keyed(&self) -> u16 {
        self.tickets.values().fold(0, |all, mask| all | mask)
    }

    fn connected(&self, x: usize, y: usize) -> bool {
        let both = (1 << x) | (1 << y);
        self.words
            .values()
            .any(|positions| positions & both == both)
    }

    fn event(&self, pos: usize) -> Option<&str> {
        pos.checked_sub(1)
            .and_then(|i| self.events.get(i))
            .map(String::as_str)
    }
}

// Frequent conversational glue is particularly misleading when two
// otherwise unrelated requests both have a long preamble.
fn informative(word: &str) -> bool {
    static GLUE: std::sync::LazyLock<BTreeSet<&str>> = std::sync::LazyLock::new(|| {
        "after again any back because before both but does during each else end even every first
         get gets have has had here how just keep last like more most much next only other out over
         our same should show some still take than then there these they their those through too
         under until want was were when where which while will without why would could now
         한번 다시 대한 해당 위한 위해 이번에는 아직 같이 이것 이건 이걸 여기 저기 그대로
         어떻게 이런 그러면 그리고 일단 지금 보면 해서 하면 해보자 해줄래 해줘 해주세요
         하는 있는 없다 없다면 하는지 같은데 있어요 싶어 되는 다른 이후 나머지 그걸 알려줘"
            .split_whitespace()
            .collect()
    });
    !GLUE.contains(word)
}

pub(super) fn read(conn: &Connection, record: &mut Record, claude: bool) -> Result<()> {
    let legacy = claude && has_legacy_claude_text(conn, record.id)?;
    let rows = samples(conn, record.id)?;
    let count = rows.len();
    for (word, visible) in &record.terms {
        if *visible && informative(word) {
            record.questions.words.insert(word.clone(), 1);
        }
    }
    if let Some(key) = &record.ticket {
        record.questions.tickets.insert(key.clone(), 1);
    }
    // Preserve the original edge-term budget and ordering independently
    // of the new interior evidence.
    let mut ordered = Vec::with_capacity(count);
    for mut row in rows {
        if let Some((end, _)) = row.text.char_indices().nth(1200) {
            // The old importer kept task notifications as user text. A
            // truncated envelope has no closing tag to verify in the reader.
            if legacy && row.text.trim_start().starts_with('<') {
                continue;
            }
            // A cut through a name or UUID cannot become a complete cue.
            row.text.truncate(end);
            let boundary = row.text.rfind(char::is_whitespace).unwrap_or(0);
            row.text.truncate(boundary);
        }
        if legacy {
            let Some(text) = ingest::stored_claude_user_text(&row.text) else {
                continue;
            };
            row.text = text;
        }
        if !Record::is_request(&row.text) {
            row.text.clear();
        } else if let std::borrow::Cow::Owned(cleaned) = request_text(&row.text) {
            row.text = cleaned;
        }
        ordered.push(row);
    }
    let ends = ordered
        .iter()
        .take(2)
        .chain(ordered.iter().skip(2).rev().take(2));
    for row in ends.clone() {
        record.request_terms(&row.text);
    }
    for row in ends.chain(ordered.iter().skip(2).take(ordered.len().saturating_sub(4))) {
        if row.text.is_empty() {
            continue;
        }
        let handoffs = Record::resume_ids(&row.text);
        for id in handoffs {
            if record.handoffs.len() < 8 || record.handoffs.contains(&id) {
                record.handoffs.insert(id.clone());
                record.questions.handoffs.insert(id, row.id.clone());
            }
        }
    }
    for row in ordered {
        if !row.text.is_empty() {
            record.questions.add(row.id, &row.text);
        }
    }
    Ok(())
}

#[derive(Clone, Copy, PartialEq, Eq, Serialize)]
#[serde(rename_all = "lowercase")]
pub(super) enum Cue {
    Ticket,
    Identifier,
    Passage,
    Closest,
    Branch,
    Title,
    Repeated,
    Terms,
}

// Presence in one question on each side is useful for locating text.
// Promoting a new edge requires separate corroboration.
#[derive(Clone, Copy, Default)]
pub(super) struct Match {
    from: usize,
    to: usize,
    pub terms: u8,
    pub reason: Option<Cue>,
    source: u16,
    destination: u16,
    pub distinct: usize,
    pub conflicting: bool,
    pub outmatched: bool,
}

impl Match {
    pub fn handoff(origin: &Record, receiver: &Record) -> Self {
        let requests = &receiver.questions;
        let Some(id) = requests.handoffs.get(&origin.external) else {
            return Self::default();
        };
        let Some(i) = requests.events.iter().position(|event| event == id) else {
            return Self::default();
        };
        let to = i + 1;
        // A request naming just the original ID gives a position, but
        // does not say which of several later tasks is the same work.
        let destination = if let Some((key, _)) = requests
            .tickets
            .iter()
            .find(|(_, mask)| **mask & (1 << to) != 0)
        {
            requests.words[key] & !1
        } else {
            requests
                .words
                .values()
                .filter(|mask| **mask & (1 << to) != 0)
                .fold(0, |all, mask| all | mask)
                & !1
        };
        Self {
            to,
            destination,
            ..Self::default()
        }
    }

    pub fn separate(&self, next: &Self, via: &Record) -> bool {
        if self.destination == 0 || next.source == 0 || self.destination & next.source != 0 {
            return false;
        }
        let keyed = via.questions.keyed();
        if keyed & (1 << self.to) != 0 && keyed & (1 << next.from) != 0 {
            return true;
        }
        // Within a conversation, the next question may refer back to the
        // same task without repeating the phrase that matched its neighbor.
        let fragment = |pos| {
            let id = via.questions.event(pos)?;
            via.fragments
                .iter()
                .find(|f| f.question.as_deref() == Some(id))
        };
        !fragment(self.to)
            .zip(fragment(next.from))
            .and_then(|(a, b)| a.similarity(b))
            .is_some_and(|s| s >= CORROBORATED)
    }

    pub fn locations(&self, a: &Record, b: &Record) -> Option<serde_json::Value> {
        let from = a.questions.event(self.from);
        let to = b.questions.event(self.to);
        // Event IDs generated by the importer are opaque local hashes.
        // A legacy row with a different kind of identifier has no shortcut.
        let local = |id: &&str| id.len() == 64 && id.bytes().all(|ch| ch.is_ascii_hexdigit());
        let from = from.filter(local);
        let to = to.filter(local);
        (from.is_some() || to.is_some()).then(|| serde_json::json!({"from":from,"to":to}))
    }
}

fn positions(mut mask: u16) -> impl Iterator<Item = usize> {
    std::iter::from_fn(move || {
        if mask == 0 {
            return None;
        }
        let pos = mask.trailing_zeros() as usize;
        mask &= mask - 1;
        Some(pos)
    })
}

#[derive(Clone, Copy, Default)]
struct Overlap {
    count: u8,
    exclusive: u8,
    ticket: bool,
    named: bool,
    source: u16,
    destination: u16,
}

// Count each word once per pair of requests. A visible title can supply
// evidence at one end, but is never presented as a question.
pub(super) fn compare(
    left: &Record,
    right: &Record,
    frequency: impl Fn(&str) -> Option<usize>,
    same_branch: bool,
    ranking: &Ranking,
) -> Match {
    let (a, b) = (&left.questions, &right.questions);
    let mut pairs = [[Overlap::default(); LIMIT + 1]; LIMIT + 1];
    let mut shared = Vec::new();
    for (word, &left) in &a.words {
        let Some(&right) = b.words.get(word) else {
            continue;
        };
        let Some(n) = frequency(word) else { continue };
        let lt = a.tickets.get(word).copied().unwrap_or_default();
        let rt = b.tickets.get(word).copied().unwrap_or_default();
        shared.push((left, right));
        for i in positions(left) {
            for j in positions(right) {
                if i == 0 && j == 0 {
                    continue;
                }
                let overlap = &mut pairs[i][j];
                // When a unique key identifies the work, ordinary words
                // shared by two tasks must not bridge their timelines.
                if lt & (1 << i) != 0 && rt & (1 << j) != 0 {
                    overlap.ticket = true;
                    overlap.source = left & !1;
                    overlap.destination = right & !1;
                }
                overlap.named |= word.contains(['/', '_']);
                overlap.count += 1;
                overlap.exclusive += u8::from(n == 2);
                // Include later requests carrying the same clue. A question
                // that mentions both lines of work can bridge them at a join.
                if !overlap.ticket && i != 0 {
                    overlap.source |= left & !1;
                }
                if !overlap.ticket && j != 0 {
                    overlap.destination |= right & !1;
                }
            }
        }
    }
    if shared.is_empty() {
        return Match::default();
    }
    let mut best = Match {
        distinct: shared.len(),
        ..Match::default()
    };
    let mut rank = (false, false, false, 0, 0, 0);
    let mut witnesses = Vec::new();
    // A title that repeats a request inherits that request's constraint.
    // Otherwise the same rejected pair can re-enter through the title and
    // get its two incompatible question anchors back at the end.
    let (left_title, right_title) = (a.title_question(), b.title_question());
    let keyed = |questions: &Questions, title: Option<usize>| {
        let mask = questions.keyed();
        if title.is_some_and(|pos| mask & (1 << pos) != 0) {
            mask | 1
        } else {
            mask
        }
    };
    let (left_keys, right_keys) = (keyed(a, left_title), keyed(b, right_title));
    let mut conflict = false;
    let mut outmatched = None;
    for (i, row) in pairs.iter().enumerate().take(a.events.len() + 1) {
        for (j, pair) in row.iter().enumerate().take(b.events.len() + 1) {
            if pair.count == 0 {
                continue;
            }
            // A repeated request template belongs to its own ticket. A
            // different pair of questions can still explain a real link.
            if !pair.ticket && left_keys & (1 << i) != 0 && right_keys & (1 << j) != 0 {
                conflict = true;
                continue;
            }
            let both = i != 0 && j != 0;
            let mut closest = false;
            if let (Some(from), Some(to)) = (a.event(i), b.event(j)) {
                let ranked = ranking.compare(left.id, from, right.id, to);
                closest = pair.exclusive > 0 && ranked.as_ref().is_some_and(|r| r.reciprocal);
                outmatched =
                    Some(outmatched.unwrap_or(true) && ranked.is_some_and(|r| r.outmatched));
            }
            let passage = both
                && pair.exclusive > 0
                && !pair.ticket
                && !pair.named
                && left.fragments.iter().any(|f| {
                    f.question.as_deref() == a.event(i)
                        && right.fragments.iter().any(|g| {
                            g.question.as_deref() == b.event(j)
                                && (f.interior || g.interior)
                                && f.matches(g)
                        })
                });
            if !pair.ticket && pair.count < 2 && !passage && !closest {
                continue;
            }
            if both {
                witnesses.push((i, j));
            }
            let reason = if pair.ticket {
                Some(Cue::Ticket)
            } else if pair.named && pair.count >= 2 {
                Some(Cue::Identifier)
            } else if passage {
                Some(Cue::Passage)
            } else if closest {
                Some(Cue::Closest)
            } else if same_branch {
                Some(Cue::Branch)
            } else if pair.exclusive >= 2 && (i == 0 || j == 0) {
                let title = if i == 0 { a } else { b };
                (usize::from(pair.count)
                    == title.words.values().filter(|mask| **mask & 1 != 0).count())
                .then_some(Cue::Title)
            } else {
                None
            };
            let score = (pair.ticket, reason.is_some(), both, pair.count, j, i);
            if score > rank {
                rank = score;
                best = Match {
                    conflicting: false,
                    outmatched: false,
                    distinct: shared.len(),
                    from: i,
                    to: j,
                    terms: pair.count,
                    reason,
                    source: pair.source,
                    destination: pair.destination,
                };
            }
        }
    }
    best.outmatched = outmatched == Some(true);
    best.conflicting = conflict && best.terms == 0;
    // A copied checklist is still one clue. A second pair must
    // contribute a different clue on the same topic, in different
    // questions on both sides. Compare only to the strongest pair.
    if best.reason.is_none() && best.from > 0 && best.to > 0 {
        let (i, j) = (best.from, best.to);
        for (k, l) in witnesses {
            if k == i || l == j {
                continue;
            }
            let mut first = false;
            let mut second = false;
            for &(left, right) in &shared {
                let one = left & (1 << i) != 0 && right & (1 << j) != 0;
                let two = left & (1 << k) != 0 && right & (1 << l) != 0;
                first |= one && !two;
                second |= two && !one;
            }
            if first && second && (a.connected(i, k) || b.connected(j, l)) {
                best.reason = Some(Cue::Repeated);
                best.source |= pairs[k][l].source;
                best.destination |= pairs[k][l].destination;
                break;
            }
        }
    }
    // If a complete title supported this link, prefer a user message
    // repeating that very title over a shortcut on only one side.
    if best.reason == Some(Cue::Title) {
        if best.from == 0 {
            best.from = left_title.unwrap_or(0);
        }
        if best.to == 0 {
            best.to = right_title.unwrap_or(0);
        }
        let pair = &pairs[best.from][best.to];
        best.source = pair.source;
        best.destination = pair.destination;
    }
    best
}
