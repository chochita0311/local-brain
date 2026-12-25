#!/usr/bin/env bash

set -euo pipefail

repo_root="$(git rev-parse --show-toplevel)"
cd "$repo_root"

if ! command -v rg >/dev/null 2>&1; then
  printf 'privacy check requires ripgrep (rg)\n' >&2
  exit 2
fi

candidate_list="$(mktemp)"
content_list="$(mktemp)"
excepted_list="$(mktemp)"
local_content_list="$(mktemp)"
regex_patterns="$(mktemp)"
fixed_patterns="$(mktemp)"
local_patterns="$(mktemp)"
exceptions="$(mktemp)"
found="$(mktemp)"
allowed="$(mktemp)"
matches="$(mktemp)"

cleanup() {
  rm -f "$candidate_list" "$content_list" "$excepted_list" "$local_content_list" "$regex_patterns" "$fixed_patterns" "$local_patterns" "$exceptions" "$found" "$allowed" "$matches"
}
trap cleanup EXIT

git ls-files --cached --others --exclude-standard -z > "$candidate_list"

failed=0
candidate_count=0
email_pattern='[[:alnum:]._%+-]+@[[:alnum:].-]+\.[A-Za-z]{2,}'

# Reviewed file and match exceptions live in .privacy-allowlist; the fixed rules above and the script's own
# exclusion below are the only others, and forbidden file types and runtime paths cannot be excepted.
# A line without a tab is one exact path: it admits a reviewed binary or media file and skips the local denylist
# for that file, while the secret, personal-path, email and Git identity checks still apply to it. A
# "path<TAB>match" line accepts exactly that match of every content check in that one file; every other match
# in the file is still reported.
is_allowlisted() {
  local candidate="$1"
  [[ -f .privacy-allowlist ]] || return 1
  awk -F '\t' 'NF == 1 && $1 !~ /^#/ { print }' .privacy-allowlist | grep -Fqx -- "$candidate"
}
if [[ -f .privacy-allowlist ]]; then
  awk -F '\t' 'NF == 2 && $1 !~ /^#/ { print $1 "\t" $2 }' .privacy-allowlist > "$exceptions"
fi
exception_paths=$'\n'"$(cut -f1 "$exceptions" | sort -u)"$'\n'

while IFS= read -r -d '' file; do
  # Removed tracked paths are history, not files in the publication candidate.
  [[ -e "$file" || -L "$file" ]] || continue
  candidate_count=$((candidate_count + 1))
  case "$file" in
    .env|.env.*)
      if [[ "$file" != ".env.example" ]]; then
        printf 'forbidden environment file: %s\n' "$file" >&2
        failed=1
      fi
      ;;
    crates/core/src/backend/insights/runs/process.rs)
      # Compiled source, not a generated Run artifact; content checks still apply.
      :
      ;;
    data/*|*/data/*|runs/*|*/runs/*|exports/*|*/exports/*|artifacts/*|*/artifacts/*|playwright-report/*|*/playwright-report/*|test-results/*|*/test-results/*)
      printf 'forbidden runtime artifact: %s\n' "$file" >&2
      failed=1
      ;;
    *.db|*.db-*|*.sqlite|*.sqlite3|*.jsonl|*.log|*.har|*.trace|*.key|*.pem|*.p8|*.p12|*.mobileprovision)
      printf 'forbidden sensitive file type: %s\n' "$file" >&2
      failed=1
      ;;
    *.png|*.jpg|*.jpeg|*.webp|*.gif|*.pdf|*.zip|*.tar|*.gz|*.7z|*.woff|*.woff2|*.ttf|*.otf)
      if ! is_allowlisted "$file"; then
        printf 'unreviewed binary or media file: %s\n' "$file" >&2
        printf 'add the reviewed path to .privacy-allowlist before committing it\n' >&2
        failed=1
      fi
      ;;
  esac

  if [[ "$file" != "scripts/check-repo-privacy.sh" ]]; then
    # The list itself names every reviewed match, so it is checked against all of them.
    if [[ "$file" == ".privacy-allowlist" || "$exception_paths" == *$'\n'"$file"$'\n'* ]]; then
      printf '%s\0' "$file" >> "$excepted_list"
    else
      printf '%s\0' "$file" >> "$content_list"
      if ! is_allowlisted "$file"; then
        printf '%s\0' "$file" >> "$local_content_list"
      fi
    fi
  fi
done < "$candidate_list"

if [[ "$failed" -ne 0 ]]; then
  exit 1
fi

{
  printf '%s\n' '/Users/[[:alnum:]_.-]+/'
  printf '%s\n' 'https://[^[:space:])]*(slack\.com|atlassian\.net)'
  printf '%s\n' 'AKIA[0-9A-Z]{16}'
  printf '%s\n' 'xox[baprs]-[A-Za-z0-9-]+'
  printf '%s\n' 'sk-ant-[A-Za-z0-9_-]{16,}'
  printf '%s\n' 'gh[pousr]_[A-Za-z0-9_]{20,}'
  printf '%s\n' '-----BEGIN (RSA |OPENSSH |EC |DSA )?PRIVATE KEY-----'
} > "$regex_patterns"

printf '%s\n' "$HOME/" >> "$fixed_patterns"
git_email="$(git config --get user.email || true)"
git_name="$(git config --get user.name || true)"
[[ -n "$git_email" ]] && printf '%s\n' "$git_email" >> "$fixed_patterns"
[[ -n "$git_name" ]] && printf '%s\n' "$git_name" >> "$fixed_patterns"

if [[ -f .privacy-patterns.local ]]; then
  while IFS= read -r pattern; do
    [[ -z "$pattern" || "$pattern" == \#* ]] && continue
    printf '%s\n' "$pattern" >> "$local_patterns"
  done < .privacy-patterns.local
fi

if [[ -s "$content_list" ]]; then
  xargs -0 rg -l --no-messages -f "$regex_patterns" -- < "$content_list" > "$matches" || true
  if [[ -s "$fixed_patterns" ]]; then
    xargs -0 rg -l -F --no-messages -f "$fixed_patterns" -- < "$content_list" >> "$matches" || true
  fi
  if [[ -s "$local_patterns" && -s "$local_content_list" ]]; then
    xargs -0 rg -l -F -i -w --no-messages -f "$local_patterns" -- < "$local_content_list" >> "$matches" || true
  fi
  xargs -0 rg -l --no-messages -- "$email_pattern" < "$content_list" >> "$matches" || true
fi

# A file with reviewed matches is checked match by match, as text, so one reviewed match cannot hide another.
while IFS= read -r -d '' file; do
  : > "$found"
  rg -a -o --no-filename --no-messages -f "$regex_patterns" -- "$file" >> "$found" || true
  if [[ -s "$fixed_patterns" ]]; then
    rg -a -o --no-filename --no-messages -F -f "$fixed_patterns" -- "$file" >> "$found" || true
  fi
  if [[ -s "$local_patterns" ]] && ! is_allowlisted "$file"; then
    rg -a -o --no-filename --no-messages -F -i -w -f "$local_patterns" -- "$file" >> "$found" || true
  fi
  rg -a -o --no-filename --no-messages -- "$email_pattern" "$file" >> "$found" || true
  if [[ "$file" == ".privacy-allowlist" ]]; then
    cut -f2 "$exceptions" > "$allowed"
  else
    awk -F '\t' -v path="$file" '$1 == path { print $2 }' "$exceptions" > "$allowed"
  fi
  if grep -Fvx -f "$allowed" "$found" >/dev/null; then
    printf '%s\n' "$file" >> "$matches"
  fi
done < "$excepted_list"

if [[ -s "$matches" ]]; then
  printf 'privacy check found sensitive content patterns in:\n' >&2
  sort -u "$matches" >&2
  printf 'only file paths are shown; inspect matches locally before committing\n' >&2
  exit 1
fi

printf 'privacy check passed (%s candidate files)\n' "$candidate_count"
