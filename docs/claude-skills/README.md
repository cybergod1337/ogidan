# Claude skills library — install notes

This repository has the [`alirezarezvani/claude-skills`](https://github.com/alirezarezvani/claude-skills)
library (v2.11.2, MIT) wired in as Claude Code plugins. **364 skills across 18 domains**
are available to any Claude Code session opened on this repo.

- Full skill list: [CATALOG.md](CATALOG.md)
- Enabled plugins: [`.claude/settings.json`](../../.claude/settings.json)

## How the install works

`.claude/settings.json` registers the upstream repo as a plugin marketplace and enables
35 plugins from it:

```json
{
  "extraKnownMarketplaces": {
    "claude-code-skills": {
      "source": { "source": "github", "repo": "alirezarezvani/claude-skills" }
    }
  },
  "enabledPlugins": { "engineering-advanced-skills@claude-code-skills": true, "…": true }
}
```

Nothing is vendored except one skill (below), so the checkout stays small and skills
track upstream. Claude Code fetches the marketplace on session start; if it prompts to
trust the marketplace the first time, accept it once.

The upstream marketplace publishes 90 plugins, but many are single-skill plugins that
also ship inside a domain bundle. The 35 enabled here are the **minimum non-overlapping
set that covers all 364 skills** — 14 domain bundles (`engineering-advanced-skills`,
`engineering-skills`, `c-level-skills`, `marketing-skills`, `product-skills`,
`pm-skills`, `ra-qm-skills`, `compliance-os`, `commercial-skills`,
`business-operations-skills`, `business-growth-skills`, `research-ops-skills`,
`markdown-html-skills`, `finance-skills`), the 20 standalone productivity/research/
marketing plugins that no bundle contains, and `c-level-agents` for the `/cs:*` persona
layer. Adding the other 55 plugins would install the same skills twice.

### The one vendored skill

`loop-library` exists in the upstream tree but is not published as a marketplace plugin,
so it is copied into [`.claude/skills/loop-library/`](../../.claude/skills/loop-library)
(44 KB, MIT © Forward Future — `LICENSE` kept alongside it).

## What you get

| Surface | Count | Notes |
|---|---|---|
| Skills | 364 | Auto-invoked by description match, or by name |
| Slash commands | 114 unique | 79 in the `/cs:*` family (C-suite office hours, reviews, sprints) |
| Subagents | 106 unique | `cs-*` personas plus domain agents |
| Python tools | 682 scripts | stdlib-only, no pip installs |

Skills, agents, and commands are three different things in this library:

- **Skill** — *how* to execute a task. Loaded when the request matches its description.
- **Agent** — *what* task to do. A subagent with its own tool budget and loop.
- **Command** — an explicit entry point you type (`/cs:cfo-review`, `/cs:harness`).
- **Persona** — cross-domain voice layered on top (`founder-mode`, `caveman`, `andreessen`).

## Domain map — what to reach for

| Need | Domain | Representative skills |
|---|---|---|
| Architecture, DevOps, cloud, agents, security | `engineering` (86) | `agent-harness`, `zero-hallucination-coder`, `security-guidance`, `kubernetes-operator`, `slo-architect`, `chaos-engineering` |
| Day-to-day coding roles | `engineering-team` (52) | `senior-architect`, `code-reviewer`, `playwright-pro`, `a11y-audit`, `docker-development` |
| Exec advisory, board, founder mode | `c-level-advisor` (68) | `cto-advisor`, `cfo-advisor`, `boardroom`, `board-deck-builder`, `decision-logger` |
| Content, SEO/AEO, CRO, paid, lifecycle | `marketing-skill` (48) | `aeo`, `content-strategist`, `copywriting`, `email-sequence`, `form-cro` |
| Discovery, PRDs, roadmaps | `product-team` (17) | `code-to-prd`, `agile-product-owner`, `apple-hig-expert` |
| Delivery, capacity, risk | `project-management` (9) | `capacity-planner`, `epic-design` |
| MDR/FDA/ISO, QMS | `ra-qm-team` (19) | `fda-qsr-audit-prep`, `capa-officer`, `clinical-research` |
| GDPR, EU AI Act, ISO 42001 | `compliance-os` (9) | `gdpr-audit-prep`, `ai-act-readiness`, `aims-audit` |
| Pipeline, pricing, deal desk | `commercial` (8) | `deal-desk`, `commercial-forecaster`, `commercial-policy` |
| Internal ops, knowledge, comms | `business-operations` (7) | `knowledge-ops`, `internal-comms` |
| CS, sales eng, RevOps | `business-growth` (5) | `customer-success-manager`, `revenue-operations` |
| Modelling, SaaS metrics | `finance` (4) | `financial-analyst`, `financial-health` |
| Literature, grants, patents | `research` (9) | `deep-research`, `litreview`, `grants`, `patent` |
| Clinical/market/product research ops | `research-ops` (5) | `clinical-research`, `market-research` |
| Capture, review, focus, meetings | `productivity` (11) | `capture`, `weekly-review`, `deep-work`, `meetings` |
| Markdown → standalone HTML | `markdown-html` (5) | `md-document`, `md-slides`, `md-review`, `design-system` |
| Landing pages | `marketing` (1) | `landing` |
| Designing bounded agent loops | `loop-library` (1) | `loop-library` (vendored) |

Most domains ship a router skill (`engineering-skills`, `c-level-skills`,
`business-growth-skills`, …) — ask the domain question and the router picks the specific
skill for you.

## Using them here

Skills fire on description match, so plain requests work: *"review this worker for
security issues"*, *"turn `worker/workflow.ts` into a PRD"*, *"write a launch email for
the workflows demo"*. To force one, name it: *"use the `code-reviewer` skill on
`src/App.tsx`"*. Slash commands are explicit: `/cs:backend-review`, `/cs:harness`,
`/cs:md-slides`.

The two most relevant to this codebase: `playwright-pro` and `a11y-audit` for the React
front end, `security-guidance` and `code-reviewer` for the worker and the `cyb3rgod`
sender.

## Verify

```bash
# In a Claude Code session on this repo
/plugin              # 35 plugins listed under the claude-code-skills marketplace
```

```bash
# Config sanity check
python3 -c "import json;d=json.load(open('.claude/settings.json'));print(len(d['enabledPlugins']),'plugins')"
```

## Update / remove

- **Update:** `/plugin marketplace update claude-code-skills` — plugins follow the
  upstream default branch. Re-run the catalog generation if you want `CATALOG.md` to
  match a newer upstream version.
- **Add a plugin:** add `"<name>@claude-code-skills": true` to `enabledPlugins`.
- **Remove everything:** delete `.claude/settings.json` and `.claude/skills/loop-library`.

## Notes before you lean on it

- These are third-party prompts, not audited code. The 682 Python tools are stdlib-only,
  but read a tool before running it against real data — especially anything under
  `cyb3rgod/` where the inputs are recipient lists.
- Enabling all 364 skills puts a lot of skill descriptions in every session's context.
  If sessions start feeling slow or unfocused, trim `enabledPlugins` to the domains this
  repo actually uses (engineering + engineering-team + product + markdown-html).
- Upstream is MIT-licensed; `loop-library` is MIT © Forward Future.
