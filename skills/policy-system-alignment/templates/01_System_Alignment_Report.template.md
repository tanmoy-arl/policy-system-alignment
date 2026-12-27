# {{POLICY_NAME}} ({{VERSION_AND_DATE}}) — alignment with {{SYSTEM_NAME}}

| | |
|---|---|
| **Policy checked** | `{{POLICY_FILE}}` — {{VERSION, DATE, what the current draft includes / changed}} |
| **System checked** | `{{REPO}}` on `{{BRANCH}}` (HEAD `{{SHORT_SHA}}`, {{DATE}}) + live `{{DB}}` read-only checks |
| **Review date** | {{REVIEW_DATE}} |
| **Supersedes** | {{v1 of DATE — only for re-reviews}} |

---

## 1. Verdict

{{One paragraph: partially / fully / not aligned. What exists. What is still missing. What the update changed.}}

| Area / policy clause | Status after the review |
|---|---|
| {{clause}} | ✅ Aligned / ⚠️ Partial / ❌ Gap / ⚠️ Conflict |

---

## 2. What changed in the policy since the last review  *(re-review only)*

| # | Updated clause | First draft | Status of that gap |
|---|---|---|---|
| 1 | {{§x.y …}} | {{what it said}} | {{✅ resolved / ⚠️ answered but creates conflict / ❌ new obligation}} |

---

## 3. What already exists (verified on `{{SHA}}` and live DB)

| Policy step | System evidence (`file:line` / endpoint / table / column) |
|---|---|
| {{step}} | {{evidence}} |

**Live volumes ({{DB}}, date):** {{counts}} · {{counts}} · {{counts}}
**{{Breakdown}}:** {{numbers}}

---

## 4. New findings from this version (N-01 …)

### N-01 — {{short title}}
- **Policy:** {{clause + rule}}
- **System today:** {{evidence — file:line / live columns / aggregate}}
- **Data proof:** {{numbers}}
- **Need:** {{what the system must do}}

*(repeat for each new finding)*

---

## 5. Gaps still open (from first review, re-verified)

| # | Gap | Evidence |
|---|---|---|
| G1 | {{gap}} | {{file:line, live numbers}} |

---

## 6. Status of open decisions

| ID | Decision | Status |
|---|---|---|
| DQ-01 | {{question}} | ✅ Closed by §x — {{how}} · ❓ Still open · 🆕 New (proposed default) |

---

## 7. What to implement (updated priorities)

### P1 — Required for policy go-live
1. {{…}}
### P2 — Supporting
8. {{…}}
### P3 — Data
10. {{…}}

---

## 8. Method & limits

- Policy text read from {{file/version}} (diffed against the first draft if applicable).
- System: ARL-Source MCP (read-only GitLab) on `{{repo}}` `{{branch}}` @ `{{SHA}}`; live `{{DB}}` read-only aggregates.
- Blocked / not verifiable: {{SP internals (`sys.sql_modules` blocked), repo SP copy read instead, …}}.
- Line numbers are current-`main` line numbers.

*{{REVIEW_DATE}} — {{vN}}.*
