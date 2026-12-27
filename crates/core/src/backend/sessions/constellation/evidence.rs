use super::{field, questions};
use crate::backend::{
    clock,
    ingest::REFERENCE_VERSION,
    search::session_evidence::{Fragment, Reader},
    Result,
};
use regex::Regex;
use rusqlite::{params, Connection};
use serde_json::Value;
use std::{
    borrow::Cow,
    collections::{BTreeMap, BTreeSet},
    sync::LazyLock,
};

#[derive(Default)]
pub(super) struct Record {
    pub id: i64,
    pub first: Option<i64>,
    pub last: Option<i64>,
    pub external: String,
    pub branch: String,
    // True means visible in the Session title. A prompt match carries
    // less weight and is never quoted by the projection.
    pub terms: BTreeMap<String, bool>,
    // Never index a cut-off issue or branch as a complete identifier.
    clipped: Option<ClippedName>,
    // A title naming several tickets can describe a merge or a cleanup.
    // Only one unambiguous title key can distinguish templated assignments.
    pub ticket: Option<String>,
    pub targets: BTreeSet<i64>,
    pub handoffs: BTreeSet<String>,
    pub questions: questions::Questions,
    pub fragments: Vec<Fragment>,
}

// The importer can end a title midway through a ticket or compound branch.
// Complete it only at the same position in the original request. A later
// mention of a similar name is not a completion of this title.
struct ClippedName {
    prefix: String,
    shown: String,
    full: Option<String>,
}

impl ClippedName {
    fn check(&mut self, text: &str) {
        if self.full.is_some() {
            return;
        }
        let normalized = text.split_whitespace().collect::<Vec<_>>().join(" ");
        if let Some(rest) = normalized.strip_prefix(&self.prefix) {
            let branch = self.shown.contains('/');
            let end = rest
                .split(|c: char| {
                    if branch {
                        !(c.is_ascii_alphanumeric() || c == '-' || c == '_')
                    } else {
                        !c.is_ascii_digit()
                    }
                })
                .next()
                .unwrap_or("");
            if !branch && rest[end.len()..].starts_with(|c: char| c.is_ascii_alphabetic()) {
                return;
            }
            self.full = Some(format!("{}{}", self.shown, end.to_ascii_lowercase()));
        }
    }
}

static UUID: LazyLock<Regex> =
    LazyLock::new(|| Regex::new(r"(?i-u)\b[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}\b").unwrap());
// Hosts and local directories repeat across unrelated requests. A ticket
// in a URL path can still match its plain-text equivalent.
static LOCATION: LazyLock<Regex> = LazyLock::new(|| {
    Regex::new(concat!(
        r#"(?i)(?:(?P<web>https?://|www\.)|file://|(?:^|[\s:(=<\[\x60'"])(?:"#,
        r"(?P<remote>origin/)|~/|/|\.\.?/|[a-z]:[\\/]|[-\w.]+/[-\w.]+/))",
        r#"[^\s()<>\[\]\x60'"]+"#
    ))
    .unwrap()
});
// A Korean particle or underscore may immediately follow a ticket number.
const ISSUE_KEY: &str = r"\b[A-Za-z]{2,12}-[0-9]{1,10}(?:(?-u:\b)|_)";
static ISSUE: LazyLock<Regex> = LazyLock::new(|| Regex::new(ISSUE_KEY).unwrap());
static WORD: LazyLock<Regex> = LazyLock::new(|| {
    Regex::new(&[
        // A conventional prefix alone ends in a slash and will be skipped.
        // Keep a compound branch name together when it follows that prefix.
        r"(?i:(?:feature|feat|fix|refactor|hotfix|chore|release|bugfix)/(?:[a-z0-9]+(?:[-_][a-z0-9]+)+)?)",
        // A bare number or color literal cannot establish a numbered issue.
        r"\b(?i:issue|pr|pull request|ticket|이슈|티켓)[ \t]*#[1-9][0-9]{0,9}(?-u:\b)",
        ISSUE_KEY,
        r"[\p{Alphabetic}][\p{Alphabetic}\p{Number}]*(?:_[A-Za-z0-9]+)*",
    ].join("|")).unwrap()
});
// A repeated addressee with the Korean honorific is not a work topic.
static ADDRESSEE: LazyLock<Regex> = LazyLock::new(|| {
    Regex::new(r"\b(?:[A-Z][a-z]+[ \t]+){1,3}[A-Z][a-z]+[ \t]*님[가-힣]*").unwrap()
});
static RESUME: LazyLock<Regex> = LazyLock::new(|| {
    Regex::new(r"(?i)\b(?:continue|resume|handoff|pick up|follow[- ]?up|carry on)\b|이어|재개|계속|(?:진행|개발|구현|작업)하(?:다|던)|인수인계").unwrap()
});
static NEGATED: LazyLock<Regex> = LazyLock::new(|| {
    Regex::new(r"(?i)\b(?:ignore|unrelated|exclude|never|not|don't)\b|제외|무관|이어.{0,6}(?:말|않)|연결하지").unwrap()
});

static EXCLUSION: LazyLock<Regex> = LazyLock::new(|| {
    Regex::new(r"(?i)\b(?:instead of|rather than|but not|except|excluding)\b").unwrap()
});

// A quotation can describe somebody else's task. Keep the actual request
// around it, but don't join words on opposite sides of an excluded clause
// into an identifier. Leave ordinary negatives ("not working") intact.
pub(super) fn request_text(text: &str) -> Cow<'_, str> {
    static REJECT: LazyLock<Regex> = LazyLock::new(|| {
        Regex::new(r"(?i)\b(?:ignore|unrelated|exclude|(?:do not|don't|never)\s+(?:resume|continue|use|connect|link|include))\b|제외|무관|이어.{0,6}(?:말|않)|연결하지").unwrap()
    });
    if !text.contains('>')
        && !text.contains("```")
        && !text.contains("~~~")
        && !text.contains("말고")
        && !EXCLUSION.is_match(text)
        && !REJECT.is_match(text)
    {
        return Cow::Borrowed(text);
    }
    let mut kept = String::new();
    let mut fence = None;
    for line in text.lines().map(str::trim) {
        if let Some(marker) = fence {
            if line.starts_with(marker) {
                fence = None;
            }
            continue;
        }
        fence = ["```", "~~~"]
            .into_iter()
            .find(|marker| line.starts_with(marker));
        if fence.is_some() || line.starts_with('>') {
            continue;
        }
        for sentence in line.split_inclusive(['!', '?', '。', '.']) {
            let sentence = sentence
                .rsplit_once("말고")
                .map_or(sentence, |(_, keep)| keep);
            let sentence = EXCLUSION.find(sentence).map_or(sentence, |excluded| {
                let before = &sentence[..excluded.start()];
                if before.trim().is_empty()
                    || before.trim_end().ends_with(',') && !UUID.is_match(before)
                {
                    sentence[excluded.end()..]
                        .split_once(',')
                        .map_or(before, |(_, keep)| keep)
                } else {
                    before
                }
            });
            if !REJECT.is_match(sentence) {
                kept.push_str(sentence);
            } else {
                kept.push(' ');
            }
        }
        kept.push('\n');
    }
    Cow::Owned(kept.trim().to_string())
}

// Project-local document frequency handles domain vocabulary. Exclude
// common prompt scaffolding even in folders with only a handful of rows.
static GENERIC: LazyLock<BTreeSet<&str>> = LazyLock::new(|| {
    "about add agent agents all also analysis and are branch build can change changes check
        claude code codex com context continue create css current debug docs error existing
        false file files fix follow for from git help here how html http https image implement
        implementation implementing improve instructions into issue json list local main make
        master message messages name new open org plan please previous project projects read
        readme refactor request resume review run same session sessions setup should src start
        support system task test tests that the them this true update use users using what with
        daily latest now report status today tomorrow weekly work write www yesterday you your
        could would look need want github utf-8 see
        기준 이제 있어 있는데 관련해서 요청 리뷰 에서 관련해 통해 통해서 저번 우선 가장 하는데
        가능 같은 개발 개선 검토 결과 계속 계획 관련 관련된 구현 그냥 그래서 그런데 그럼
        기능 기존 내용 다시 대한 만들어줘 먼저 문서 문제 반영 변경 변경사항 보고 부분 부탁해
        내일 다음 매일 분석 브랜치 살펴봐 새로 상태 상황 설명 세션 수정 아래 어제 어떻게
        오늘 이거 이게 이렇게 이번 이번주 이어서 이전 일단 있는 자료 작성 작업 적용 정리
        제목 지금 지난 지난주 진행 처리 최근 최신 추가 코드 테스트 파일 프로젝트 필요 하는
        주세요 한번 해보자 해봐 해서 해줘 현재 현황 확인 참고"
        .split_whitespace()
        .collect()
});

fn topic(raw: &str) -> Option<&str> {
    if raw.starts_with('#') {
        return Some(raw);
    }
    let hangul = |ch: char| ('가'..='힣').contains(&ch);
    let len = raw.chars().count();
    if !(2..=42).contains(&len) || GENERIC.contains(raw) {
        return None;
    }
    if !raw.starts_with(hangul) {
        return (3..=40).contains(&len).then_some(raw);
    }
    // Test the original ending first. Removing a particle would turn
    // "확인하는" into "확인하", disguising a routine request as a topic.
    // Never stem or discard a conjugation of an unknown identifier.
    if [
        "해",
        "하고",
        "해서",
        "해줘",
        "해봐",
        "해주세요",
        "해보자",
        "해줄래",
        "하는",
        "하기",
    ]
    .iter()
    .any(|suffix| {
        raw.strip_suffix(suffix)
            .is_some_and(|stem| GENERIC.contains(stem))
    }) {
        return None;
    }
    let word = if len >= 3 && raw.chars().all(hangul) {
        let particle = if len >= 4 {
            raw.strip_suffix("으로")
                .or_else(|| raw.strip_suffix("에서"))
        } else {
            None
        };
        particle
            .or_else(|| {
                raw.strip_suffix([
                    '을', '를', '이', '가', '은', '는', '와', '과', '의', '에', '로',
                ])
            })
            .unwrap_or(raw)
    } else {
        raw
    };
    (word.chars().count() <= 40 && !GENERIC.contains(word)).then_some(word)
}

// Keep a remote branch or the ticket keys in a web path. Preserve case
// and a cut through the last number. Never search the host or query.
fn location_terms(location: &regex::Captures<'_>) -> String {
    let mut replacement = String::from(" ");
    let Some(scheme) = location.name("web") else {
        if let Some(prefix) = location.name("remote") {
            let (_, branch) = location[0].split_once(prefix.as_str()).unwrap();
            if branch.matches('/').count() <= 1 {
                replacement.push_str(branch);
            }
        }
        return replacement;
    };
    let address = location[0][scheme.as_str().len()..]
        .split(['?', '#'])
        .next()
        .unwrap_or("");
    if let Some((_, path)) = address.split_once('/') {
        for key in ISSUE.find_iter(&path.replace('_', "/")) {
            replacement.push_str(&path[key.range()]);
            match &path[key.end()..] {
                ending @ ("..." | "…") => replacement.push_str(ending),
                _ => replacement.push(' '),
            }
        }
    }
    replacement
}

const MAX_TERMS: usize = 32;

fn is_ticket(key: &str) -> bool {
    key.starts_with('#') || (key.contains('-') && !key.contains('/'))
}

fn time(row: &Value, key: &str) -> Option<i64> {
    clock::parse_timestamp(field(row, key)).map(|time| time.timestamp_micros())
}

impl Record {
    pub fn before(&self, other: &Self) -> bool {
        self.last
            .zip(other.first)
            .is_some_and(|(end, start)| end < start)
    }

    pub fn from_row(row: &Value) -> Self {
        let mut record = Self {
            id: row["id"].as_i64().unwrap(),
            first: time(row, "first_observed_at"),
            last: time(row, "observed_at"),
            external: field(row, "external_id").to_ascii_lowercase(),
            branch: match field(row, "git_branch").trim() {
                "HEAD" => String::new(),
                name => name.to_string(),
            },
            ..Default::default()
        };
        // The importer falls back to a folder or source filename for an
        // untitled history. Repeating a path is not additional evidence.
        let stem = std::path::Path::new(field(row, "source_path"))
            .file_stem()
            .and_then(|s| s.to_str())
            .unwrap_or("");
        for (key, visible) in [("title", true), ("original_title", false)] {
            let title = field(row, key).trim();
            if title.is_empty()
                || !Self::is_request(title)
                || title == field(row, "project_name")
                || title == stem
                || title == field(row, "external_id")
                || (!visible && row["original_title"] == row["title"])
            {
                continue;
            }
            record.collect_terms(&request_text(title), visible);
        }
        record
    }

    pub(super) fn collect_terms(&mut self, text: &str, visible: bool) {
        if self.terms.len() >= MAX_TERMS {
            return;
        }
        let cleaned = ADDRESSEE.replace_all(text, " ");
        // A space would split a URL at a tracking ID and let the rest of
        // its query become title evidence. Keep it inside the location.
        let cleaned = UUID.replace_all(&cleaned, "@");
        let cleaned = LOCATION.replace_all(&cleaned, location_terms);
        let title = visible.then_some(text);
        for token in WORD.find_iter(&cleaned) {
            if self.terms.len() >= MAX_TERMS {
                break;
            }
            let word = token.as_str();
            if word.ends_with('/') {
                continue;
            }
            if word.contains('/') {
                // A branch can refer to more than one ticket. Treat the
                // underscore between keys as a separator of equal byte width.
                let slug = word.replace('_', "/");
                let mut keys = ISSUE.find_iter(&slug).peekable();
                if keys.peek().is_some() {
                    for key in keys {
                        if self.terms.len() >= MAX_TERMS {
                            break;
                        }
                        let rest = &cleaned[token.start() + key.end()..];
                        self.add_term(&word[key.range()], rest, title);
                    }
                    continue;
                }
            }
            let raw = word.find('#').map_or(word, |i| &word[i..]);
            self.add_term(raw.trim_end_matches('_'), &cleaned[token.end()..], title);
        }
        // A cut-off name or exhausted budget may conceal another key.
        // Neither is evidence that this title identifies just one ticket.
        if visible
            && (self.terms.len() == MAX_TERMS
                || self.clipped.is_some()
                || self.terms.keys().filter(|s| is_ticket(s)).nth(1).is_some())
        {
            self.ticket = None;
        }
    }

    fn add_term(&mut self, raw: &str, rest: &str, title: Option<&str>) {
        let lower = raw.to_lowercase();
        if raw.contains(['-', '/', '#']) && matches!(rest, "..." | "…") {
            if let Some(text) = title {
                self.clipped = Some(ClippedName {
                    prefix: text.trim_end_matches(['.', '…']).to_string(),
                    shown: lower,
                    full: None,
                });
            }
            return;
        }
        if let Some(word) = topic(&lower) {
            let visible = title.is_some();
            if visible && is_ticket(raw) && !raw.bytes().any(|ch| ch.is_ascii_lowercase()) {
                self.ticket = Some(word.to_string());
            }
            self.terms.entry(word.to_string()).or_insert(visible);
        }
    }

    pub(super) fn title_fragment(&self, term: &str) -> Option<&str> {
        let clipped = self.clipped.as_ref()?;
        (clipped.full.as_deref() == Some(term)).then_some(&clipped.shown)
    }

    pub(super) fn is_request(text: &str) -> bool {
        !text.trim_start().starts_with("# AGENTS.md")
            && !text.trim_start().starts_with("<environment_context>")
    }

    pub(super) fn request_terms(&mut self, text: &str) {
        self.collect_terms(text, false);
        if let Some(clip) = &mut self.clipped {
            clip.check(text);
        }
    }

    pub(super) fn resume_ids(text: &str) -> BTreeSet<String> {
        let mut ids = BTreeSet::new();
        for sentence in text.split(['\n', '!', '?', '。', '.']) {
            // Only the affirmative clause can establish a handoff. Leave
            // unsupported or ambiguous negations to ordinary topic matching.
            let sentence = sentence
                .rsplit_once("말고")
                .map_or(sentence, |(_, keep)| keep);
            let sentence = EXCLUSION.find(sentence).map_or(sentence, |excluded| {
                let before = &sentence[..excluded.start()];
                // "Resume A instead of B" and "Instead of B, resume A".
                if UUID.is_match(before) {
                    before
                } else {
                    sentence[excluded.end()..]
                        .split_once(',')
                        .map_or("", |(_, request)| request)
                }
            });
            if !RESUME.is_match(sentence) || NEGATED.is_match(sentence) {
                continue;
            }
            for found in UUID.find_iter(sentence).take(4) {
                ids.insert(found.as_str().to_ascii_lowercase());
                if ids.len() == 8 {
                    return ids;
                }
            }
        }
        ids
    }
}

fn specific(locator: &str) -> bool {
    let name = locator
        .split(['?', '#'])
        .next()
        .unwrap_or("")
        .rsplit('/')
        .next()
        .unwrap_or("")
        .to_ascii_lowercase();
    !name.is_empty()
        && !matches!(
            name.as_str(),
            "readme"
                | "readme.md"
                | "agents.md"
                | "claude.md"
                | "design.md"
                | "skill.md"
                | "package.json"
                | "package-lock.json"
                | "cargo.toml"
                | "cargo.lock"
                | "go.mod"
                | "pom.xml"
                | ".gitignore"
                | "index.html"
                | "mod.rs"
                | "main.rs"
                | "lib.rs"
                | "index.js"
                | "index.ts"
        )
}

pub(super) fn read(
    conn: &Connection,
    rows: &[&Value],
    index: Option<&Reader>,
    available: &[bool],
) -> Result<Vec<Record>> {
    let mut targets=conn.prepare_cached(
        "SELECT DISTINCT r.id,r.locator FROM session_reference_evidence e
         JOIN reference_resources r ON r.id=e.resource_id
         WHERE e.session_id=? AND e.extractor_version=?
           AND (e.evidence_kind='user_mention' OR (e.evidence_kind='resource_read' AND e.read_outcome='success'))
         ORDER BY r.id LIMIT 100"
    )?;
    let mut records = Vec::with_capacity(rows.len());
    // Limit resident float data even in a single exceptionally large folder.
    // Allocate equally across all eligible Sessions, independent of page or age.
    let samples =
        (128 * 1024 * 1024 / 4096 / available.iter().filter(|ok| **ok).count().max(1)).min(6);
    for (row, available) in rows.iter().zip(available) {
        let mut record = Record::from_row(row);
        if row["index_policy"] == "full" {
            questions::read(conn, &mut record, row["provider_kind"] == "claude")?;
            if !row["scan_stamp"].is_null() {
                let mut cursor = targets.query(params![record.id, REFERENCE_VERSION])?;
                while let Some(target) = cursor.next()? {
                    if specific(&target.get::<_, String>(1)?) {
                        record.targets.insert(target.get(0)?);
                    }
                }
            }
            if let Some(reader) = index.filter(|_| *available && samples > 0) {
                // A broken optional fragment cannot remove a Session.
                record.fragments = reader
                    .fragments(record.id, samples, &record.questions.events)
                    .unwrap_or_default();
            }
        }
        records.push(record);
    }
    Ok(records)
}

#[cfg(test)]
mod tests {
    use super::super::links::infer;
    use super::Record;
    use serde_json::json;

    #[test]
    fn a_cut_through_a_url_or_branch_ticket_preserves_only_its_verified_prefix() {
        for (location, suffix) in [
            (
                "https://issues.example.test/browse/SHOP-42",
                "1 check totals",
            ),
            ("feature/SHOP-42", "1-receipts"),
        ] {
            let prefix = format!("{} {location}", "x".repeat(94 - location.len()));
            assert_eq!(prefix.chars().count(), 95);
            let check = |ticket, branch| {
                let mut a = Record::from_row(&json!({
                    "id":1, "title":format!("{prefix}..."), "git_branch":"main"
                }));
                a.request_terms(&format!("{prefix}{suffix}"));
                let b = Record::from_row(&json!({
                    "id":2, "title":ticket, "git_branch":branch
                }));
                infer(&[a, b])
            };
            assert!(check("SHOP-42", "other").is_empty());
            assert!(check("SHOP-42", "main").is_empty());
            let links = check("SHOP-421", "main");
            assert_eq!(links[0]["reasons"]["terms"], json!(["shop-42…"]));
            assert_eq!(links[0]["reasons"]["context"], 1);
        }
    }

    #[test]
    fn a_cut_off_name_needs_the_same_request_and_a_matching_complete_identifier() {
        for ending in ["...", "…"] {
            let check = |request: &str| {
                let mut start = Record::from_row(&json!({
                    "id":1,"title":format!("Review refactor/ledger_bu{ending}"),"git_branch":"main"
                }));
                start.request_terms(request);
                let next = Record::from_row(&json!({
                    "id":2, "title":"refactor/ledger_buffer 정리", "git_branch":"main"
                }));
                infer(&[start, next])
            };
            let edges = check("Review  refactor/ledger_buffer before shipping");
            assert_eq!(edges[0]["reasons"]["terms"], json!(["refactor/ledger_bu…"]));
            assert_eq!(edges[0]["reasons"]["context"], 1);
            assert!(!json!(edges).to_string().contains("buffer"));
            assert!(check("Review refactor/ledger_budget").is_empty());
            assert!(check("Other changes to refactor/ledger_buffer").is_empty());
            assert!(check("Review refactor/ledger_budget then refactor/ledger_buffer").is_empty());
        }
    }

    #[test]
    fn a_handoff_does_not_include_a_rejected_alternative() {
        let first = "aaaa1111-bbbb-2222-cccc-333344445555";
        let other = "ffff0000-abcd-2345-bbbb-222233334444";
        for text in [
            format!("Resume {first} instead of {other}."),
            format!("Instead of resuming {other}, resume {first}."),
            format!("{other} 말고 {first} 세션을 이어서 진행해줘"),
        ] {
            assert_eq!(Record::resume_ids(&text), [first.to_string()].into());
        }
        let both = Record::resume_ids(&format!("Continue work from {first} and {other}."));
        assert_eq!(both, [first.to_string(), other.to_string()].into());
    }
}
