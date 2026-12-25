//! CJK-friendly emphasis for the display grammar.
//!
//! CommonMark 0.31.2 cannot close `**‘인용’**를` or open `이것은**‘강조’**`: a delimiter run
//! between punctuation and a letter is not flanking on that side, so the asterisks stay as text
//! in Korean, Japanese and Chinese prose. The markdown-cjk-friendly amendment
//! (<https://github.com/tats-u/markdown-cjk-friendly>) lets a CJK character stand where
//! CommonMark needs whitespace or punctuation and is identical to CommonMark elsewhere.
//!
//! markdown-rs parses strictly, so this pass pairs only the asterisk runs it left as text, and
//! only when the amended rules accept a pair that the strict rules reject. A run is one or two
//! literal asterisks (escaped asterisks never count) and pairs only within one inline
//! container. Text whose value cannot be aligned with its source, such as text that decoded a
//! character reference, keeps the strict parse.

use ::markdown::{
    mdast,
    unist::{Point, Position},
};
use regex::Regex;
use std::{
    cmp::Ordering,
    collections::{BTreeMap, BTreeSet},
    ops::Range,
    sync::LazyLock,
};

/// Unicode punctuation as CommonMark 0.31.2 defines it: general categories P and S.
static PUNCTUATION: LazyLock<Regex> =
    LazyLock::new(|| Regex::new(r"^[\p{P}\p{S}]$").expect("valid punctuation class"));

/// CJK characters from the amendment's `ranges.md` (Unicode 18): East Asian Width W, F or H
/// without default emoji presentation, plus the Hangul script. Sorted, non-overlapping.
const CJK: &[(u32, u32)] = &[
    (0x1100, 0x11FF),
    (0x20A9, 0x20A9),
    (0x2329, 0x232A),
    (0x2630, 0x2637),
    (0x268A, 0x268F),
    (0x2E80, 0x2E99),
    (0x2E9B, 0x2EF3),
    (0x2F00, 0x2FD5),
    (0x2FF0, 0x303E),
    (0x3041, 0x3096),
    (0x3099, 0x30FF),
    (0x3105, 0x312F),
    (0x3131, 0x318E),
    (0x3190, 0x31E5),
    (0x31EF, 0x321E),
    (0x3220, 0x3247),
    (0x3250, 0xA48C),
    (0xA490, 0xA4C6),
    (0xA960, 0xA97C),
    (0xAC00, 0xD7A3),
    (0xD7B0, 0xD7C6),
    (0xD7CB, 0xD7FB),
    (0xF900, 0xFAFF),
    (0xFE10, 0xFE19),
    (0xFE30, 0xFE52),
    (0xFE54, 0xFE66),
    (0xFE68, 0xFE6B),
    (0xFF01, 0xFFBE),
    (0xFFC2, 0xFFC7),
    (0xFFCA, 0xFFCF),
    (0xFFD2, 0xFFD7),
    (0xFFDA, 0xFFDC),
    (0xFFE0, 0xFFE6),
    (0xFFE8, 0xFFEE),
    (0x16FE0, 0x16FE4),
    (0x16FF0, 0x16FF6),
    (0x17000, 0x18CDA),
    (0x18CFF, 0x18D20),
    (0x18D80, 0x18DF2),
    (0x18E00, 0x19191),
    (0x191A0, 0x191D2),
    (0x1AFF0, 0x1AFF3),
    (0x1AFF5, 0x1AFFB),
    (0x1AFFD, 0x1AFFE),
    (0x1B000, 0x1B128),
    (0x1B132, 0x1B132),
    (0x1B150, 0x1B152),
    (0x1B155, 0x1B155),
    (0x1B164, 0x1B168),
    (0x1B170, 0x1B2FB),
    (0x1D300, 0x1D356),
    (0x1D360, 0x1D376),
    (0x1F1AE, 0x1F1AE),
    (0x1F200, 0x1F200),
    (0x1F202, 0x1F202),
    (0x1F210, 0x1F219),
    (0x1F21B, 0x1F22E),
    (0x1F230, 0x1F231),
    (0x1F237, 0x1F237),
    (0x1F23B, 0x1F23B),
    (0x1F240, 0x1F248),
    (0x1F260, 0x1F265),
    (0x1F7DA, 0x1F7DA),
    (0x20000, 0x3FFFD),
];

fn is_cjk(ch: char) -> bool {
    let code = u32::from(ch);
    CJK.binary_search_by(|&(start, end)| {
        if end < code {
            Ordering::Less
        } else if start > code {
            Ordering::Greater
        } else {
            Ordering::Equal
        }
    })
    .is_ok()
}

fn is_punctuation(ch: char) -> bool {
    ch.is_ascii_punctuation() || !ch.is_ascii() && PUNCTUATION.is_match(ch.encode_utf8(&mut [0; 4]))
}

/// A missing neighbour is the start or end of a line, which flanking treats as whitespace.
fn is_space(ch: Option<char>) -> bool {
    ch.is_none_or(char::is_whitespace)
}

fn is_non_cjk_punctuation(ch: Option<char>) -> bool {
    ch.is_some_and(|ch| is_punctuation(ch) && !is_cjk(ch))
}

#[derive(Clone, Copy)]
struct Flanking {
    open: bool,
    close: bool,
}

/// CommonMark flanking for an asterisk run.
fn strict(before: Option<char>, after: Option<char>) -> Flanking {
    let punctuation = |ch: Option<char>| ch.is_some_and(is_punctuation);
    Flanking {
        open: !is_space(after)
            && (!punctuation(after) || is_space(before) || punctuation(before)),
        close: !is_space(before)
            && (!punctuation(before) || is_space(after) || punctuation(after)),
    }
}

/// Amended flanking. `base` is the character before the run with a following non-emoji
/// variation selector (U+FE00–U+FE0E) folded into it, which the amendment calls a sequence.
fn friendly(before: Option<char>, base: Option<char>, after: Option<char>) -> Flanking {
    let ideographic_selector = before.is_some_and(|ch| ('\u{E0100}'..='\u{E01EF}').contains(&ch));
    let base_punctuation = is_non_cjk_punctuation(base);
    Flanking {
        open: !is_space(after)
            && (!is_non_cjk_punctuation(after)
                || is_space(before)
                || base_punctuation
                || base.is_some_and(is_cjk)
                || ideographic_selector),
        close: !is_space(before)
            && (!base_punctuation
                || is_space(after)
                || is_non_cjk_punctuation(after)
                || after.is_some_and(is_cjk)),
    }
}

/// A literal asterisk run inside one Text child.
struct Run {
    child: usize,
    value: Range<usize>,
    source: Range<usize>,
    open: bool,
    close: bool,
    strict: Flanking,
}

/// Source offset for every byte boundary of `value`, and whether each value byte comes from a
/// literal source character rather than a backslash escape. Stripped indentation and block
/// quote markers after a line ending are skipped; anything else that differs ends alignment.
fn align(value: &str, source: &str, range: &Range<usize>) -> Option<(Vec<usize>, Vec<bool>)> {
    let raw = source.get(range.clone())?;
    let mut offsets = vec![range.end; value.len() + 1];
    let mut literal = vec![false; value.len()];
    let (mut i, mut j) = (0, 0);
    let mut line_start = false;
    while j < value.len() {
        let wanted = value[j..].chars().next()?;
        let found = raw[i..].chars().next()?;
        let width = wanted.len_utf8();
        let (consumed, is_literal) = if found == '\\'
            && raw[i + 1..].starts_with(|ch: char| ch == wanted && ch.is_ascii_punctuation())
        {
            (1 + width, false)
        } else if found == wanted {
            (width, true)
        } else if found == ' ' || found == '\t' || line_start && found == '>' {
            i += 1;
            continue;
        } else {
            return None;
        };
        for index in j..j + width {
            offsets[index] = range.start + i;
            literal[index] = is_literal;
        }
        line_start = wanted == '\n';
        i += consumed;
        j += width;
    }
    raw[i..]
        .chars()
        .all(|ch| ch == ' ' || ch == '\t')
        .then_some((offsets, literal))
}

fn runs(children: &[mdast::Node], source: &str) -> (Vec<Run>, BTreeMap<usize, Vec<usize>>) {
    let mut runs = Vec::new();
    let mut offsets = BTreeMap::new();
    for (child, node) in children.iter().enumerate() {
        let mdast::Node::Text(text) = node else {
            continue;
        };
        let Some(position) = text.position.as_ref() else {
            continue;
        };
        if !text.value.contains('*') {
            continue;
        }
        let Some((map, literal)) = align(
            &text.value,
            source,
            &(position.start.offset..position.end.offset),
        ) else {
            continue;
        };
        let bytes = text.value.as_bytes();
        let mut index = 0;
        while index < bytes.len() {
            if bytes[index] != b'*' || !literal[index] {
                index += 1;
                continue;
            }
            let mut end = index + 1;
            while end < bytes.len() && bytes[end] == b'*' && literal[end] && map[end] == map[end - 1] + 1 {
                end += 1;
            }
            if end - index <= 2 {
                let start = map[index];
                let stop = map[end - 1] + 1;
                let before = source[..start].chars().next_back();
                let base = match before {
                    Some('\u{FE00}'..='\u{FE0E}') => {
                        source[..start - '\u{FE00}'.len_utf8()].chars().next_back()
                    }
                    _ => before,
                };
                let after = source[stop..].chars().next();
                let amended = friendly(before, base, after);
                runs.push(Run {
                    child,
                    value: index..end,
                    source: start..stop,
                    open: amended.open,
                    close: amended.close,
                    strict: strict(before, after),
                });
            }
            index = end;
        }
        offsets.insert(child, map);
    }
    (runs, offsets)
}

/// Pairs runs like the CommonMark delimiter stack: a closer takes the nearest opener of its own
/// length and discards the openers after it. A pair the strict rules would accept is left to
/// them; this pass only adds pairs the amendment allows.
fn pairs(runs: &[Run]) -> Vec<(usize, usize)> {
    let mut stack: Vec<usize> = Vec::new();
    let mut found = Vec::new();
    for (index, run) in runs.iter().enumerate() {
        let length = run.value.len();
        if run.close {
            if let Some(position) = stack
                .iter()
                .rposition(|&opener| runs[opener].value.len() == length)
            {
                let opener = stack[position];
                if !(runs[opener].strict.open && run.strict.close) {
                    found.push((opener, index));
                    stack.truncate(position);
                    continue;
                }
            }
        }
        if run.open {
            stack.push(index);
        }
    }
    found
}

fn span(range: Range<usize>, like: &Position) -> Position {
    Position {
        start: Point {
            offset: range.start,
            ..like.start.clone()
        },
        end: Point {
            offset: range.end,
            ..like.end.clone()
        },
    }
}

enum Item {
    Node(mdast::Node),
    Mark(usize),
}

fn pair(children: &mut Vec<mdast::Node>, source: &str) {
    let (runs, offsets) = runs(children, source);
    let pairs = pairs(&runs);
    if pairs.is_empty() {
        return;
    }
    let openers: BTreeSet<usize> = pairs.iter().map(|(opener, _)| *opener).collect();
    let closers: BTreeMap<usize, usize> = pairs.iter().map(|(opener, closer)| (*closer, *opener)).collect();
    let mut cuts: BTreeMap<usize, Vec<usize>> = BTreeMap::new();
    for run in openers.iter().chain(closers.keys()) {
        cuts.entry(runs[*run].child).or_default().push(*run);
    }
    let original = children.clone();
    let mut items = Vec::new();
    for (child, node) in std::mem::take(children).into_iter().enumerate() {
        let (Some(marks), mdast::Node::Text(text)) = (cuts.get_mut(&child), &node) else {
            items.push(Item::Node(node));
            continue;
        };
        marks.sort_by_key(|run| runs[*run].value.start);
        let (Some(map), Some(position)) = (offsets.get(&child), text.position.as_ref()) else {
            *children = original;
            return;
        };
        let mut from = 0;
        let segment = |items: &mut Vec<Item>, range: Range<usize>| {
            if !range.is_empty() {
                items.push(Item::Node(mdast::Node::Text(mdast::Text {
                    value: text.value[range.clone()].to_string(),
                    position: Some(span(map[range.start]..map[range.end], position)),
                })));
            }
        };
        for run in marks.iter() {
            segment(&mut items, from..runs[*run].value.start);
            items.push(Item::Mark(*run));
            from = runs[*run].value.end;
        }
        segment(&mut items, from..text.value.len());
    }
    let mut frames: Vec<(Option<usize>, Vec<mdast::Node>)> = vec![(None, Vec::new())];
    for item in items {
        match item {
            Item::Node(node) => frames.last_mut().expect("root frame").1.push(node),
            Item::Mark(run) if openers.contains(&run) => frames.push((Some(run), Vec::new())),
            Item::Mark(run) => {
                let opener = closers[&run];
                let Some((Some(opened), inner)) = frames.pop() else {
                    *children = original;
                    return;
                };
                if opened != opener || frames.is_empty() {
                    *children = original;
                    return;
                }
                let like = original[runs[opener].child]
                    .position()
                    .cloned()
                    .expect("aligned text has a position");
                let position = Some(span(runs[opener].source.start..runs[run].source.end, &like));
                let node = if runs[run].value.len() == 2 {
                    mdast::Node::Strong(mdast::Strong {
                        children: inner,
                        position,
                    })
                } else {
                    mdast::Node::Emphasis(mdast::Emphasis {
                        children: inner,
                        position,
                    })
                };
                frames.last_mut().expect("parent frame").1.push(node);
            }
        }
    }
    match frames.pop() {
        Some((None, nodes)) if frames.is_empty() => *children = nodes,
        _ => *children = original,
    }
}

/// Applies the amendment to every inline container below `node`.
pub(super) fn apply(node: &mut mdast::Node, source: &str) {
    if let Some(children) = node.children_mut() {
        pair(children, source);
        for child in children.iter_mut() {
            apply(child, source);
        }
    }
}
