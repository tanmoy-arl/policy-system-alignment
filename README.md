# policy-system-alignment

**One-command install** of the *Policy ↔ System Alignment* agent + skill for [OpenCode](https://opencode.ai).

Give the agent any policy or SOP; it checks the obligations clause-by-clause against the live system (PeopleDesk code on ARL-Source + live PeopleDeskARL data) and produces:

1. `01_System_Alignment_Report.md` — verdict, evidence, gaps (N-xx / G-x), decisions (DQ-xx), priorities
2. `02_<System>_BRD_<Topic>.md` — Business Requirements Document for IT (FR/BR/AC IDs, data model, APIs, screens, rollout, traceability)
3. `03_Email_to_<Recipient>_<Topic>.md` — draft email to HR/IT with your Gmail signature and Drive links

## Install — one command, any platform (needs Node ≥ 18)

```bash
npx policy-system-alignment
```

From GitHub (no npm publish needed):

```bash
npx github:tanmoy-arl/policy-system-alignment
```

From a downloaded `.tgz` (share by email / Drive):

```bash
npx ./policy-system-alignment-1.0.0.tgz
```

What it does: copies the agent to `~/.config/opencode/agents/policy-system-alignment.md` and the skill to `~/.config/opencode/skills/policy-system-alignment/` (respects `XDG_CONFIG_HOME`; works on macOS, Linux and Windows). Then open OpenCode → select the agent **`policy-system-alignment`** (or tell any agent *"use the policy-system-alignment agent"*). Run `/reload` in OpenCode if it is not listed yet.

### Options

| Command | What it does |
|---|---|
| `npx policy-system-alignment` | Install for the current user (global) |
| `npx policy-system-alignment --project` | Install into `./.opencode` of the current repo — commit it so the whole team gets the agent |
| `npx policy-system-alignment --dir <path>` | Install into `<path>` (treated as the `.opencode` folder) |
| `npx policy-system-alignment --uninstall` | Remove the agent + skill (combine with `--project` for the repo copy) |
| `npx policy-system-alignment --dry-run` | Show what would be copied/removed |
| `npx policy-system-alignment --help` / `-v` | Help / version |

## Requirements

- **OpenCode v2**
- MCP servers connected in OpenCode: **ARL-Source** (read-only GitLab) and **ARL-MCP** (read-only PeopleDesk queries)
- Optional: **G-Mail** and **G-Drive** — used only to read your sent-mail signature, upload deliverables to a Drive folder, and send the email when you explicitly ask

## Use

Select the `policy-system-alignment` agent in OpenCode and give it the document:

> Check `/Users/you/Downloads/HR Leave Policy V02.docx` against PeopleDesk.
> Draft the email to `name@akijresource.com`, Cc `a@…; b@…`.
> Upload the deliverables to https://drive.google.com/drive/folders/<folder-id>.

The agent never sends the email unless you say "send". Outputs are saved to `~/Desktop/<Topic> - PeopleDesk/` by default.

## What is inside the package

```
agents/policy-system-alignment.md              the agent definition (OpenCode v2)
skills/policy-system-alignment/
  SKILL.md                                     full working method
  templates/                                   01 Alignment Report · 02 BRD · 03 Email
  reference/peopledesk_anchors.md              verified PeopleDesk anchors (repos, tables, endpoints, limits)
bin/cli.js                                     cross-platform installer (Node built-ins only)
```

## Update / uninstall

- Update: run the `npx …` command again (overwrites the agent and skill).
- Uninstall: `npx policy-system-alignment --uninstall` (or `--uninstall --project`).

## License

MIT
