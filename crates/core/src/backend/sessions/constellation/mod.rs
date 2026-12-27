//! A read-only, project-local graph of regular work Sessions.
mod evidence;
mod links;
mod passages;
mod questions;

use super::{queries::graph_inventory, references::session_reference_scan_is_current};
use crate::backend::{
    search::{self, session_evidence::Reader, SearchService},
    Config, Result,
};
use rusqlite::Connection;
use serde_json::{json, Value};
use std::{
    collections::{BTreeMap, BTreeSet},
    sync::Mutex,
};

#[derive(Default)]
pub struct Constellation {
    // Only the last scope, partitioned by project. A newly imported
    // Session invalidates its project because term frequency can change.
    cache: Mutex<BTreeMap<String, Project>>,
}

struct Project {
    signature: String,
    links: Vec<Value>,
    indexed: BTreeSet<i64>,
}

fn field<'a>(row: &'a Value, key: &str) -> &'a str {
    row[key].as_str().unwrap_or("")
}

fn eligible(row: &Value, index: &Reader) -> bool {
    // Ingestion can retain a usage-only Session after deleting all its
    // messages without advancing imported_at. Invalidate that publication.
    row["index_policy"] == "full"
        && row["has_events"] == 1
        && index.current(
            row["id"].as_i64().unwrap(),
            row["source_id"].as_i64().unwrap(),
            field(row, "external_id"),
            field(row, "imported_at"),
            field(row, "root_path"),
        )
}

impl Constellation {
    pub fn read(
        &self,
        conn: &Connection,
        config: &Config,
        search: &SearchService,
        source: Option<&str>,
        workspace: Option<i64>,
    ) -> Result<Value> {
        let index = search.session_evidence();
        let mut rows = graph_inventory(conn, config, source, workspace, true)?;
        for row in &mut rows {
            if !row["scan_stamp"].is_null()
                && !session_reference_scan_is_current(conn, row["id"].as_i64().unwrap())?
            {
                row["scan_stamp"] = Value::Null;
            }
        }
        let mut projects: BTreeMap<&str, Vec<&Value>> = BTreeMap::new();
        for row in &rows {
            let path = field(row, "project_key");
            if !path.is_empty() {
                projects.entry(path).or_default().push(row);
            }
        }
        let mut cached = self.cache.lock().unwrap_or_else(|err| err.into_inner());
        let mut next = BTreeMap::new();
        let mut edges = Vec::new();
        let mut indexed = BTreeSet::new();
        for (path, group) in projects {
            if group.len() < 2 {
                continue;
            }
            let available = group
                .iter()
                .map(|row| index.as_ref().is_some_and(|reader| eligible(row, reader)))
                .collect::<Vec<_>>();
            let signature = search::digest(&json!([
                group,
                index.as_ref().map(|reader| &reader.generation),
                available
            ]))?;
            let project =
                if let Some(hit) = cached.remove(path).filter(|hit| hit.signature == signature) {
                    hit
                } else {
                    let records = evidence::read(conn, &group, index.as_ref(), &available)?;
                    let indexed = records
                        .iter()
                        .filter(|record| !record.fragments.is_empty())
                        .map(|record| record.id)
                        .collect();
                    Project {
                        signature,
                        links: links::infer(&records),
                        indexed,
                    }
                };
            indexed.extend(project.indexed.iter().copied());
            edges.extend(project.links.iter().cloned());
            next.insert(path.to_string(), project);
        }
        *cached = next;
        drop(cached);
        // The API is an allowlist. No original prompts, external IDs,
        // unabridged references, source roots or index payloads leave here.
        for row in &mut rows {
            row.as_object_mut().unwrap().retain(|key, _| {
                matches!(
                    key.as_str(),
                    "id" | "title"
                        | "source_id"
                        | "source_name"
                        | "provider_kind"
                        | "git_branch"
                        | "project_key"
                        | "project_name"
                        | "project_path"
                        | "first_observed_at"
                        | "observed_at"
                        | "time_source"
                        | "pinned_at"
                        | "event_count"
                )
            });
            row["has_passages"] = json!(indexed.contains(&row["id"].as_i64().unwrap()));
        }
        Ok(json!({"sessions":rows,"links":edges,"indexed_sessions":indexed.len()}))
    }
}

#[cfg(test)]
mod tests;
