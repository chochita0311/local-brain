use localbrain_core::backend::{
    db,
    usage::{
        calculate_estimated_cost, initialize_prices, select_snapshot, store_usage_records,
        ParsedUsageRecord, UNAVAILABLE_SNAPSHOT,
    },
};
use rusqlite::Connection;
use serde_json::{json, Value};

#[test]
fn frozen_python_usage_pricing_and_snapshot_contract() {
    let fixture: Value =
        serde_json::from_str(include_str!("fixtures/native-usage-prices.json")).unwrap();
    for (index, case) in fixture["cost"].as_array().unwrap().iter().enumerate() {
        let record: ParsedUsageRecord = serde_json::from_value(case["record"].clone()).unwrap();
        let result = calculate_estimated_cost(
            &record,
            (!case["price"].is_null()).then_some(&case["price"]),
        );
        if case["expected"].is_object() {
            assert!(result.is_err(), "cost case {index}");
        } else {
            assert_eq!(
                serde_json::to_value(result.unwrap()).unwrap(),
                case["expected"],
                "cost case {index}"
            );
        }
    }
    for (index, case) in fixture["selection"].as_array().unwrap().iter().enumerate() {
        let args = &case["args"];
        assert_eq!(
            select_snapshot(
                args[0].as_str().unwrap(),
                args[1].as_str(),
                args[2].as_str(),
                args[3].as_str().unwrap(),
                args[4].as_i64().map(i128::from)
            ),
            case["expected"].as_str().unwrap(),
            "snapshot case {index}"
        );
    }
}

#[test]
fn one_batch_preserves_per_record_attribution_time_across_reimport() {
    let connection = Connection::open_in_memory().unwrap();
    connection.execute_batch(db::SCHEMA).unwrap();
    connection.execute_batch("INSERT INTO sources(id,provider_kind,name,root_path) VALUES (1,'codex','Synthetic','/synthetic');
        INSERT INTO sessions(id,source_id,external_id,source_path,title) VALUES (1,1,'s','/synthetic/s','Synthetic');").unwrap();
    let records = (0..32)
        .map(|i| {
            serde_json::from_value(json!({
                "usage_record_id":format!("usage-{i}"), "source_record_id":format!("record-{i}"),
                "source_line":i, "total_tokens":1, "total_semantics":"normalized"
            }))
            .unwrap()
        })
        .collect::<Vec<ParsedUsageRecord>>();
    store_usage_records(&connection, 1, 1, &records, None, "synthetic").unwrap();
    let facts = db::rows(
        &connection,
        "SELECT id,attributed_at FROM usage_records ORDER BY id",
        [],
    )
    .unwrap();
    let incorrect = db::row(
        &connection,
        "SELECT count(*) AS count FROM usage_records WHERE attributed_at > imported_at",
        [],
    )
    .unwrap()
    .unwrap();
    assert_eq!(incorrect["count"], 0);
    assert!(facts
        .iter()
        .any(|row| row["attributed_at"] != facts[0]["attributed_at"]));
    store_usage_records(&connection, 1, 1, &records, None, "synthetic").unwrap();
    assert_eq!(
        facts,
        db::rows(
            &connection,
            "SELECT id,attributed_at FROM usage_records ORDER BY id",
            []
        )
        .unwrap()
    );
}

#[test]
fn gpt_62_startup_prices_eligible_records_at_their_dated_tier_and_context() {
    let connection = Connection::open_in_memory().unwrap();
    connection.execute_batch(db::SCHEMA).unwrap();
    connection
        .execute_batch(
            "INSERT INTO sources(id,provider_kind,name,root_path) VALUES
                (1,'codex','Synthetic A','/synthetic/a'), (2,'codex','Synthetic B','/synthetic/b');
             INSERT INTO sessions(id,source_id,external_id,source_path,title) VALUES
                (1,1,'a','/synthetic/a/session','A'), (2,2,'b','/synthetic/b/session','B');",
        )
        .unwrap();
    let release = "2026-11-17T00:00:00Z";
    let pre_release = "2026-11-16T23:59:59Z";
    let record = |id: &str, model: &str, tier: &str, date: &str, cache: Option<i64>| {
        serde_json::from_value::<ParsedUsageRecord>(json!({
            "usage_record_id": id, "source_record_id": id, "source_line": 1,
            "raw_model": model, "occurred_at": date, "input_tokens": 200000,
            "cache_read_tokens": cache, "output_tokens": 10000, "total_semantics": "normalized",
            "capability": { "service_tier": tier, "service_tier_source": "thread_settings_applied" },
            "price_snapshot_id": UNAVAILABLE_SNAPSHOT
        }))
        .unwrap()
    };
    let mut expected = Vec::new();
    for (name, tier, at_boundary, above_boundary) in [
        ("sol", "standard", "0.507200000000", "0.964400200000"),
        ("sol", "fast", "1.014400000000", "1.928800400000"),
        ("astra", "standard", "2.028800000000", "3.857600800000"),
        ("astra", "fast", "4.057600000000", "7.715201600000"),
    ] {
        let model = format!("gpt-6.2-{name}");
        let snapshot = format!("official-openai-gpt-6-2-{name}-{tier}-20261117-v1");
        assert_eq!(
            select_snapshot("codex", Some(&model), Some(pre_release), tier, Some(272000)),
            UNAVAILABLE_SNAPSHOT
        );
        for (source, cache, cost) in [(1, 72000, at_boundary), (2, 72001, above_boundary)] {
            assert_eq!(
                select_snapshot(
                    "codex",
                    Some(&model),
                    Some(release),
                    tier,
                    Some(200000 + cache)
                ),
                snapshot
            );
            let id = format!("{name}-{tier}-{cache}");
            let old = record(&id, &model, tier, release, Some(cache as i64));
            store_usage_records(&connection, source, source, &[old], None, "synthetic").unwrap();
            expected.push((id, snapshot.clone(), cost));
        }
    }
    let mut priced = record(
        "already-priced",
        "gpt-6.2-sol",
        "standard",
        release,
        Some(72000),
    );
    priced.price_snapshot_id = Some("official-openai-gpt-6-2-sol-standard-20261117-v1".into());
    store_usage_records(
        &connection,
        1,
        1,
        &[
            priced,
            record(
                "pre-release",
                "gpt-6.2-astra",
                "fast",
                pre_release,
                Some(72000),
            ),
            record(
                "unknown-tier",
                "gpt-6.2-sol",
                "unknown",
                release,
                Some(72000),
            ),
            record("missing-cache", "gpt-6.2-sol", "standard", release, None),
        ],
        None,
        "synthetic",
    )
    .unwrap();

    let rows = || db::rows(&connection, "SELECT * FROM usage_records ORDER BY id", []).unwrap();
    let before = rows();
    initialize_prices(&connection).unwrap();
    let after = rows();
    let mut repriced = 0;
    for (old, new) in before.iter().zip(&after) {
        let Some((_, snapshot, cost)) = expected
            .iter()
            .find(|(id, _, _)| old["source_record_id"] == id.as_str())
        else {
            assert_eq!(new, old);
            continue;
        };
        assert_eq!(old["calculation_state"], "unpriced");
        assert_eq!(new["calculation_state"], "priced");
        assert_eq!(new["estimated_cost_usd"], *cost);
        assert_eq!(new["price_snapshot_id"], snapshot.as_str());
        let mut non_price_fields = new.clone();
        for field in [
            "calculation_state",
            "estimated_cost_usd",
            "price_snapshot_id",
            "calculator_version",
            "calculated_at",
        ] {
            non_price_fields[field] = old[field].clone();
        }
        assert_eq!(non_price_fields, *old);
        repriced += 1;
    }
    assert_eq!(before.len(), after.len());
    assert_eq!(repriced, expected.len());
    initialize_prices(&connection).unwrap();
    assert_eq!(rows(), after);
}

#[test]
fn claude_catalog_prices_retained_usage_by_date_and_prompt_length() {
    let connection = Connection::open_in_memory().unwrap();
    connection.execute_batch(db::SCHEMA).unwrap();
    connection
        .execute_batch(
            "INSERT INTO sources(id,provider_kind,name,root_path) VALUES
                (1,'claude','Synthetic Claude','/synthetic/claude'),
                (2,'codex','Synthetic Codex','/synthetic/codex');
             INSERT INTO sessions(id,source_id,external_id,source_path,title) VALUES
                (1,1,'claude','/synthetic/claude/session','Claude'),
                (2,2,'codex','/synthetic/codex/session','Codex');",
        )
        .unwrap();
    let eligible = [
        ("claude-opus-5-5", "2026-09-22", 30000, "0.546000000000"),
        ("claude-sonnet-5-5", "2026-10-06", 30000, "0.276000000000"),
        ("claude-sonnet-5-5", "2026-10-07", 30000, "0.273000000000"),
        ("claude-haiku-5-5", "2026-10-07", 30000, "0.013800000000"),
        ("claude-haiku-5-5", "2026-10-07", 30001, "0.069000625000"),
        ("claude-fable-5-2", "2026-11-09", 30000, "1.086000000000"),
    ];
    let record = |id: &str, model: &str, date: &str, writes: i64| {
        serde_json::from_value::<ParsedUsageRecord>(json!({
            "usage_record_id": id, "source_record_id": id, "source_line": 1,
            "raw_model": model, "occurred_at": format!("{date}T12:00:00Z"),
            "input_tokens": 40000, "cache_read_tokens": 30000, "cache_write_tokens": writes,
            "output_tokens": 10000, "total_semantics": "normalized",
            "capability": {"cache_write_1h_tokens": 10000}, "price_snapshot_id": UNAVAILABLE_SNAPSHOT
        }))
        .unwrap()
    };
    let mut expected = Vec::new();
    for (model, date, writes, cost) in eligible {
        let id = format!("{model}-{date}-{writes}");
        let observation = record(&id, model, date, writes);
        let snapshot = select_snapshot(
            "claude",
            Some(model),
            observation.occurred_at.as_deref(),
            "standard",
            None,
        );
        assert_ne!(snapshot, UNAVAILABLE_SNAPSHOT);
        store_usage_records(&connection, 1, 1, &[observation], None, "synthetic").unwrap();
        expected.push((id, snapshot, cost));
    }

    let pre_release = record("pre-release", "claude-fable-5-2", "2026-11-08", 30000);
    let mut other_tier = record("other-tier", "claude-opus-5-5", "2026-11-09", 30000);
    other_tier.capability["service_tier"] = json!("fast");
    let mut priced = record("already-priced", "claude-sonnet-5-5", "2026-10-06", 30000);
    priced.price_snapshot_id = Some("official-anthropic-claude-sonnet-5-5-20260928-v1".into());
    store_usage_records(
        &connection,
        1,
        1,
        &[pre_release, other_tier, priced],
        None,
        "synthetic",
    )
    .unwrap();
    let foreign = record("foreign-source", "claude-opus-5-5", "2026-11-09", 30000);
    store_usage_records(&connection, 2, 2, &[foreign], None, "synthetic").unwrap();

    let rows = || db::rows(&connection, "SELECT * FROM usage_records ORDER BY id", []).unwrap();
    let before = rows();
    initialize_prices(&connection).unwrap();
    let after = rows();
    let mut count = 0;
    for (old, new) in before.iter().zip(&after) {
        let Some((_, snapshot, cost)) = expected
            .iter()
            .find(|(id, _, _)| old["source_record_id"] == id.as_str())
        else {
            assert_eq!(old, new);
            continue;
        };
        assert_eq!(old["calculation_state"], "unpriced");
        assert_eq!(new["calculation_state"], "priced");
        assert_eq!(new["price_snapshot_id"], snapshot.as_str());
        assert_eq!(new["estimated_cost_usd"], *cost);
        let mut facts = new.clone();
        for field in [
            "calculation_state",
            "estimated_cost_usd",
            "price_snapshot_id",
            "calculator_version",
            "calculated_at",
        ] {
            facts[field] = old[field].clone();
        }
        assert_eq!(facts, *old);
        count += 1;
    }
    assert_eq!(before.len(), after.len());
    assert_eq!(count, expected.len());
    initialize_prices(&connection).unwrap();
    assert_eq!(rows(), after);
}
