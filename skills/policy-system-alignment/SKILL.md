---
name: Policy System Alignment
description: Analyze any policy or SOP document against the live system business logic (ARL-Source code + PeopleDeskARL data), produce a System Alignment Report, a Business Requirements Document (BRD) and a draft email for HR/IT. Use when a policy/SOP must be checked against PeopleDesk or another system, or when an alignment report, BRD or gap email is requested.
license: Proprietary
metadata:
  capability: analysis
  version: 1.0.0
---

# Policy ↔ System Alignment (Alignment Report · BRD · Draft Email)

Given **any policy or SOP** (draft or approved; .docx / .pdf / .md / Google Doc), produce three deliverables:

1. `01_System_Alignment_Report.md` — clause-by-clause match of the policy against the live system, with evidence, gaps, decisions and priorities.
2. `02_<System>_BRD_<Topic>.md` — the Business Requirements Document the IT team builds from.
3. `03_Email_to_<Recipient>_<Topic>.md` — a **draft** email to the policy owner / HR, with the user's Gmail signature and links to the two documents.

Templates are in `templates/` next to this file. **Read the relevant template before writing each deliverable.** Verified system anchors are in `reference/peopledesk_anchors.md`.

---

## 0. Inputs & defaults

Confirm if given; otherwise use the defaults and state them in the deliverables:

| Input | Default |
|---|---|
| Policy/SOP file | required — local path or Google Doc/Drive file |
| Target system | **PeopleDesk** — `arl/people-desk-arl-api` (ARL-Source project), DB `PeopleDeskARL` (`peopledesk_arl` source) |
| Working folder | `~/Desktop/<Topic> - <System>/` (create it; keep `source/` copies if useful) |
| Prior version | if a previous review exists for the same policy, this is a **re-review** — see §2 |
| Email recipients | from the user's message; otherwise placeholders and a "before sending" list |
| Drive folder | from the user's link, if any (§7) |

Never block on missing optional inputs — proceed and list the placeholders at the end.

---

## 1. Extract the policy / SOP

```bash
# DOCX (preferred; keeps tables)
pandoc -t gfm --wrap=none "<file.docx>" -o /tmp/<name>.md
# fallback: python-docx (read paragraphs + tables)
# PDF: pdftotext -layout "<file.pdf>" /tmp/<name>.txt   (or the read tool for a local PDF)
# Google Docs/XLSX uploaded to Drive: G-Drive tools, or get_drive_file_download_url → local file
```

Read the complete text. Mark the policy metadata: document name, version/date, status (draft/approved), section numbering.

**Build a Policy Clause Register** (keep it in your scratch notes):

| Clause | Obligation (quote / paraphrase) | Actor | Thresholds / dates / formulas | System implication |
|---|---|---|---|---|

- Capture **every number** (days, months, %, amounts, divisors), **every role/approver** (DoA), **every system field name** mentioned and every explicit process step.
- Note clauses that are **process/legal only** (no system implication) so they are not turned into fake requirements.

---

## 2. Re-review: diff the previous draft

If a previous version was reviewed (look for an existing `01_System_Alignment_Report.md` in the working folder or prior docs given by user):

```python
import re, difflib
clean = lambda p: [l.strip() for l in re.sub(r'<[^>]+>','',open(p,encoding='utf-8').read()).splitlines() if l.strip()]
for l in difflib.unified_diff(clean('old.md'), clean('new.md'), 'v1', 'v2', lineterm='', n=1): print(l[:400])
```
- Produce a **"What changed in the policy"** table (clause, old, updated, status of the earlier gap).
- Keep the **same finding IDs** (G1…, N-01…, DQ-01…) stable. Move resolved DQ rows to "Resolved by the updated policy"; add new DQ/N IDs for new clauses.
- Bump deliverables to **v2**; add a **change log (v1 → v2)** at the top of the BRD and a "supersedes" line in the report.
- **Re-verify every clause again** against current `main`; do not assume code is unchanged.

---

## 3. Establish the system baseline (evidence only)

### 3.1 ARL-Source (read-only GitLab)

Tools: `get_project`, `list_tree`, `search_code`, `read_file`, `list_commits`, `get_commit`, `list_branches`, `list_merge_requests`, `list_projects`.
If a call fails, try `whoami`/`list_projects` first.

Verified limits & workarounds:
- `list_commits` / `list_merge_requests` cap at **100 rows**, no paging. For history since a date, **walk back by SHA**:
  ```
  batch = list_commits(project, since=DATE, limit=100)
  ref = batch[-1].short_id ; repeat list_commits(project, ref=ref, since=DATE, limit=100) until dates < DATE or no new
  ```
- `list_tree` **recursive caps at 100 entries** — list folder by folder or use `search_code`.
- `search_code` query is a literal/keyword match (case-insensitive); snippets are short (~200-400 chars). Use `read_file` (max_chars up to ~200k) for whole modest files. Huge files (`EmployeeService.cs`, >23k lines) are read through `search_code` snippets or DB_SCRIPT files.
- `get_commit(sha, max_chars)` returns message + changed files + diffs (large diffs may be omitted) — use it to prove what changed.
- Snapshot the baseline: `get_project` (last_activity_at, default branch) + newest commit short SHA & date (HEAD). Count commits since the policy date, and per-key-file change counts with `list_commits(path=…)`.

### 3.2 Live database (ARL-MCP, read-only)

- `execute_readonly_query({ sql, source: "peopledesk_arl", format: "compact", limit })`.
- **Blocked**: `information_schema`, `sys.*` (incl. `sys.sql_modules`) → you cannot read SP definitions. Use repo copies under `PeopleDesk/DB_SCRIPT/` if present, or infer behaviour from live aggregates.
- **Schema scope**: `auth` may be denied; `saas` and `pms` tables work. Always test a column list with `SELECT TOP 1 * FROM saas.<table>` instead of querying `INFORMATION_SCHEMA`.
- Aggregate-only queries for reports — **never** select or print names, emails, salaries, phone numbers. Counts, distributions, sums are fine.
- Useful live aggregates: separation counts, employment-type distribution, date-gap distributions, statuses, `IsExitInterviewDone` counts, etc.

### 3.3 Repo facts to rely on for PeopleDesk
Read `reference/peopledesk_anchors.md` — it lists the verified endpoints, tables, columns and pitfalls from the last run (dates, salary hold, clearance, exit interview, disciplinary, auth, etc.). **Verify the line numbers again** with `search_code` — line numbers shift.

---

## 4. Match policy clauses to the system

For each clause in the Policy Clause Register:

1. **Is it implemented?** Find the endpoint / service / table / column / SP: cite `file:line` (current main) or live column/aggregate. 
2. **Grade it:** `Aligned` (exists and behaviour matches) · `Partial` · `Gap (absent)` · `Conflict` (system does something different) · `n/a process/legal`.
3. **Numeric rules** — prove enforcement (or absence) from live data, e.g. distribution of `DATEDIFF(day, dteSeparationDate, dteLastWorkingDate)` in buckets (<0, 0–29, 30–59, 60+), counts by employment type, share %.
4. **Field-semantics audit** — when the policy names a system field, verify its real meaning in the data. Never accept the name on faith (e.g. `dteCreatedAt` is the row-insert timestamp, not a submission date — prove with counts of `dteCreatedAt` vs `dteSeparationDate` vs LWD). Conflicts become a **new finding (N-xx)** with data proof + proposed field mapping.
5. **Attribute availability** — for each threshold (e.g. "monthly rated"), check whether the HR master actually has the attribute (column list via live `TOP 1 *`). If missing, find the nearest proxy field (e.g. `pyrEmployeeSalaryElementAssignHeader.isPerdaySalary`, `pyrSalaryBreakdownHeader.isPerday`, SP heuristics) and record a finding + decision needed.
6. **Existing-module coverage** — check whether a neighbouring module already covers the need (grievance/show-cause for disciplinary, leave handover for resignation handover — does NOT count as coverage; say so explicitly).
7. **Contradictions across sources** — if the policy says a metric is missing but the code has it (or vice versa), record it with evidence.

Classify every finding and decision; never invent thresholds, fields, API names, numbers or dates. If something cannot be checked (e.g. SP internals blocked), write **"Not verifiable from source — confirmed by IT"** and the check needed.

---

## 5. Write `01_System_Alignment_Report.md`

Use `templates/01_System_Alignment_Report.template.md`. Required sections (keep exact numbering):

- Header with policy file + version/date, system snapshot (repo, branch, HEAD SHA, date), review date, supersedes note if v2.
- 1 Verdict (paragraph + at-a-glance table: area | status after review).
- 2 What changed in the policy since the last review (re-review only).
- 3 What already exists (policy step → system evidence table; include live volumes).
- 4 Live volumes & data evidence (counts, distributions, key bold numbers).
- 5 New findings N-xx from this version — each with evidence, impact, need.
- 6 Gaps still open (G1… with evidence).
- 7 Status of decisions (resolved / open / new; table).
- 8 What to implement (P1/P2/P3) mapped to gaps.
- 9 Method & limits.

Rules: every claim has evidence; write "same as previous review" only after re-verifying; bold the key numbers; keep it readable for HR and IT both.

---

## 6. Write `02_<System>_BRD_<Topic>.md`

Use `templates/02_BRD.template.md`. Required sections (exact numbering matters — emails cite them):

Document control table (version, date, status, source policy, target system, DB, related doc) · Change log v1→v2 (if re-review) ·
1 Executive summary · 2 Background & problem statement · 3 Objectives & success measures (O-table) · 4 Scope (in/out + actors) · 5 Current state summary (as-is table) · 6 Business requirements (modules with `FR-<MOD>-nn`, MoSCoW priority) · 7 Business rules (`BR-nn`) · 8 Data model (new tables, altered tables, indexes, mermaid ERD) · 9 Process & workflows (mermaid flow + state machines + landing changes) · 10 API requirements (endpoint table) · 11 Validation & error messages (`ERR-...`) · 12 Screens / views (S-n) · 13 Acceptance criteria (Given/When/Then `AC-nn`) · 14 Migration, seeding & rollout · 15 Assumptions, dependencies & risks · 16 Open decisions (DQ-nn) · 17 Traceability matrix (policy clause → requirements) · 18 Glossary.

Authoring rules:
- Every FR must trace to a policy clause (or be an explicit enabling requirement) and be atomic & testable with MoSCoW priority.
- Put formulas explicitly (e.g. `daily rate = monthly ÷ 30; shortfall = daily rate × unserved days`). If the policy leaves a value "proposed", keep it configurable.
- Follow the system's existing patterns & naming (`saas.` schema, `Int/Dte/Str/Bit/Num` columns, `MessageHelper`, Global Pipeline, clearance config, F&F header/row, existing controller prefixes).
- State `Backward compatibility` (existing records unaffected; effective-date setting) and what happens to historical rows.
- Acceptance criteria must be arithmetic-checked (compute dates/day counts before writing numbers; state day-1 convention clearly).
- Do not design beyond policy: no gold-plating; keep "Could" scope explicit.

---

## 7. Write `03_Email_to_<Recipient>_<Topic>.md`

Use `templates/03_Email.template.md`.

- Header block: **To / Cc / From / Subject / Status: DRAFT — not sent** (plus sent Message ID only after actually sent).
- **Signature** — obtain from the user's own Gmail, not by guessing:
  1. `search_gmail_messages({ user_google_email: "<the user's Google email>", query: "in:sent", page_size: 5, include_headers: true })`
  2. `get_gmail_message_content({ message_id, body_format: "text" })` on the latest sent mail
  3. Copy the closing block exactly (name, designation, unit, cell, email).
- Body: Assalamu Alaikum → Dear <Name> → purpose → links to the two documents (Drive links if in Drive; otherwise file names) → what the policy settles → what the system already supports → numbered gaps (with figures) → decisions needed from HR/Legal (table) → proposed next steps (owners, date, release plan) → closing.
- Recipients as the user stated (respect the exact to/cc list). Use placeholders `[Name]` if none given and list them in a "Before sending" note.
- Include the Drive folder link + direct document links when the files live in Drive.
- **Never send** unless the user explicitly says send. If sending: call `send_gmail_message` from the user's own Google account (from_name = user's name), then verify with `get_gmail_message_content(format:"metadata")` and report the Message ID.
  - Gmail attachments: local files must be copied into `~/.workspace-mcp/attachments/` first (Desktop is blocked). Drive links are usually better than attachments.

---

## 8. Drive upload (optional, if user gives a folder link)

- Extract folder ID from the URL: `https://drive.google.com/drive/folders/<FOLDER_ID>`.
- `create_drive_file({ user_google_email: "<the user's Google email>", file_name, content, folder_id, mime_type: "text/markdown" })` → returns the new file ID; link = `https://docs.google.com/document/d/<ID>/edit`.
- **Do not try to overwrite files uploaded by another client** — `update_drive_file` on them returns **403 appNotAuthorizedToFile**. Instead: create the updated version in the same folder (e.g. `01_..._v2_updated_policy.md`), tell the user the old file stays and should be deleted manually. Files created via `create_drive_file` by this app *can* be updated later.
- Never upload the policy docx unless asked; local-file fileUrl is blocked for the Drive app (base64 possible but heavy).
- Listing the folder: `list_drive_items({ user_google_email, folder_id, page_size: 200 })`; verify sizes/dates after upload.

---

## 9. Quality gate — run before final reply

- [ ] Every finding/status cites `file:line`, commit SHA/date, or live aggregate/column; no unsupported claims.
- [ ] Baseline snapshot recorded: repo, branch, HEAD SHA, review date; policy name/version/date.
- [ ] Numbers recomputed (not copied from memory); arithmetics verified (day counts, percentages, sums).
- [ ] No personal data (names/emails/salaries) in reports; aggregates only.
- [ ] Findings IDs & decision IDs consistent between report, BRD and email; traceability matrix complete.
- [ ] BRD: every FR maps to a policy clause; acceptance criteria testable and numerically correct; data model follows repo conventions; open decisions listed with owner + proposed default.
- [ ] Email: correct To/Cc, signature from sent mail, Drive links / file names, status DRAFT; placeholders listed in the final reply.
- [ ] Versioning: `v2` + "supersedes" + change log when updating.
- [ ] Files saved in the working folder; final reply lists paths + links + what remains for the user (placeholders, deletions, approvals).

---

## 10. Final reply to the user

Short and evidence-led: verdict sentence, 3–6 key numbers/findings, files created (paths + Drive links), any unresolved items (placeholders, Drive permission caveat, SP checks for IT).
