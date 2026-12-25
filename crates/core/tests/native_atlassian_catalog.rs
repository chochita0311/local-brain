//! Complete outputs and database effects captured from18 frozen synthetic tests.
use localbrain_core::backend::{atlassian::catalog, clock, Result};
use rusqlite::Connection;
use serde_json::{json, Value};
#[path = "native_atlassian_support/mod.rs"]
mod support;
fn time(value: &Value) -> Option<chrono::DateTime<chrono::Utc>> {
    value.as_str().and_then(clock::parse_timestamp)
}
/// The state returned after applying a result derives its freshness at the wall clock, so the frozen
/// expectation holds only at the moment the case was captured. Derive it at that moment (the case's
/// `started` time, passed in as `captured_at`) so the case does not expire with the calendar.
fn at_capture(mut state: Value, captured_at: Option<f64>) -> Value {
    let Some(at) = captured_at.and_then(|secs| {
        chrono::DateTime::<chrono::Utc>::from_timestamp_micros((secs * 1e6) as i64)
    }) else {
        return state;
    };
    if let (Some(service), Some(_)) = (state["service"].as_str(), state.get("freshness")) {
        let remote = state["remote_state"].clone();
        if let Ok(freshness) = catalog::derive_atlassian_freshness(
            service,
            (!remote.is_null()).then_some(&remote),
            Some(at),
        ) {
            state["freshness"] = json!(freshness);
        }
    }
    state
}
fn call(db: &Connection, operation: &str, v: &Value) -> Result<Value> {
    let id = v["external_resource_id"].as_i64().unwrap_or(0);
    match operation {
        "normalize_atlassian_content" => {
            Ok(serde_json::to_value(catalog::normalize_atlassian_content(
                v["source_format"].as_str().unwrap(),
                &v["content"],
            )?)?)
        }
        "register_atlassian_site" => catalog::register_atlassian_site(db, v),
        "register_atlassian_space" => catalog::register_atlassian_space(db, v),
        "create_or_reuse_atlassian_stub" => catalog::create_or_reuse_atlassian_stub(db, v),
        "bind_atlassian_remote_identity" => catalog::bind_atlassian_remote_identity(db, id, v),
        "set_atlassian_item_axes" => catalog::set_atlassian_item_axes(db, id, v),
        "purge_atlassian_item" => catalog::purge_atlassian_item(db, id),
        "apply_atlassian_target_result" => catalog::apply_atlassian_target_result(
            db,
            id,
            &v["target_result"],
            v["checked_at"].as_str(),
            v["source_format"].as_str(),
        )
        .map(|state| at_capture(state, v["captured_at"].as_f64())),
        "atlassian_item_state" => catalog::atlassian_item_state(db, id, time(&v["now"])),
        "derive_atlassian_freshness" => Ok(json!(catalog::derive_atlassian_freshness(
            v["service"].as_str().unwrap(),
            (!v["remote_state"].is_null()).then_some(&v["remote_state"]),
            time(&v["now"])
        )?)),
        "rebuild_atlassian_search_index" => Ok(json!(catalog::rebuild_atlassian_search_index(
            db,
            v["rebuilt_at"].as_str()
        )?)),
        other => panic!("uncaptured native operation {other}"),
    }
}

#[test]
fn catalog_writer_reader_failure_and_content_contracts_match_complete_frozen_calls() {
    let mut cases: Vec<Value> =
        serde_json::from_str(include_str!("native_atlassian_fixtures/catalog.json")).unwrap();
    assert_eq!(cases.len(), 62);
    for case in &mut cases {
        if case["operation"] == "apply_atlassian_target_result" {
            case["values"]["captured_at"] = case["started"].clone();
        }
    }
    support::replay(&cases, call);
}
