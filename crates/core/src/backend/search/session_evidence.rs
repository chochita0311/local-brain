//! Read a few representatives from a generation the search worker has
//! already verified. No query encoder, tokenizer, model load or full matrix.
use super::{
    digest, failure, index, retrieval::decode_vector, source::SessionImport, Encoder, Profile,
};
use crate::backend::{sources, Config, Result};
use rusqlite::{params, Connection};
use serde_json::Value;
use std::{
    collections::{BTreeMap, BTreeSet},
    sync::Arc,
};

pub(super) struct Publication {
    stamp: index::FileStamp,
    identity: String,
    profile: Profile,
    imports: BTreeMap<i64, SessionImport>,
}

impl Publication {
    // Called only after a successful revision check while the writer still
    // holds the publication lock, including the unchanged-generation path.
    pub fn capture(
        config: &Config,
        encoder: &dyn Encoder,
        profile: Profile,
        imports: BTreeMap<i64, SessionImport>,
    ) -> Option<Self> {
        let mut contract = encoder.contract();
        for (key, value) in profile.index_contract().as_object()? {
            contract[key] = value.clone();
        }
        Some(Self {
            stamp: index::published_stamp(config)?,
            identity: digest(&contract).ok()?,
            profile,
            imports,
        })
    }
}

pub(crate) struct Reader {
    published: Arc<Publication>,
    conn: Connection,
    registered: BTreeMap<i64, String>,
    pub generation: String,
}

#[derive(Default)]
pub(crate) struct Fragment {
    pub question: Option<String>,
    pub interior: bool,
    pub vector: Vec<f32>,
    pub body: String,
}

impl Fragment {
    pub fn similarity(&self, other: &Self) -> Option<f32> {
        // A duplicated instruction or acknowledgement is not corroboration.
        (self.body != other.body).then(|| {
            self.vector
                .iter()
                .zip(&other.vector)
                .map(|(x, y)| x * y)
                .sum()
        })
    }

    pub fn matches(&self, other: &Self) -> bool {
        self.similarity(other).is_some_and(|score| score >= 0.82)
    }
}

impl Reader {
    pub(super) fn open(config: &Config, published: Arc<Publication>) -> Result<Self> {
        let (settings, profile) = index::read_settings(config)?;
        if settings["enabled"] != true
            || profile.index_contract() != published.profile.index_contract()
            || index::published_stamp(config) != Some(published.stamp)
        {
            return Err(failure("SEARCH_INDEX_UNAVAILABLE"));
        }
        let conn = index::open_index(&index::folder(config).join("index.sqlite3"))?;
        conn.execute_batch("BEGIN")?;
        let meta = index::meta(&conn)?;
        if index::published_stamp(config) != Some(published.stamp)
            || meta["owner"] != index::OWNER
            || meta["complete"] != true
            || meta["binding"] != index::database_binding(config)?
            || meta["identity"] != published.identity
            || digest(&meta["contract"])? != published.identity
        {
            return Err(failure("SEARCH_INDEX_INCOMPATIBLE"));
        }
        let generation = meta["generation"]
            .as_str()
            .ok_or_else(|| failure("INVALID_SEARCH_INDEX"))?
            .to_string();
        Ok(Self {
            published,
            conn,
            registered: sources::registered_session_roots(config)?,
            generation,
        })
    }

    pub fn current(
        &self,
        id: i64,
        source: i64,
        external: &str,
        imported: &str,
        root: &str,
    ) -> bool {
        self.published.imports.get(&id).is_some_and(|snapshot| {
            snapshot.source == source
                && snapshot.external == external
                && snapshot.imported == imported
                && snapshot.root == root
                && self.registered.get(&source) == Some(&snapshot.root)
        })
    }

    pub fn fragments(&self, id: i64, limit: usize, questions: &[String]) -> Result<Vec<Fragment>> {
        let key = format!("session:{id}");
        let mut result = Vec::new();
        let mut seen = BTreeSet::new();
        let mut vectors = self
            .conn
            .prepare_cached("SELECT value FROM vectors WHERE input_hash=?")?;
        // Each index seek inspects at most twelve blocks. The ends retain
        // their existing budget. A center vector may corroborate only the
        // exact sampled user question, never a general similarity match.
        let windows = [
            ("SELECT input_hash,body_hash,locator FROM fragments WHERE parent_key=? ORDER BY ordinal ASC LIMIT 12", false),
            ("SELECT input_hash,body_hash,locator FROM fragments WHERE parent_key=? ORDER BY ordinal DESC LIMIT 12", false),
            ("WITH center(n) AS (SELECT max(ordinal)/2 FROM fragments WHERE parent_key=?1)
              SELECT input_hash,body_hash,locator FROM center CROSS JOIN fragments
              WHERE parent_key=?1 AND ordinal BETWEEN n-5 AND n+6
              ORDER BY abs(ordinal-n),ordinal", true),
        ];
        for (sql, interior) in windows {
            if result.len() == limit || (interior && (limit <= 4 || questions.len() <= 4)) {
                break;
            }
            let take = if interior { (limit - 4).min(2) } else { 2 };
            let stop = (result.len() + take).min(limit);
            let mut stmt = self.conn.prepare_cached(sql)?;
            let mut rows = stmt.query([&key])?;
            while let Some(row) = rows.next()? {
                let locator: Value = serde_json::from_str(&row.get::<_, String>(2)?)?;
                let Some(block) = locator["block_id"].as_str() else {
                    continue;
                };
                let user = locator["role"] == "user";
                if !user && (interior || locator["role"] != "assistant") {
                    continue;
                }
                if interior
                    && !questions[2..questions.len() - 2]
                        .iter()
                        .any(|id| id == block)
                {
                    continue;
                }
                if !seen.insert(block.to_owned()) {
                    continue;
                }
                let input: String = row.get(0)?;
                let bytes: Vec<u8> = vectors.query_row(params![input], |row| row.get(0))?;
                result.push(Fragment {
                    question: user.then(|| block.to_owned()),
                    interior,
                    vector: decode_vector(&bytes, self.published.profile.dimension)?,
                    body: row.get(1)?,
                });
                if result.len() == stop {
                    break;
                }
            }
        }
        Ok(result)
    }
}
