//! Direct Session evidence is enriched without optional registrations or curation.
use crate::backend::{
    references::{
        atlassian_item_container_hint, atlassian_page_title_hint, external_detail, external_href,
    },
    sessions::references::session_reference_projection,
    unicode, Result,
};
use rusqlite::Connection;
use serde_json::{json, Value};
use std::collections::BTreeMap;
pub const RELATED_CONTEXT_LIMIT: usize = 100;
fn label(kind: &str, outcome: Option<&str>) -> Option<&'static str> {
    match (kind, outcome) {
        ("resource_read", Some("success")) => Some("Read through MCP"),
        ("resource_read", Some("failure")) => Some("MCP read failed"),
        ("user_mention", None) => Some("Mentioned in your messages"),
        ("assistant_mention", None) => Some("Mentioned in Agent replies"),
        ("tool_result", None) => Some("Seen in tool results"),
        _ => None,
    }
}
/// The compact form of an evidence label for the narrow rail; the full label stays the
/// accessible description.
fn short_label(kind: &str, outcome: Option<&str>) -> Option<&'static str> {
    match (kind, outcome) {
        ("resource_read", Some("success")) => Some("MCP"),
        ("resource_read", Some("failure")) => Some("MCP failed"),
        ("user_mention", None) => Some("You"),
        ("assistant_mention", None) => Some("Agent"),
        ("tool_result", None) => Some("Tool"),
        _ => None,
    }
}
fn nonempty<'a>(value: &'a Value, key: &str) -> Option<&'a str> {
    value[key].as_str().filter(|s| !s.is_empty())
}
/// Names a reference by what a reader recognizes first: the Jira key, the Confluence page title
/// (or its page number), a web host, or a file name. The second line says where it lives: the
/// site and space, the address path, or the folder.
fn display(item: &Value, href: Option<&str>, kind: &str) -> (String, Option<String>) {
    let identity = item["identity"].as_str().unwrap_or_default();
    match kind {
        "Jira" | "Confluence" => {
            let (domain, rest) = identity.split_once(" · ").unwrap_or(("", identity));
            let key = rest
                .split_once(':')
                .map(|(_, key)| key)
                .filter(|key| !key.is_empty());
            let name = if kind == "Confluence" {
                href.and_then(atlassian_page_title_hint)
                    .or_else(|| key.map(|key| format!("Page {key}")))
            } else {
                key.map(ToOwned::to_owned)
            };
            let context = [
                Some(domain.to_owned()).filter(|domain| !domain.is_empty()),
                href.and_then(atlassian_item_container_hint),
            ]
            .into_iter()
            .flatten()
            .collect::<Vec<_>>()
            .join(" · ");
            (
                name.unwrap_or_else(|| identity.to_owned()),
                (!context.is_empty()).then_some(context),
            )
        }
        "URL" => {
            let detail = href
                .and_then(external_detail)
                .unwrap_or_else(|| identity.to_owned());
            match detail.split_once('/') {
                Some((host, path)) if !path.is_empty() => (host.to_owned(), Some(format!("/{path}"))),
                Some((host, _)) => (host.to_owned(), None),
                None => (detail, None),
            }
        }
        _ => {
            let path = nonempty(item, "relative_path")
                .or_else(|| nonempty(item, "locator"))
                .unwrap_or(identity)
                .trim_end_matches('/');
            match path.rsplit_once('/') {
                Some((folder, file)) if !file.is_empty() => {
                    (file.to_owned(), Some(folder.to_owned()).filter(|f| !f.is_empty()))
                }
                _ => (path.to_owned(), None),
            }
        }
    }
}
fn direct_item(item: &Value) -> Value {
    let url = item["target_kind"] == "url";
    let href = if url {
        nonempty(item, "destination").and_then(external_href)
    } else {
        item["destination"].as_str().map(ToOwned::to_owned)
    };
    let mut detail = if url {
        href.as_deref().and_then(external_detail)
    } else {
        nonempty(item, "relative_path")
            .or_else(|| item["locator"].as_str())
            .map(ToOwned::to_owned)
    };
    let identity = if url && nonempty(item, "product").is_none() {
        href.as_deref()
            .and_then(external_detail)
            .map(|s| json!(s))
            .unwrap_or_else(|| item["identity"].clone())
    } else {
        item["identity"].clone()
    };
    if detail.as_deref().is_some_and(|detail| {
        unicode::casefold(detail) == unicode::casefold(identity.as_str().unwrap_or(""))
    }) {
        detail = None;
    }
    let evidence = item["evidence"]
        .as_array()
        .into_iter()
        .flatten()
        .filter_map(|summary| {
            let kind = summary["kind"].as_str().unwrap_or("");
            let outcome = summary["outcome"].as_str();
            label(kind, outcome).map(|label| {
                let mut value = summary.clone();
                value["label"] = json!(label);
                value["short_label"] = json!(short_label(kind, outcome));
                value
            })
        })
        .collect::<Vec<_>>();
    let kind = if url {
        match item["product"].as_str() {
            Some("jira") => "Jira",
            Some("confluence") => "Confluence",
            _ => "URL",
        }
    } else {
        "Markdown"
    };
    let (name, context) = display(item, href.as_deref(), kind);
    json!({"resource_id":item["resource_id"],"entity_type":if url{"external"}else{"document"},"entity_id":item["context_document_id"],"kind_label":kind,"kind_key":kind.to_lowercase(),"availability":if href.is_some(){"available"}else{"unavailable"},"availability_label":href.is_none().then_some("Can't open"),"href":href,"external":url&&href.is_some(),"target_key":item["target_key"],"identity":identity,"detail":detail,"name":name,"context":context,"evidence":evidence,"observed_at":item["observed_at"]})
}
fn sections(items: &[Value]) -> Vec<Value> {
    let mut sections: BTreeMap<String, Vec<Value>> = BTreeMap::new();
    for item in items {
        let label = item["kind_label"]
            .as_str()
            .filter(|s| !s.is_empty())
            .unwrap_or("Other")
            .trim_matches(unicode::python_space)
            .to_owned();
        sections.entry(label).or_default().push(item.clone());
    }
    let mut sections = sections.into_iter().collect::<Vec<_>>();
    sections.sort_by_key(|(label, _)| unicode::casefold(label));
    sections
        .into_iter()
        .map(|(label, rows)| json!({"label":label,"rows":rows}))
        .collect()
}
pub fn session_related_context_error() -> Value {
    json!({"state":"error","groups":[],"item_count":0})
}
pub fn session_related_context(conn: &Connection, id: i64) -> Result<Value> {
    let projection = session_reference_projection(conn, id)?;
    let direct = projection["items"]
        .as_array()
        .into_iter()
        .flatten()
        .map(direct_item)
        .collect::<Vec<_>>();
    let count = direct.len();
    let mut notices = Vec::new();
    if projection["partial"] == true {
        notices.push(format!(
            "Checked {} of {} references.",
            projection["retained_total"], projection["observed_total"]
        ));
    }
    if projection["stale"] == true {
        notices.push("Reference sync did not finish, so these may be earlier results.".into());
    }
    let ordered = sections(&direct)
        .into_iter()
        .flat_map(|section| section["rows"].as_array().unwrap().clone())
        .collect::<Vec<_>>();
    let split = ordered.len().min(RELATED_CONTEXT_LIMIT);
    let initial = ordered[..split].to_vec();
    let additional = ordered[split..].to_vec();
    let first_sections = sections(&initial);
    let mut more_sections = sections(&additional);
    if first_sections
        .last()
        .zip(more_sections.first())
        .is_some_and(|(first, more)| first["label"] == more["label"])
    {
        more_sections[0]["continuation"] = json!(true);
    }
    let state = if count == 0 && notices.is_empty() {
        "empty"
    } else if projection["partial"] == true || projection["stale"] == true {
        "partial"
    } else {
        "ready"
    };
    Ok(
        json!({"state":state,"item_count":count,"groups":[{"key":"direct","label":"References in this Session","total":projection["observed_total"],"items":ordered,"initial_items":initial,"additional_items":additional,"initial_sections":first_sections,"additional_sections":more_sections,"overflow_count":ordered.len()-split,"partial":projection["partial"],"stale":projection["stale"],"notices":notices}]}),
    )
}
