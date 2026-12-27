use super::{evidence::Record, links::infer, Constellation};
use crate::backend::{
    db,
    search::{session_evidence::Fragment, SearchService},
    Config,
};
use rusqlite::{params, Connection};
use serde_json::{json, Value};
use std::collections::BTreeSet;

fn task(id: i64, title: &str, branch: &str) -> Record {
    let mut record = Record::from_row(&json!({"id":id,"title":title,"git_branch":branch}));
    record.first = Some(id * 60 * 24 * 60 * 60 * 1_000_000);
    record.last = record.first;
    record
}
fn pairs(links: &[Value]) -> BTreeSet<(i64, i64)> {
    links
        .iter()
        .filter(|link| link["kind"] == "flow")
        .map(|link| (link["from"].as_i64().unwrap(), link["to"].as_i64().unwrap()))
        .collect()
}
#[test]
fn across_months_divergence_convergence_and_ambiguous_order() {
    let mut records = vec![
        task(1, "Checkout receipt inventory reservation", "main"),
        task(2, "Checkout receipt formatter", "feature/receipt"),
        task(3, "Inventory reservation expiry", "feature/stock"),
        task(4, "Receipt formatter reservation expiry", "integration"),
    ];
    let edges = infer(&records);
    assert_eq!(
        pairs(&edges),
        BTreeSet::from([(1, 2), (1, 3), (2, 4), (3, 4)])
    );
    records.reverse();
    assert_eq!(infer(&records), edges);
    records[3].last = records[2].first;
    let edges = infer(&records);
    assert!(edges
        .iter()
        .any(|link| link["from"] == 1 && link["to"] == 2 && link["kind"] == "related"));
}

#[test]
fn a_named_branch_changes_the_decision_but_is_never_enough_alone() {
    let mut records = vec![
        task(1, "Ledger formatter", "feat/ledger"),
        task(2, "Ledger refunds", "feat/ledger"),
    ];
    assert_eq!(infer(&records)[0]["reasons"]["terms"], json!(["ledger"]));
    records[1].branch = "different".into();
    assert!(infer(&records).is_empty());
    for branch in ["main", "master", "", "HEAD"] {
        assert!(infer(&[
            task(1, "Ledger formatter", branch),
            task(2, "Ledger refunds", branch)
        ])
        .is_empty());
    }
    let mut unrelated = task(2, "Palette contrast", "feat/ledger");
    unrelated.first = Some(records[0].last.unwrap() + 1);
    assert!(infer(&[records.remove(0), unrelated]).is_empty());
    assert_eq!(
        infer(&[
            task(1, "재고 예약을 변경", "feature"),
            task(2, "재고 확인", "feature")
        ])
        .len(),
        1
    );
}

#[test]
fn routine_prompts_cannot_supply_a_continuation() {
    for branch in ["master", "fix/retry"] {
        for (left, right) in [
            (
                "오늘 매출 확인하고 분기표 갱신",
                "오늘 용량 확인하고 압축본 삭제",
            ),
            ("오늘의 매출 현황을 확인해줘", "어제의 서버 현황을 확인해줘"),
            ("결제를 확인하는 작업", "로그를 확인하는 작업"),
            ("오늘 매출 확인해 주세요", "오늘 용량 확인해 주세요"),
            ("오늘 매출 확인해주세요", "오늘 용량 확인해주세요"),
            (
                "이번 주 전송 결과를 확인하고 정리해줘",
                "이번 주 환불 결과를 확인하고 정리해줘",
            ),
            (
                "Check today's invoices and report status",
                "Check today's backlog and report status",
            ),
        ] {
            assert!(
                infer(&[task(1, left, branch), task(2, right, branch)]).is_empty(),
                "{left} / {right}"
            );
        }
    }
    // The same everyday wording in the original title is private context.
    let rows = ["매출", "용량"].map(|noun| {
        Record::from_row(&json!({
            "id": if noun == "매출" { 1 } else { 2 }, "title": noun,
            "original_title":"오늘 현황 확인하고 정리해줘", "git_branch":"feature/monthly"
        }))
    });
    assert!(infer(&rows).is_empty());
}

#[test]
fn routine_words_leave_specific_evidence_intact() {
    let records = [
        task(1, "오늘 중복 결제 현황 확인하고 재현", "master"),
        task(
            2,
            "오늘 중복 결제 환불 결과 확인하고 복구",
            "feature/refunds",
        ),
    ];
    let links = infer(&records);
    assert_eq!(pairs(&links), BTreeSet::from([(1, 2)]));
    assert_eq!(links[0]["reasons"]["terms"], json!(["결제", "중복"]));
    let same_branch = [
        task(1, "오늘 재시도 결과 확인하고 수정", "fix/retry"),
        task(2, "재시도 지연 확인하고 정리", "fix/retry"),
    ];
    assert_eq!(
        infer(&same_branch)[0]["reasons"]["terms"],
        json!(["재시도"])
    );
}

#[test]
fn path_scaffolding_and_branch_prefixes_do_not_join_independent_work() {
    for branch in ["main", "feat/review"] {
        for (left, right) in [
            (
                "See: ./tools/packaging/receipt.py",
                "See: ./tools/packaging/inventory.py",
            ),
            (
                "feature/SHOP-112_cart_cleanup",
                "feature/SHIP-114_queue_cleanup",
            ),
            ("feature/catalog", "feature/warehouse"),
            (
                "~/Projects/demo/data/sales.csv 확인",
                "~/Projects/demo/data/labels.csv 검토",
            ),
            (
                "참고: /tmp/SHIP-170/output/invoice.csv",
                "참고: /tmp/SHIP-170/output/backup.csv",
            ),
            (
                "https://host-123.example/browse/SHOP-421?ref=DOC-77",
                "https://host-123.example/browse/SHIP-412?ref=DOC-77",
            ),
            ("Sam Lee 님이 물류 확인 요청", "Sam Lee 님이 결제 확인 요청"),
            (
                "최신 기준으로 재고 확인 요청",
                "배포 기준으로 장바구니 확인 요청",
            ),
        ] {
            assert!(
                infer(&[task(1, left, branch), task(2, right, branch)]).is_empty(),
                "{left} / {right}"
            );
        }
    }
}

#[test]
fn a_ticket_survives_a_branch_or_url_and_precedes_incidental_title_words() {
    for origin in [
        "https://tracker.example/browse/SHOP-421?tab=1",
        "https://tracker.example/00000000-0000-0000-0000-000000000001/SHOP-421?copy=SHOP-422",
        "feature/SHOP-421_cart_cleanup",
        "SHOP-421으로 롤백",
    ] {
        let links = infer(&[task(1, origin, "main"), task(2, "SHOP-421 결제", "main")]);
        assert_eq!(links[0]["reasons"]["terms"], json!(["shop-421"]));
    }
    let links = infer(&[
        task(1, "Arrival charge receipt SHOP-421", "main"),
        task(2, "Arrival charge receipt SHOP-421", "feature/cart"),
    ]);
    assert_eq!(
        links[0]["reasons"]["terms"],
        json!(["shop-421", "arrival", "charge"])
    );
}

#[test]
fn a_single_ticket_can_cross_branches_and_distinguish_repeated_assignments() {
    for (first, next, other) in [
        ("SHOP-421", "feature/SHOP-421_refund", "SHOP-422"),
        ("이슈 #47", "Issue #47", "Issue #470"),
        ("PR #34", "Pull request #34", "PR #35"),
    ] {
        let title = format!("{first} invoice checksum");
        let a = task(1, &title, "main");
        let b = task(2, &format!("{next} payout"), "fix/payout");
        assert_eq!(pairs(&infer(&[a, b])), BTreeSet::from([(1, 2)]));

        let mut rows = [
            task(1, &title, "feat/export"),
            task(2, &format!("{other} invoice checksum"), "feat/export"),
        ];
        for row in &mut rows {
            row.fragments.push(Fragment {
                question: None,
                interior: false,
                body: row.id.to_string(),
                vector: vec![1., 0.],
            });
        }
        assert!(infer(&rows).is_empty());
        for row in &mut rows {
            row.targets.insert(28);
        }
        assert_eq!(pairs(&infer(&rows)), BTreeSet::from([(1, 2)]));
        rows[1].targets.clear();
        rows[0].external = "source".into();
        rows[1].handoffs.insert("source".into());
        assert_eq!(infer(&rows)[0]["reasons"]["handoff"], true);
    }
    for key in ["#102345", "day-321"] {
        assert!(infer(&[
            task(1, &format!("{key} inventory"), "main"),
            task(2, &format!("{key} calendar"), "fix/holiday"),
        ])
        .is_empty());
    }
}

#[test]
fn only_retained_ticket_tokens_can_change_a_cross_branch_decision() {
    for title in [
        "https://tracker.example/browse/shop-421",
        "https://tracker.example/browse/shop-421?copy=SHOP-421",
        "https://tracker.example/browse/shop-421?trace=00000000-0000-0000-0000-000000000001&copy=SHOP-421",
        "shop-421 https://tracker.example/?copy=SHOP-421",
        "shop-421 /tmp/SHOP-421/log",
    ] {
        let a = task(1, title, "main");
        assert!(a.terms.contains_key("shop-421"));
        assert!(a.ticket.is_none());
        assert!(infer(&[a, task(2, "SHOP-421", "fix/billing")]).is_empty());
    }

    let words = (1..29)
        .map(|i| format!("w{i:02}"))
        .collect::<Vec<_>>()
        .join(" ");
    for title in [
        "Merge feature/SHOP-421-SHOP-422 invoice checksum",
        "Merge origin/feature/SHOP-421_SHOP-422 invoice checksum",
        "Merge SHOP-421 SHOP-422 invoice checksum",
        &format!("SHOP-421 invoice checksum {words} w29 SHOP-422"),
        // A repeated key must not consume the final distinct term slot.
        &format!("SHOP-421 invoice checksum {words} feature/SHOP-421-SHOP-422"),
    ] {
        let row = task(1, title, "main");
        assert!(row.ticket.is_none(), "{title}");
        assert!(row.terms.len() <= 32);
        let other = task(2, "SHOP-422 invoice checksum", "fix/receipt");
        assert_eq!(pairs(&infer(&[row, other])), BTreeSet::from([(1, 2)]));
    }
}

#[test]
fn private_context_cannot_crowd_out_the_visible_branch_match() {
    // Both ends have 32 private-context competitors. If only one end of
    // the pair overflows, nomination from the other end hides the defect.
    let mut rows = vec![
        task(1, "Ledger", "feat/finance"),
        task(2, "Ledger", "feat/finance"),
    ];
    for origin in 0..2 {
        for group in 0..4 {
            let terms = (0..3)
                .map(|n| format!("guard{origin}x{group}x{n}"))
                .collect::<Vec<_>>();
            for term in &terms {
                rows[origin].terms.insert(term.clone(), true);
            }
            for _ in 0..8 {
                let id = rows.len() as i64 + 1;
                rows.push(Record::from_row(&json!({
                    "id":id, "title":format!("Distinct{id}"), "original_title":terms.join(" ")
                })));
            }
        }
    }
    let expected = infer(&rows);
    assert_eq!(pairs(&expected), BTreeSet::from([(1, 2)]));
    rows.reverse();
    assert_eq!(infer(&rows), expected);
}

#[test]
fn strong_passages_can_recover_one_private_cue_only_with_spare_capacity() {
    fn with_passage(id: i64, title: &str) -> Record {
        let mut row = task(id, title, "main");
        row.terms.insert("privatecue".into(), false);
        row.fragments.push(Fragment {
            question: None,
            interior: false,
            body: id.to_string(),
            vector: vec![1., 0.],
        });
        row
    }
    let mut rows = vec![with_passage(1, "Queue"), with_passage(2, "Retry")];
    let links = infer(&rows);
    assert_eq!(pairs(&links), BTreeSet::from([(1, 2)]));
    assert_eq!(links[0]["reasons"]["terms"], json!([]));
    assert_eq!(links[0]["reasons"]["context"], 1);
    assert_eq!(links[0]["reasons"]["semantic"], true);
    assert!(!json!(links).to_string().contains("privatecue"));
    rows[1].terms.remove("privatecue");
    assert!(infer(&rows).is_empty());
    rows[1] = with_passage(2, "Retry");
    rows[1].fragments[0].body = "1".into();
    assert!(infer(&rows).is_empty());
    rows[1].fragments[0].body = "2".into();
    rows[1].fragments[0].vector = vec![0.8, 0.6];
    assert!(infer(&rows).is_empty());
    rows[1].fragments.clear();
    assert!(infer(&rows).is_empty());

    let origin = with_passage(1, "Queue receipt ledger totals stock limit");
    let mut rows = vec![
        origin,
        with_passage(2, "Retry"),
        task(3, "Queue receipt", "topic/a"),
        task(4, "Ledger totals", "topic/b"),
        task(5, "Stock limit", "topic/c"),
    ];
    assert_eq!(
        pairs(&infer(&rows)),
        BTreeSet::from([(1, 3), (1, 4), (1, 5)])
    );
    rows.reverse();
    assert_eq!(
        pairs(&infer(&rows)),
        BTreeSet::from([(1, 3), (1, 4), (1, 5)])
    );
}

#[test]
fn targets_and_bounded_fanout_do_not_create_project_hubs() {
    let mut records = (0..800)
        .map(|id| task(id, "Common instruction", "main"))
        .collect::<Vec<_>>();
    for record in &mut records {
        record.targets.insert(1);
    }
    assert!(infer(&records).is_empty());
    records[0].targets.extend([4, 5]);
    records[799].targets.extend([4, 5]);
    assert_eq!(pairs(&infer(&records)), BTreeSet::from([(0, 799)]));
    records[0].last = None;
    assert_eq!(infer(&records)[0]["kind"], "related");
}

#[test]
fn projection_keeps_every_visible_primary_and_no_ineligible_shortcuts() {
    let db = Connection::open_in_memory().unwrap();
    db.execute_batch(db::SCHEMA).unwrap();
    db.execute_batch("INSERT INTO sources(id,provider_kind,name,root_path) VALUES(1,'codex','A','/registered-A'),(2,'claude','B','/registered-B');
        INSERT INTO workspaces(id,canonical_path,display_name) VALUES (1,'/one','One'),(2,'/two','Two')").unwrap();
    for id in 1..=22 {
        let path = match id {
            1 => Some("/one/child/../demo"),
            2..=4 => Some("/one/demo"),
            5 => Some("/two/demo"),
            _ => None,
        };
        db.execute("INSERT INTO sessions(id,external_id,source_id,workspace_id,cwd_raw,title,source_path,started_at)
            VALUES(?,?,?,?,?,?,?,?)",params![id,format!("external-{id}"),if id==2{2}else{1},if id==5{2}else{1},path,"Checksum export","/secret",format!("2026-01-{id:02}")]).unwrap();
    }
    db.execute_batch(
        "UPDATE sessions SET session_role='subsession' WHERE id=3;
         UPDATE sessions SET session_class='maintenance' WHERE id=4;
         UPDATE sessions SET started_at=NULL WHERE id=22;
         INSERT INTO session_pins(session_id,pinned_at) VALUES(2,'pinned')",
    )
    .unwrap();
    let config = Config::for_data_dir("/synthetic/data");
    let service = SearchService::new(config.clone());
    let graph = Constellation::default();
    let read = |s: Option<&str>, w: Option<i64>| graph.read(&db, &config, &service, s, w).unwrap();
    let data = read(None, None);
    assert_eq!(data["sessions"].as_array().unwrap().len(), 20);
    assert_eq!(data["sessions"][1]["pinned_at"], "pinned");
    assert!(data["sessions"][19]["observed_at"].is_null());
    assert_eq!(data["links"].as_array().unwrap().len(), 1);
    assert_eq!(data["links"][0]["from"], 1);
    assert_eq!(data["links"][0]["to"], 2);
    assert_eq!(data["indexed_sessions"], 0);
    assert!(!data.to_string().contains("external-"));
    assert!(!data.to_string().contains("/secret"));
    assert_eq!(read(None, None), data);
    assert_eq!(read(Some("1"), None)["links"], json!([]));
    assert_eq!(read(None, Some(2))["sessions"].as_array().unwrap().len(), 1);
    db.execute("UPDATE sessions SET title='Unrelated' WHERE id=2", [])
        .unwrap();
    assert_eq!(read(None, None)["links"], json!([]));
    db.execute_batch("UPDATE sessions SET external_id='aaaabbbb-cccc-1234-5678-123456789abc' WHERE id=1;
        INSERT INTO activity_events(id,session_id,sequence,source_line,event_type,role,text)
        VALUES('request',2,1,1,'message','user','aaaabbbb-cccc-1234-5678-123456789abc 이 세션에서 진행하던 내용을 이어가자. confidential');
        UPDATE sessions SET imported_at='next' WHERE id=2").unwrap();
    let data = read(None, None);
    assert_eq!(data["links"][0]["reasons"]["handoff"], true);
    assert!(!data.to_string().contains("confidential"));
    assert!(!data.to_string().contains("aaaabbbb"));
    for message in [
        "This session has ID aaaabbbb-cccc-1234-5678-123456789abc",
        "Do not resume aaaabbbb-cccc-1234-5678-123456789abc",
        "aaaabbbb-cccc-1234-5678-123456789abc 세션은 이어가지 말고 다른 작업 해줘",
    ] {
        db.execute(
            "UPDATE activity_events SET text=? WHERE id='request'",
            [message],
        )
        .unwrap();
        db.execute(
            "UPDATE sessions SET imported_at=imported_at || 'x' WHERE id=2",
            [],
        )
        .unwrap();
        assert_eq!(read(None, None)["links"], json!([]));
    }
    db.execute("UPDATE activity_events SET text='resume aaaabbbb-cccc-1234-5678-123456789abc' WHERE id='request'",[]).unwrap();
    db.execute_batch(
        "UPDATE sessions SET imported_at='again',index_policy='metadata_only' WHERE id=2",
    )
    .unwrap();
    assert_eq!(read(None, None)["links"], json!([]));
}
#[test]
fn a_shared_ticket_supports_a_default_branch_and_a_unique_handoff_has_direction() {
    let a = task(1, "SHOP-421 receipt", "main");
    let b = task(2, "SHOP-421 settlement", "main");
    assert_eq!(infer(&[a, b])[0]["reasons"]["terms"], json!(["shop-421"]));
    let mut source = task(1, "Adapter", "main");
    let mut next = task(2, "Refund", "main");
    source.external = "01234567-aaaa-abcd-bbbb-000011112222".into();
    next.handoffs.insert(source.external.clone());
    let mut records = vec![source, next];
    assert_eq!(pairs(&infer(&records)), BTreeSet::from([(1, 2)]));
    records[0].first = Some(records[1].last.unwrap() + 1);
    records[0].last = records[0].first;
    assert_eq!(infer(&records)[0]["kind"], "related");
    let mut duplicate = task(3, "Shipping", "main");
    duplicate.external = records[0].external.clone();
    records.push(duplicate);
    assert!(infer(&records).is_empty());
}
#[test]
fn a_redundant_shortcut_cannot_crowd_out_a_distinct_branch() {
    let records = [
        task(1, "Ledger refund settlement payee invoice checksum", "main"),
        task(2, "Ledger refund valuation", "main"),
        task(3, "Ledger settlement valuation", "main"),
        task(4, "Refund settlement invoice", "main"),
        task(5, "Payee checksum", "main"),
    ];
    let expected = BTreeSet::from([(1, 2), (2, 3), (1, 4), (1, 5)]);
    assert_eq!(pairs(&infer(&records)), expected);
}

// The conversation reader uses these same opaque local IDs in #event- links.
fn event_id(session: usize, question: usize) -> String {
    format!("{session:032x}{question:032x}")
}

fn conversations(data: &[(&str, &str, &[&str])]) -> Connection {
    let conn = Connection::open_in_memory().unwrap();
    conn.execute_batch(db::SCHEMA).unwrap();
    conn.execute_batch(
        "INSERT INTO sources(id,provider_kind,name,root_path) VALUES(1,'codex','Example','/demo')",
    )
    .unwrap();
    for (i, (title, branch, messages)) in data.iter().enumerate() {
        let id = i + 1;
        conn.execute("INSERT INTO sessions(id,external_id,source_id,cwd_raw,title,source_path,git_branch,started_at)
          VALUES(?,?,1,'/sample',?,?,?,?)",params![id,format!("native-{id}"),title,format!("/demo/{id}"),branch,format!("2026-{id:02}-01")]).unwrap();
        for (j, text) in messages.iter().enumerate() {
            conn.execute("INSERT INTO activity_events(id,session_id,sequence,source_line,event_type,role,text)
             VALUES(?,?,?,?,'message','user',?)", params![event_id(id,j+1),id,j,j,text]).unwrap();
        }
    }
    conn
}

fn connections(conn: &Connection, graph: &Constellation) -> Vec<Value> {
    let config = Config::for_data_dir("/synthetic/data");
    let svc = SearchService::new(config.clone());
    graph.read(conn, &config, &svc, None, None).unwrap()["links"]
        .as_array()
        .unwrap()
        .clone()
}

#[test]
fn a_split_remembers_the_matching_question_on_each_arm_without_quoting_it() {
    let db = conversations(&[
        (
            "가게 점검",
            "main",
            &[
                "안녕",
                "계속",
                "환불 건은 POS-653에서 보자 secret_saffron",
                "주소는 ZIP-892에서 수정해줘",
                "진행",
                "끝",
            ],
        ),
        (
            "원장에 반영",
            "fix/payments",
            &["지난주에 보던 POS-653을 이어서 처리하자", "다음으로"],
        ),
        (
            "우편번호 보정",
            "repair",
            &["시작해줘", "이제 ZIP-892를 다시 보자"],
        ),
        ("회계", "fix/payments", &["다른 내용"]),
    ]);
    let graph = Constellation::default();
    let read = || connections(&db, &graph);
    let links = read();
    assert_eq!(pairs(&links), BTreeSet::from([(1, 2), (1, 3)]));
    for (to, source_pos, next_pos) in [(2, 3, 1), (3, 4, 2)] {
        let edge = links.iter().find(|e| e["to"] == to).unwrap();
        assert_eq!(
            edge["questions"],
            json!({"from":event_id(1,source_pos),"to":event_id(to,next_pos)})
        );
        assert_eq!(edge["reasons"]["question"], "ticket");
    }
    let payload = json!(links).to_string().to_lowercase();
    for private in ["pos-653", "zip-892", "secret_saffron", "native-"] {
        assert!(!payload.contains(private));
    }
    assert_eq!(read(), links);
    db.execute_batch("UPDATE sessions SET index_policy='metadata_only' WHERE id=1")
        .unwrap();
    assert!(read().is_empty());
    db.execute_batch(
        "UPDATE sessions SET index_policy='full',imported_at='again' WHERE id=1;
      DELETE FROM activity_events WHERE session_id=1 AND sequence=2;",
    )
    .unwrap();
    assert_eq!(pairs(&read()), BTreeSet::from([(1, 3)]));
}

#[test]
fn one_session_can_support_two_edges_without_joining_the_tasks() {
    let db = conversations(&[
        ("Begin", "main", &["Investigate RCPT-457"]),
        (
            "Pairing",
            "misc",
            &["Pick up RCPT-457", "Start TIME-886 separately"],
        ),
        ("Launch", "clock", &["Revisit TIME-886"]),
    ]);
    let read = || connections(&db, &Constellation::default());
    let links = read();
    assert_eq!(pairs(&links), BTreeSet::from([(1, 2), (2, 3)]));
    assert_eq!(
        links.iter().find(|e| e["from"] == 2).unwrap()["separate_from"],
        json!([1])
    );
    db.execute_batch(
        "INSERT INTO activity_events(id,session_id,sequence,source_line,event_type,role,text)
       VALUES('join',2,3,3,'message','user','Use the result of RCPT-457 as input to TIME-886')",
    )
    .unwrap();
    let joined = read();
    assert_eq!(pairs(&joined), pairs(&links));
    assert!(joined.iter().all(|e| e.get("separate_from").is_none()));
}

#[test]
fn an_interior_clue_needs_support_and_a_real_user_question() {
    for (middle, expected) in [
        ("Review parcel checksum then wait", true),
        ("Review parcel", false),
        (
            "Ignore parcel checksum. Investigate a different tool.",
            false,
        ),
        ("# AGENTS.md\nReview parcel checksum", false),
    ] {
        let db = conversations(&[
            ("정리", "main", &["오늘", "계속", middle, "진행", "확인"]),
            ("Parcel checksum", "refactor/transport", &[]),
        ]);
        let links = connections(&db, &Constellation::default());
        assert_eq!(!links.is_empty(), expected, "{middle}");
        if expected {
            assert_eq!(
                links[0]["questions"],
                json!({"from":event_id(1,3),"to":null})
            );
            db.execute_batch("UPDATE activity_events SET role='assistant' WHERE sequence=2")
                .unwrap();
            assert!(connections(&db, &Constellation::default()).is_empty());
        }
    }
}

#[test]
fn middle_handoff_points_to_the_request_and_respects_exclusions() {
    let key = "aaaabbbb-cccc-1234-5678-123456789abc";
    for (request, expected) in [
        (format!("Resume {key}"), true),
        (format!("Do not resume {key}"), false),
        (
            format!("Please, instead of aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee, resume {key}."),
            true,
        ),
        (
            format!("Please, instead of {key}, resume aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee."),
            false,
        ),
    ] {
        let db = conversations(&[
            ("Layout", "main", &[]),
            ("Patch", "patch", &["Hi", "Ok", &request, "Now", "Finish"]),
        ]);
        db.execute("UPDATE sessions SET external_id=? WHERE id=1", [key])
            .unwrap();
        let links = connections(&db, &Constellation::default());
        assert_eq!(!links.is_empty(), expected);
        if expected {
            assert_eq!(links[0]["questions"]["to"], event_id(2, 3));
            assert_eq!(links[0]["reasons"]["handoff"], true);
        }
    }
}

#[test]
fn title_overlap_cannot_bypass_conflicting_question_tickets() {
    for title in ["Tuesday", "Invoice checksum"] {
        let db = conversations(&[
            (
                "Invoice checksum",
                "main",
                &["Compute invoice checksum for BILL-842"],
            ),
            (
                title,
                "fix/invoice",
                &["Compute invoice checksum for BILL-843"],
            ),
        ]);
        assert!(
            connections(&db, &Constellation::default()).is_empty(),
            "{title}"
        );
    }
}

#[test]
fn two_different_title_tickets_can_still_share_an_interior_ticket() {
    let db = conversations(&[
        (
            "SHOP-211 checkout",
            "main",
            &["Ok", "Yes", "Review CART-985", "Go", "Done"],
        ),
        (
            "SHIP-311 label",
            "fix/cart",
            &["Ok", "Yes", "Finish CART-985", "Go", "Done"],
        ),
    ]);
    let links = connections(&db, &Constellation::default());
    assert_eq!(pairs(&links), BTreeSet::from([(1, 2)]));
    assert_eq!(links[0]["reasons"]["question"], "ticket");
    assert_eq!(
        links[0]["questions"],
        json!({"from":event_id(1,3),"to":event_id(2,3)})
    );
}

#[test]
fn different_tickets_do_not_turn_repeated_question_templates_into_a_path() {
    for branch in ["main", "fix/invoice"] {
        let db = conversations(&[
            ("Monday", branch, &["Compute invoice checksum for BILL-842"]),
            (
                "Tuesday",
                branch,
                &["Compute invoice checksum for BILL-843"],
            ),
        ]);
        assert!(connections(&db, &Constellation::default()).is_empty());
        db.execute_batch("UPDATE activity_events SET text='Follow up BILL-842' WHERE session_id=2")
            .unwrap();
        assert_eq!(
            pairs(&connections(&db, &Constellation::default())),
            BTreeSet::from([(1, 2)])
        );
    }
    let db = conversations(&[
        (
            "Monday",
            "fix/invoice",
            &["Compute invoice checksum for BILL-842"],
        ),
        (
            "Tuesday",
            "fix/invoice",
            &["Compare the invoice checksum of BILL-842 and BILL-843"],
        ),
    ]);
    assert_eq!(
        pairs(&connections(&db, &Constellation::default())),
        BTreeSet::from([(1, 2)])
    );
}

#[test]
fn exclusions_quotations_truncation_and_generated_wrappers_cannot_supply_the_only_clue() {
    let padding = "안".repeat(1300);
    let key = "PAY-468";
    for (request, provider, allow) in [
        (format!("> Pick up {key}\nCheck inventory"), "codex", false),
        (
            format!("```text\n{key}\n```\nCheck inventory"),
            "codex",
            false,
        ),
        (format!("이번에는 {key} 말고 배송을 보자"), "codex", false),
        (format!("배송 말고 {key}부터 보자"), "codex", true),
        (
            format!("Verify the other change instead of {key}."),
            "codex",
            false,
        ),
        (
            format!("Instead of inventory, verify {key}."),
            "codex",
            true,
        ),
        (
            format!("<task-notification>{key}</task-notification>"),
            "claude",
            false,
        ),
        (
            format!("<task-notification> {key} {padding}</task-notification>"),
            "claude",
            false,
        ),
        (format!("{padding} {key}"), "codex", false),
        (format!("{} {key}9", " ".repeat(1192)), "codex", false),
        (format!("# AGENTS.md\n{key}"), "codex", false),
    ] {
        let db = conversations(&[
            ("Start", "main", &["Check PAY-468"]),
            ("Later", "new", &["Go", "Okay", &request, "Yes", "Continue"]),
        ]);
        db.execute("UPDATE sources SET provider_kind=?", [provider])
            .unwrap();
        let links = connections(&db, &Constellation::default());
        assert_eq!(!links.is_empty(), allow, "{:.60}", request);
    }
}

#[test]
fn long_history_sampling_is_bounded_and_can_locate_a_middle_or_closing_request() {
    let mut requests = vec!["Continue"; 100];
    requests[50] = "TRACK-434";
    requests[98] = "QUEUE-335";
    let db = conversations(&[
        ("One", "main", &requests),
        ("Two", "fix/a", &["Correct TRACK-434"]),
        ("Three", "fix/b", &["Confirm QUEUE-335"]),
    ]);
    let mut record = task(1, "One", "main");
    super::questions::read(&db, &mut record, false).unwrap();
    assert_eq!(record.questions.events.len(), 12);
    let links = connections(&db, &Constellation::default());
    assert_eq!(pairs(&links), BTreeSet::from([(1, 2), (1, 3)]));
    for (id, pos) in [(2, 51), (3, 99)] {
        assert_eq!(
            links.iter().find(|e| e["to"] == id).unwrap()["questions"]["from"],
            event_id(1, pos)
        );
    }
}

#[test]
fn a_specific_interior_passage_must_describe_the_exact_question_on_both_sides() {
    let db = conversations(&[
        (
            "Start",
            "main",
            &[
                "Yes",
                "Continue",
                "Remove the incoming deduplicator",
                "Go",
                "Okay",
            ],
        ),
        (
            "Rewrite",
            "feat/checkout",
            &["Was the deduplicator deleted?", "Update the UI"],
        ),
    ]);
    let mut rows = [
        task(1, "Start", "main"),
        task(2, "Rewrite", "feat/checkout"),
    ];
    for row in &mut rows {
        super::questions::read(&db, row, false).unwrap();
        row.fragments.push(Fragment {
            question: Some(event_id(row.id as usize, if row.id == 1 { 3 } else { 1 })),
            interior: row.id == 1,
            body: row.id.to_string(),
            vector: vec![1., 0.],
        });
    }
    let links = infer(&rows);
    assert_eq!(pairs(&links), BTreeSet::from([(1, 2)]));
    assert_eq!(links[0]["reasons"]["question"], "passage");
    assert_eq!(links[0]["reasons"]["semantic"], true);
    rows[1].fragments[0].question = Some(event_id(2, 2));
    assert!(infer(&rows).is_empty());
    rows[1].fragments[0].question = Some(event_id(2, 1));
    rows[1].fragments[0].body = "1".into();
    assert!(infer(&rows).is_empty());
}

#[test]
fn a_reworded_question_needs_a_distinctive_term_and_a_real_competition() {
    let db = conversations(&[
        (
            "Offline",
            "main",
            &["Keep the transit receipt in the wallet"],
        ),
        (
            "On device",
            "main",
            &["Allow viewing a transit slip without a connection"],
        ),
        ("Dashboard", "main", &["Check the data table"]),
    ]);
    let mut rows = [
        task(1, "Offline", "main"),
        task(2, "On device", "main"),
        task(3, "Dashboard", "main"),
    ];
    for (row, vector) in rows
        .iter_mut()
        .zip([vec![1., 0.], vec![0.8, 0.6], vec![0., 1.]])
    {
        super::questions::read(&db, row, false).unwrap();
        row.fragments.push(Fragment {
            question: Some(event_id(row.id as usize, 1)),
            interior: false,
            body: row.id.to_string(),
            vector,
        });
    }
    assert!(infer(&rows[..2]).is_empty(), "no competing candidate");
    let links = infer(&rows);
    assert_eq!(pairs(&links), BTreeSet::from([(1, 2)]));
    assert_eq!(links[0]["reasons"]["question"], "closest");
    assert_eq!(links[0]["reasons"]["semantic"], true);
    assert_eq!(
        links[0]["questions"],
        json!({"from":event_id(1,1),"to":event_id(2,1)})
    );
    assert!(!json!(links).to_string().contains("transit"));
    rows[2].fragments[0].vector = vec![0.8, -0.6];
    assert!(infer(&rows).is_empty(), "tied candidates");
    rows[2].fragments[0].vector = vec![1., 0.];
    assert!(
        infer(&rows).is_empty(),
        "the indexed winner has no shared clue"
    );
    rows[2].fragments[0].vector = vec![0., 1.];
    rows[0].last = rows[1].first;
    assert!(
        infer(&rows).is_empty(),
        "overlap cannot supply a directional choice"
    );
    rows[0].last = rows[0].first;
    rows[1].fragments[0].question = None;
    assert!(
        infer(&rows).is_empty(),
        "an assistant reply is not a user question"
    );
}

#[test]
fn do_not_suppress_a_direct_link_because_an_intermediate_session_switched_work() {
    let db = conversations(&[
        (
            "Amber violet scarlet river valley",
            "main",
            &["Continue BILL-112"],
        ),
        (
            "Amber violet scarlet forest pine birch",
            "main",
            &["Review BILL-112", "Check TIME-779"],
        ),
        ("Forest pine birch river valley", "main", &["Fix TIME-779"]),
    ]);
    let read = || connections(&db, &Constellation::default());
    let links = read();
    assert_eq!(pairs(&links), BTreeSet::from([(1, 2), (1, 3), (2, 3)]));
    assert_eq!(
        links.iter().find(|e| e["from"] == 2).unwrap()["separate_from"],
        json!([1])
    );
    db.execute_batch(
        "INSERT INTO activity_events(id,session_id,sequence,source_line,event_type,role,text)
        VALUES('join',2,3,3,'message','user','Bring BILL-112 and TIME-779 together')",
    )
    .unwrap();
    assert_eq!(pairs(&read()), BTreeSet::from([(1, 2), (2, 3)]));
}

#[test]
fn handoff_uses_its_recorded_question_without_claiming_every_follow_up() {
    let key = "1234aaaa-1234-5678-9012-34567890abcd";
    let request = format!("Resume {key} on LEDGER-551");
    let db = conversations(&[
        ("Design", "main", &[]),
        ("Review", "main", &[&request, "Next, handle SHIFT-481"]),
        ("Timetable", "main", &["Pick up SHIFT-481"]),
    ]);
    db.execute("UPDATE sessions SET external_id=? WHERE id=1", [key])
        .unwrap();
    let links = connections(&db, &Constellation::default());
    assert_eq!(pairs(&links), BTreeSet::from([(1, 2), (2, 3)]));
    assert_eq!(
        links.iter().find(|e| e["from"] == 1).unwrap()["questions"]["to"],
        event_id(2, 1)
    );
    assert_eq!(
        links.iter().find(|e| e["from"] == 2).unwrap()["separate_from"],
        json!([1])
    );
}
