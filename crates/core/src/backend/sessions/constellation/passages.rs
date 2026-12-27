//! Rank already sampled questions within the same bounded candidate set.
//! Compare only nonoverlapping observations. Require a real alternative
//! in at least one direction. Neither ties nor time alone add evidence.
use super::evidence::Record;
use std::collections::{BTreeMap, BTreeSet};

// The weaker floor only applies when other evidence is present.
pub(super) const CORROBORATED: f32 = 0.60;

struct Best<'a> {
    session: i64,
    question: &'a str,
    similarity: f32,
    competing: bool,
    tie: bool,
}

impl<'a> Best<'a> {
    fn consider(
        choices: &mut BTreeMap<&'a str, Self>,
        source: &'a str,
        session: i64,
        question: &'a str,
        similarity: f32,
    ) {
        let winner = choices.entry(source).or_insert(Self {
            session,
            question,
            similarity,
            competing: false,
            tie: false,
        });
        winner.competing |= winner.session != session;
        if similarity > winner.similarity {
            winner.session = session;
            winner.question = question;
            winner.similarity = similarity;
            winner.tie = false;
        } else if similarity == winner.similarity && winner.question != question {
            winner.tie = true;
        }
    }
}

#[derive(Default)]
pub(super) struct Ranking<'a> {
    earlier: BTreeMap<&'a str, Best<'a>>,
    later: BTreeMap<&'a str, Best<'a>>,
}

impl<'a> Ranking<'a> {
    pub fn new(records: &[&'a Record], pairs: &BTreeSet<(usize, usize)>) -> Self {
        let questions = records
            .iter()
            .map(|record| {
                record
                    .fragments
                    .iter()
                    .filter_map(|fragment| {
                        let id = fragment.question.as_deref()?;
                        record
                            .questions
                            .events
                            .iter()
                            .any(|s| s == id)
                            .then_some((id, fragment))
                    })
                    .collect::<Vec<_>>()
            })
            .collect::<Vec<_>>();
        let mut ranking = Self::default();
        for &(i, j) in pairs {
            let (a, b) = (records[i], records[j]);
            if !a.before(b) {
                continue;
            }
            for &(from, left) in &questions[i] {
                for &(to, right) in &questions[j] {
                    let Some(score) = left.similarity(right) else {
                        continue;
                    };
                    Best::consider(&mut ranking.later, from, b.id, to, score);
                    Best::consider(&mut ranking.earlier, to, a.id, from, score);
                }
            }
        }
        ranking
    }

    pub fn compare(&self, a: i64, from: &str, b: i64, to: &str) -> Option<Preference> {
        let forward = self.later.get(from)?;
        let backward = self.earlier.get(to)?;
        if (!forward.competing && !backward.competing) || forward.tie || backward.tie {
            return None;
        }
        // Both prompts must prefer the opposite Session. Require this
        // exact pair, not another prompt there, to win on at least one side.
        let reciprocal = forward.session == b
            && backward.session == a
            && ((forward.question == to && forward.similarity >= CORROBORATED)
                || (backward.question == from && backward.similarity >= CORROBORATED));
        Some(Preference {
            reciprocal,
            outmatched: (!forward.competing || forward.session != b)
                && (!backward.competing || backward.session != a),
        })
    }
}

pub(super) struct Preference {
    pub reciprocal: bool,
    pub outmatched: bool,
}
