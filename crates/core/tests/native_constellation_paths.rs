//! Replay synthetic histories through the real unindexed Session reader.
//! One-based Session numbers give the order of non-overlapping conversations.
//! Optional shortcuts are acceptable but cannot substitute for a direct hit.
use localbrain_core::backend::{
    db, search::SearchService, sessions::constellation::Constellation, Config,
};
use rusqlite::{params, Connection};
use serde::Deserialize;
use std::collections::{BTreeMap, BTreeSet};

type Edges = BTreeSet<(usize, usize)>;

#[derive(Default)]
struct Projection {
    links: Edges,
    separate: BTreeSet<(usize, usize, usize)>,
}

#[derive(Deserialize)]
struct History {
    id: String,
    origin: usize,
    direct: Edges,
    optional: Edges,
    ends: BTreeSet<usize>,
    sessions: Vec<Session>,
}

#[derive(Deserialize)]
struct Session {
    title: String,
    branch: String,
    messages: Vec<String>,
}

fn read(history: &History, config: &Config, search: &SearchService) -> Projection {
    let conn = Connection::open_in_memory().unwrap();
    conn.execute_batch(db::SCHEMA).unwrap();
    conn.execute_batch(
        "INSERT INTO sources(id,provider_kind,name,root_path) VALUES(1,'codex','Sample','/sample');
         INSERT INTO workspaces(id,canonical_path,display_name) VALUES(1,'/demo','Demo');",
    )
    .unwrap();
    for (i, session) in history.sessions.iter().enumerate() {
        let id = i + 1;
        conn.execute(
            "INSERT INTO sessions(id,external_id,source_id,workspace_id,cwd_raw,title,
                git_branch,source_path,started_at)
             VALUES(?,?,1,1,'/demo',?,?,?,?)",
            params![
                id,
                format!("sample-{id}"),
                session.title,
                session.branch,
                format!("/sample/{id}"),
                format!("2026-{id:02}-01T12:00:00Z")
            ],
        )
        .unwrap();
        for (line, request) in session.messages.iter().enumerate() {
            conn.execute(
                "INSERT INTO activity_events(id,session_id,sequence,source_line,event_type,role,text)
                 VALUES(?,?,?,?,'message','user',?)",
                params![format!("{id:032x}{line:032x}"), id, line, line, request],
            )
            .unwrap();
        }
    }
    let graph = Constellation::default()
        .read(&conn, config, search, None, None)
        .unwrap();
    assert_eq!(graph["indexed_sessions"], 0);
    assert_eq!(
        graph["sessions"].as_array().unwrap().len(),
        history.sessions.len()
    );
    let mut projection = Projection::default();
    for edge in graph["links"].as_array().unwrap() {
        assert_eq!(edge["kind"], "flow");
        let from = edge["from"].as_u64().unwrap() as usize;
        let to = edge["to"].as_u64().unwrap() as usize;
        assert!(from < to && projection.links.insert((from, to)));
        for (key, id) in [("from", from), ("to", to)] {
            if let Some(anchor) = edge["questions"][key].as_str() {
                assert!(
                    history.sessions[id - 1]
                        .messages
                        .iter()
                        .enumerate()
                        .any(|(line, _)| anchor == format!("{id:032x}{line:032x}")),
                    "{}",
                    history.id
                );
            }
        }
        if let Some(previous) = edge["separate_from"].as_array() {
            for id in previous {
                projection
                    .separate
                    .insert((id.as_u64().unwrap() as usize, from, to));
            }
        }
    }
    projection
}

fn next_on_branch(history: &History) -> Edges {
    let mut previous = BTreeMap::new();
    let mut links = Edges::new();
    for (index, session) in history.sessions.iter().enumerate() {
        let name = session.branch.as_str();
        if !matches!(name, "" | "HEAD") {
            if let Some(last) = previous.insert(name, index + 1) {
                links.insert((last, index + 1));
            }
        }
    }
    links
}

// A terminal belongs to the arm that reached it. Track support along
// that actual route. Removing invalid edges first could manufacture an
// end that the reader can never see.
fn arrivals(origin: usize, graph: &Projection, allowed: &Edges) -> BTreeMap<(usize, usize), bool> {
    let mut pending = vec![(origin, 0, 0, true)];
    let mut seen = BTreeSet::new();
    let mut ends = BTreeMap::new();
    while let Some((id, previous, first, supported)) = pending.pop() {
        if !seen.insert((id, previous, first, supported)) {
            continue;
        }
        let mut terminal = first != 0;
        for &(from, to) in graph.links.range((id, 0)..=(id, usize::MAX)) {
            if graph.separate.contains(&(previous, from, to)) {
                continue;
            }
            terminal = false;
            let arm = if first == 0 { to } else { first };
            pending.push((to, id, arm, supported && allowed.contains(&(from, to))));
        }
        if terminal {
            *ends.entry((first, id)).or_default() |= supported;
        }
    }
    ends
}

#[derive(Debug, Default)]
struct Score {
    direct: usize,
    extra: usize,
    valid_ends: usize,
    partial: usize,
    unsupported: usize,
    exact_arms: usize,
    arms: usize,
}

impl Score {
    fn record(&mut self, h: &History, graph: &Projection) {
        let expected = arrivals(h.origin, &Projection::from(h.direct.clone()), &h.direct);
        assert_eq!(
            expected.keys().map(|&(_, id)| id).collect::<BTreeSet<_>>(),
            h.ends,
            "{}",
            h.id
        );
        let routes = arrivals(h.origin, graph, &(&h.direct | &h.optional));
        let mut found = BTreeMap::<usize, bool>::new();
        self.arms += expected.len();
        for (route, supported) in routes {
            *found.entry(route.1).or_default() |= supported;
            self.exact_arms += usize::from(supported && expected.contains_key(&route));
        }
        for (id, supported) in found {
            if !supported {
                self.unsupported += 1;
            } else if h.ends.contains(&id) {
                self.valid_ends += 1;
            } else {
                self.partial += 1;
            }
        }
        self.direct += graph.links.intersection(&h.direct).count();
        self.extra += graph.links.difference(&(&h.direct | &h.optional)).count();
    }
}

impl From<Edges> for Projection {
    fn from(links: Edges) -> Self {
        Self {
            links,
            ..Self::default()
        }
    }
}

#[test]
fn a_correct_end_requires_at_least_one_supported_route() {
    let history = History {
        id: "fork".into(),
        origin: 1,
        direct: Edges::from([(1, 2), (2, 4), (4, 5)]),
        optional: Edges::from([(2, 5)]),
        ends: BTreeSet::from([5]),
        sessions: vec![],
    };
    let mut wrong = Score::default();
    wrong.record(&history, &Edges::from([(1, 3), (3, 5)]).into());
    assert_eq!((wrong.valid_ends, wrong.unsupported), (0, 1));
    let mut both = Score::default();
    both.record(
        &history,
        &Edges::from([(1, 2), (2, 5), (1, 3), (3, 5)]).into(),
    );
    assert_eq!((both.valid_ends, both.unsupported), (1, 0));
    assert_eq!((both.direct, both.extra), (1, 2));
}

fn replay(input: &str, counts: (usize, usize, usize, usize)) -> (Score, Score) {
    let histories: Vec<History> = serde_json::from_str(input).unwrap();
    let root = tempfile::tempdir().unwrap();
    let config = Config::for_data_dir(root.path().join("data"));
    let search = SearchService::new(config.clone());
    let mut actual = Score::default();
    let mut baseline = Score::default();
    let mut expected = (0, 0);
    for h in &histories {
        for &(from, to) in h.direct.union(&h.optional) {
            assert!(from > 0 && from < to && to <= h.sessions.len(), "{}", h.id);
        }
        assert!(h.direct.is_disjoint(&h.optional));
        expected.0 += h.direct.len();
        expected.1 += h.ends.len();
        actual.record(h, &read(h, &config, &search));
        baseline.record(h, &next_on_branch(h).into());
    }
    assert_eq!(
        (histories.len(), expected.0, expected.1, actual.arms),
        counts
    );
    eprintln!("Constellation {actual:?}\nNext on branch {baseline:?}");
    (actual, baseline)
}

#[test]
fn recover_paths_across_branches_without_an_index() {
    let (actual, baseline) = replay(
        include_str!("fixtures/constellation-paths.json"),
        (22, 110, 35, 44),
    );
    // Compare both errors and coverage. Returning no links cannot pass.
    assert!(actual.direct > baseline.direct && actual.extra < baseline.extra);
    assert!(actual.valid_ends > baseline.valid_ends);
    assert!(actual.unsupported + actual.partial < baseline.unsupported + baseline.partial);
    assert!(actual.exact_arms > baseline.exact_arms);
}

#[test]
fn check_resumption_on_a_separate_set_of_histories_without_an_index() {
    let (actual, _) = replay(
        include_str!("fixtures/constellation-resumption.json"),
        (16, 78, 33, 36),
    );
    // Floor from the previous reader on these same histories. A supported
    // prefix is distinct from a route that reaches an unrelated Session.
    assert!(actual.direct >= 11 && actual.extra <= 9);
    assert!(actual.valid_ends >= 2 && actual.exact_arms >= 2);
    assert!(actual.unsupported <= 4);
}

#[test]
fn a_shared_session_can_be_the_last_match_for_just_one_arm() {
    let links = Edges::from([(1, 2), (1, 3), (2, 4), (3, 4), (4, 5)]);
    let graph = Projection {
        links: links.clone(),
        separate: BTreeSet::from([(2, 4, 5)]),
    };
    assert_eq!(
        arrivals(1, &graph, &links),
        BTreeMap::from([((2, 4), true), ((3, 5), true)])
    );
    let allowed = Edges::from([(1, 2), (1, 3), (2, 4), (3, 4)]);
    assert_eq!(
        arrivals(1, &graph, &allowed),
        BTreeMap::from([((2, 4), true), ((3, 5), false)])
    );
}
