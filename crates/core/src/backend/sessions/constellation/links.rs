//! Discovery, comparison and display sparsity have independent budgets.
//! Time is useful for ordering and tie-breaking, never as a match signal.
use super::{
    evidence::Record,
    passages::Ranking,
    questions::{self, Cue},
};
use serde_json::{json, Value};
use std::{
    cmp::Reverse,
    collections::{BTreeMap, BTreeSet},
};

const VISITS: usize = 2048;
const COMPARISONS: usize = 32;

#[derive(PartialEq, Eq, PartialOrd, Ord, Copy, Clone)]
enum Key<'a> {
    Branch(&'a str),
    Target(i64),
    Term(&'a str),
    Band(u8, u8),
    Question(&'a str),
}

fn keys(record: &Record) -> Vec<Key<'_>> {
    let mut keys = Vec::new();
    if !record.branch.is_empty() {
        keys.push(Key::Branch(&record.branch));
    }
    keys.extend(record.targets.iter().copied().map(Key::Target));
    keys.extend(record.terms.keys().map(|term| Key::Term(term)));
    // Interior questions have a separate frequency table. They cannot
    // turn an earlier, discriminating title term into a common word.
    keys.extend(
        record
            .questions
            .words
            .keys()
            .map(|term| Key::Question(term)),
    );
    // Eight small sign buckets nominate candidates only. The actual
    // comparison below uses the full normalized vector, never this sketch.
    for fragment in record.fragments.iter().filter(|f| !f.interior) {
        for (band, chunk) in fragment.vector.chunks_exact(8).take(8).enumerate() {
            let bits = chunk
                .iter()
                .fold(0u8, |bits, v| (bits << 1) | u8::from(*v > 0.0));
            keys.push(Key::Band(band as u8, bits));
        }
    }
    keys.sort_unstable();
    keys.dedup();
    keys
}

struct Index<'a> {
    postings: BTreeMap<Key<'a>, Vec<usize>>,
    identities: BTreeMap<&'a str, Option<usize>>,
    n: usize,
}

impl<'a> Index<'a> {
    fn new(records: &[&'a Record]) -> Self {
        let mut index = Self {
            postings: BTreeMap::new(),
            identities: BTreeMap::new(),
            n: records.len(),
        };
        for (i, record) in records.iter().enumerate() {
            index
                .identities
                .entry(&record.external)
                .and_modify(|value| *value = None)
                .or_insert(Some(i));
            for key in keys(record) {
                index.postings.entry(key).or_default().push(i);
            }
        }
        index
    }

    fn useful(&self, key: Key) -> bool {
        let count = self.postings.get(&key).map_or(0, Vec::len);
        match key {
            Key::Term(_) | Key::Question(_) => count <= (self.n / 5).clamp(5, 96),
            Key::Target(_) => count <= (self.n / 10).clamp(4, 32),
            _ => true,
        }
    }

    fn candidates(&self, i: usize, records: &[&Record]) -> Vec<usize> {
        let record = records[i];
        let mut scores = BTreeMap::<usize, u16>::new();
        let mut budget = VISITS;
        for key in keys(record) {
            if budget == 0 {
                break;
            }
            if !self.useful(key) {
                continue;
            }
            let posting = &self.postings[&key];
            let (weight, window) = match key {
                Key::Target(_) => (10, 32),
                Key::Branch(branch) => (if focused(branch) { 6 } else { 1 }, 48),
                Key::Term(_) | Key::Question(_) => (2, 32),
                Key::Band(..) => (1, 16),
            };
            let limit = budget.min(window);
            let pos = posting.partition_point(|other| *other < i);
            let start = pos
                .saturating_sub(limit / 2)
                .min(posting.len().saturating_sub(limit));
            for &other in posting[start..].iter().take(limit) {
                budget -= 1;
                if other != i {
                    // Title weight requires two visible occurrences, just as
                    // in compare. Context hits cannot borrow it from one side.
                    let weight = match key {
                        Key::Term(term) if record.terms[term] && records[other].terms[term] => 6,
                        Key::Question(term)
                            if record.terms.contains_key(term)
                                && records[other].terms.contains_key(term) =>
                        {
                            continue
                        }
                        _ => weight,
                    };
                    *scores.entry(other).or_default() += weight;
                }
            }
        }
        let mut ranked = scores.into_iter().collect::<Vec<_>>();
        ranked.sort_unstable_by_key(|&(j, count)| (Reverse(count), i.abs_diff(j), j));
        ranked
            .into_iter()
            .take(COMPARISONS)
            .map(|(j, _)| j)
            .collect()
    }
}

fn focused(branch: &str) -> bool {
    !matches!(
        branch,
        "" | "main" | "master" | "develop" | "development" | "trunk" | "dev" | "release"
    )
}

fn semantic_match(a: &Record, b: &Record) -> bool {
    a.fragments.iter().filter(|f| !f.interior).any(|first| {
        b.fragments
            .iter()
            .any(|second| !second.interior && first.matches(second))
    })
}

struct Link {
    from: usize,
    to: usize,
    score: usize,
    supplemental: bool,
    related: bool,
    handoff: bool,
    questions: questions::Match,
    reasons: Value,
}

fn compare(
    records: &[&Record],
    index: &Index,
    ranking: &Ranking,
    i: usize,
    j: usize,
    handoff: bool,
) -> Option<Link> {
    let (a, b) = (records[i], records[j]);
    let branch = !a.branch.is_empty() && a.branch == b.branch;
    let same_topic_branch = branch && focused(&a.branch);
    let mut common = Vec::new();
    let mut context = 0;
    let mut clipped = None;
    for (term, &visible) in &a.terms {
        if let Some(&other) = b.terms.get(term) {
            if !index.useful(Key::Term(term)) {
                continue;
            }
            if visible && other {
                common.push(term);
            } else {
                // Keep a confirmed partial identifier in the context count.
                // Only its visible fragment can be quoted as evidence.
                if visible {
                    clipped = clipped.or_else(|| b.title_fragment(term));
                } else if other {
                    clipped = clipped.or_else(|| a.title_fragment(term));
                }
                context += 1;
            }
        }
    }
    let targets = a
        .targets
        .intersection(&b.targets)
        .filter(|id| index.useful(Key::Target(**id)))
        .count();
    let named_work = clipped.is_some() || common.iter().any(|word| word.contains(['-', '/', '#']));
    let questions = if handoff {
        questions::Match::handoff(a, b)
    } else {
        questions::compare(
            a,
            b,
            |word| {
                let key = Key::Question(word);
                index.useful(key).then(|| index.postings[&key].len())
            },
            same_topic_branch,
            ranking,
        )
    };
    if questions.conflicting && !named_work && targets == 0 {
        return None;
    }
    let same_ticket = a
        .ticket
        .as_ref()
        .is_some_and(|key| b.ticket.as_ref() == Some(key) && common.contains(&key));
    // A generic title can repeat the template of two different tickets.
    // Check the sampled questions before deciding. They can also establish
    // a shared third ticket despite two different title keys.
    if let (Some(left), Some(right)) = (&a.ticket, &b.ticket) {
        if left != right
            && !handoff
            && !named_work
            && targets == 0
            && questions.reason != Some(Cue::Ticket)
            && !a.questions.words.contains_key(right)
            && !b.questions.words.contains_key(left)
            && !a.terms.contains_key(right)
            && !b.terms.contains_key(left)
        {
            return None;
        }
    }
    let topic = common.len() * 2 + context.min(3);
    // A bucket hit alone cannot admit a cross-branch link. Avoid up to
    // sixteen full-vector comparisons when no other signal could qualify.
    let semantic = questions.reason == Some(Cue::Passage)
        || (same_topic_branch || topic > 0 || targets > 0 || handoff) && semantic_match(a, b);
    // If both conversations have actual questions, conversational glue
    // alone cannot supply the two context clues for a branch match.
    let branch_topic = topic >= 2
        && (!common.is_empty()
            || a.questions.events.is_empty()
            || b.questions.events.is_empty()
            || questions.distinct >= 2);
    if questions.outmatched
        && a.before(b)
        && same_topic_branch
        && !named_work
        && targets == 0
        && !semantic
        && topic < 4
        && !matches!(questions.reason, Some(Cue::Ticket | Cue::Identifier))
    {
        return None;
    }
    let matched = same_ticket
        || (named_work && (branch || topic > 2))
        || topic >= 4
        || targets >= 2
        || (targets > 0 && topic >= 2)
        || (semantic && (topic >= 2 || targets > 0))
        || (same_topic_branch && (branch_topic || targets > 0 || semantic));
    // Renamed conversations can retain one context term and a close passage.
    // Use spare capacity only. This cannot displace a better-supported route.
    let supplemental = !handoff && !matched;
    if supplemental && questions.reason.is_none() && !(semantic && topic == 1) {
        return None;
    }
    let ordered = a.before(b);
    // A direct request has an explicit direction. Do not contradict
    // observations if that request appears to name a future Session.
    let contrary = b.before(a);
    let related = if handoff {
        contrary || a.handoffs.contains(&b.external)
    } else {
        !ordered
    };
    let score = usize::from(handoff) * 100
        + usize::from(same_topic_branch) * 5
        + usize::from(branch)
        + topic.min(8)
        + targets.min(3) * 4
        + usize::from(semantic) * 3
        + if supplemental {
            usize::from(questions.terms.min(4))
                + usize::from(questions.reason == Some(Cue::Ticket)) * 4
        } else {
            0
        };
    // Show specific identifiers and uncommon terms before routine overlap.
    common.sort_by_key(|word| {
        (
            !word.contains(['-', '/', '#']),
            index.postings[&Key::Term(word)].len(),
        )
    });
    let label = clipped.map(|shown| format!("{shown}…"));
    if let Some(partial) = &label {
        common.insert(0, partial);
    }
    common.truncate(3);
    let semantic = semantic || questions.reason == Some(Cue::Closest);
    let mut reasons = json!({"handoff":handoff,"branch":branch,"terms":common,"context":context,"targets":targets,"semantic":semantic});
    if questions.terms > 0 {
        reasons["question"] = json!(questions.reason.unwrap_or(Cue::Terms));
    }
    Some(Link {
        from: i,
        to: j,
        score,
        supplemental,
        related,
        handoff,
        questions,
        reasons,
    })
}

pub(super) fn infer(input: &[Record]) -> Vec<Value> {
    let mut records = input.iter().collect::<Vec<_>>();
    records.sort_unstable_by_key(|record| (record.first.unwrap_or(i64::MAX), record.id));
    let index = Index::new(&records);
    let mut pairs = BTreeSet::new();
    let mut handoffs = BTreeMap::new();
    for (i, record) in records.iter().enumerate() {
        for external in &record.handoffs {
            if let Some(&Some(j)) = index.identities.get(external.as_str()) {
                if j != i {
                    handoffs.insert((i.min(j), i.max(j)), (j, i));
                }
            }
        }
        for j in index.candidates(i, &records) {
            pairs.insert((i.min(j), i.max(j)));
        }
    }
    pairs.extend(handoffs.keys().copied());
    let ranking = Ranking::new(&records, &pairs);
    let mut links = Vec::new();
    for pair in pairs {
        let explicit = handoffs.get(&pair);
        let (i, j) = explicit.copied().unwrap_or(pair);
        if let Some(link) = compare(&records, &index, &ranking, i, j, explicit.is_some()) {
            links.push(link);
        }
    }
    links.sort_unstable_by_key(|l| {
        (
            l.supplemental,
            Reverse(l.score),
            l.from.abs_diff(l.to),
            l.from,
            l.to,
        )
    });
    let mut incoming = vec![BTreeMap::<usize, questions::Match>::new(); records.len()];
    let mut outgoing = incoming.clone();
    let mut neighbors = vec![0; records.len()];
    links.retain(|link| {
        let (i, j) = (link.from, link.to);
        if link.related {
            if !link.handoff && (neighbors[i] >= 2 || neighbors[j] >= 2) {
                return false;
            }
            neighbors[i] += 1;
            neighbors[j] += 1;
        } else {
            // A stronger or equally strong two-hop route already explains
            // this pair. Skip the shortcut before spending either endpoint's
            // capacity so a distinct continuation can still be considered.
            if !link.handoff
                && (outgoing[i].len() >= 3
                    || incoming[j].len() >= 2
                    || outgoing[i].iter().any(|(via, arrival)| {
                        incoming[j]
                            .get(via)
                            .is_some_and(|exit| !arrival.separate(exit, records[*via]))
                    }))
            {
                return false;
            }
            outgoing[i].insert(j, link.questions);
            incoming[j].insert(i, link.questions);
        }
        true
    });
    // The two connections at a multi-topic Session can both be real
    // without being successive steps of the same work. Keep both links
    // visible, and report just the turns a path must not take through it.
    links
        .into_iter()
        .map(|link| {
            let (a, b) = (records[link.from], records[link.to]);
            let mut row = json!({
                "from":a.id,"to":b.id,
                "kind":if link.related{"related"}else{"flow"},"reasons":link.reasons
            });
            if let Some(locations) = link.questions.locations(a, b) {
                row["questions"] = locations;
            }
            if !link.related {
                let separate: Vec<_> = incoming[link.from]
                    .iter()
                    .filter(|(_, arrival)| arrival.separate(&link.questions, a))
                    .map(|(&index, _)| records[index].id)
                    .collect();
                if !separate.is_empty() {
                    row["separate_from"] = json!(separate);
                }
            }
            row
        })
        .collect()
}
