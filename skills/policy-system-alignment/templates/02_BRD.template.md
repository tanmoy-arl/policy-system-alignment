# BRD — {{TOPIC}} in {{SYSTEM_NAME}}

| Field | Value |
|---|---|
| Document | Business Requirements Document (BRD) |
| Version | **{{v1.0 / v2.0}}** (Draft for review) {{— supersedes v1.0 of DATE}} |
| Date | {{DATE}} |
| Status | Draft — pending policy approval and the open decisions in §16 |
| Source policy | **{{POLICY_NAME}} ({{VERSION, DATE}})** — {{clauses included}} |
| Target system | {{SYSTEM_NAME}} — `{{REPO}}` (API), {{UI surfaces}} |
| Database | `{{DB}}` (schema `saas`) |
| Related document | `01_System_Alignment_Report.md` (same folder) — current-state evidence & gap analysis |

### Change log v1.0 → v2.0  *(re-review only — delete otherwise)*

| Topic | v1.0 | v2.0 |
|---|---|---|
| {{topic}} | {{old}} | {{new + FR refs}} |

---

## 1. Executive summary
{{Policy obligations in short numbered list with exact thresholds. What the system already does. Live volumes. What this BRD adds.}}

## 2. Background & problem statement
{{Why the policy cannot be operated/evidenced today; evidence bullets with numbers; problem statement sentence.}}

## 3. Objectives & success measures

| # | Objective | Measure (post go-live) |
|---|---|---|
| O1 | {{…}} | {{100% of new X have Y populated}} |

## 4. Scope
### 4.1 In scope  ·  4.2 Out of scope  ·  4.3 Users / actors (table: Actor | Role in process)

## 5. Current state summary (as-is)

| Capability | Current state | Evidence |
|---|---|---|
| {{…}} | {{…}} | `file:line` / live columns |

## 6. Business requirements

### 6.1 Module A — {{name}}

| ID | Requirement | Priority |
|---|---|---|
| FR-{{MOD}}-01 | The system shall … | Must / Should / Could |

*(atomic, testable, formula-explicit; add `FR-…` groups for each module; NFR section at the end)*

### 6.x Non-functional requirements

| ID | Requirement |
|---|---|
| NFR-01 | Backward compatibility — … |
| NFR-02 | Performance — … |
| NFR-03 | Security — … |
| NFR-04 | Concurrency — … |
| NFR-05 | Dates / timezone — … |
| NFR-06 | Auditability — … |
| NFR-07 | Configurability — … |
| NFR-08 | Localisation — … |
| NFR-09 | Reporting integrity — … |

## 7. Business rules (BR-nn)

| ID | Rule |
|---|---|
| BR-01 | {{…}} |

## 8. Data model requirements (proposed — follow `saas.` naming)

### 8.1 New tables — table: Table | Purpose | Key columns
### 8.2 Changes to existing objects — bullets per table
### 8.3 Indexes
### 8.4 ERD (logical) — mermaid `erDiagram`

## 9. Process & workflows
### 9.1 End-to-end target process — mermaid `flowchart TD`
### 9.2 State machines — mermaid `stateDiagram-v2` (handover / approvals / etc.)
### 9.3 Landing changes — new columns & filters

## 10. API requirements

| # | Endpoint (existing conventions) | Method | Purpose |
|---|---|---|---|
| A1 | `api/…` | GET/POST | … |

## 11. Validation & error messages

| Code | When | Message |
|---|---|---|
| `ERR-…-01` | … | "…" |

## 12. Screens / views (minimum)

| # | Screen | Users | Key elements |
|---|---|---|---|
| S1 | … | … | … |

## 13. Acceptance criteria (Given/When/Then)

**AC-01 {{title}}** — *Given* …, *when* …, *then* … (numbers arithmetic-checked; state day-1 convention).

## 14. Migration, seeding & rollout

| Step | Content |
|---|---|
| Seed | … |
| Schema | idempotent scripts under `PeopleDesk/DB_SCRIPT/` |
| Backfill | optional / prospective only |
| Rollout | Release 1 (P1) · Release 2 · Release 3 |
| Training | … |
| Cutover | effective date setting in Account settings |

## 15. Assumptions, dependencies & risks
- Assumptions · Dependencies · Risks table (Risk | Mitigation)

## 16. Open decisions

### Resolved by the updated policy *(re-review only)*
### Still open / new

| # | Question | Owner | Proposed default |
|---|---|---|---|
| DQ-01 | … | HC / Finance / Legal | … |

## 17. Traceability matrix — Policy clause → Requirement

| Policy clause | Requirement IDs |
|---|---|
| §x | FR-…, BR-… |

## 18. Glossary

| Term | Meaning |
|---|---|
| … | … |

---
*End of document — version {{vN.DRAFT}}, {{DATE}}. Prepared from: {{policy docx}}; {{repo}} main @ `{{SHA}}`; live `{{DB}}` schema and aggregates.*
