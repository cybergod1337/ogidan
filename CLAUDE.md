# ogidan

Two independent things live in this repo:

1. **Cloudflare Workflows demo** (root) — a Workers app that runs a multi-step Workflow
   and streams live status to a React front end over WebSockets via a Durable Object.
2. **`cyb3rgod/`** — a standalone Python compliance-first bulk email sender. Unrelated to
   the Worker; has its own README, config, and requirements.

## Layout

| Path | What |
|---|---|
| `worker/index.ts` | Worker entry — HTTP routes + WebSocket upgrade |
| `worker/workflow.ts` | The Workflow definition (steps, sleeps, `waitForEvent`) |
| `worker/durable-object.ts` | Durable Object fanning status out to connected clients |
| `src/` | React 19 + Tailwind 4 front end (`App.tsx`, `components/`, `hooks/`) |
| `test/workflow.test.ts` | Vitest tests running in `@cloudflare/vitest-pool-workers` |
| `wrangler.jsonc` | Bindings and Workflow/DO config |
| `cyb3rgod/` | Python email sender (separate tool) |

## Commands

```bash
npm install
npm run dev      # vite dev server at http://localhost:5173
npm run build    # tsc -b && vite build  → dist/
npm test         # vitest (run `npm run build` first — the pool needs dist/client)
npm run lint     # eslint
npm run check    # tsc && wrangler deploy --dry-run
npm run deploy   # build + wrangler deploy
```

`npm test` fails with `The assets directory specified does not exist` on a clean
checkout. That is not a broken test — the Workers test pool loads the built assets, so
run `npm run build` before `npm test`.

## Conventions

- TypeScript everywhere in the Worker and front end; keep `npm run check` clean.
- Regenerate `worker-configuration.d.ts` with `npm run cf-typegen` after changing
  bindings in `wrangler.jsonc` — never hand-edit it.
- Tabs in `package.json`, 2-space elsewhere; Tailwind utility classes over custom CSS.

## `cyb3rgod/` guardrails

The tool is deliberately built to *not* evade filters: one authenticated SMTP identity,
consent flag enforced, suppression list honoured, unsubscribe headers, throttling. Don't
add credential rotation, `From` impersonation, obfuscation, or per-recipient tracking
identity. Secrets, recipient lists, and send logs are gitignored — keep them that way.

## Skills library

364 skills from [`alirezarezvani/claude-skills`](https://github.com/alirezarezvani/claude-skills)
are installed via `.claude/settings.json` (35 plugins from the `claude-code-skills`
marketplace) plus one vendored skill in `.claude/skills/loop-library/`.

- Full list: [`docs/claude-skills/CATALOG.md`](docs/claude-skills/CATALOG.md)
- How it's wired, domain map, update/removal: [`docs/claude-skills/README.md`](docs/claude-skills/README.md)

Skills auto-trigger on description match; name one to force it (*"use the `code-reviewer`
skill"*), or use a slash command (`/cs:backend-review`, `/cs:harness`, `/cs:md-slides`).
Most useful here: `code-reviewer`, `security-guidance`, `playwright-pro`, `a11y-audit`,
`code-to-prd`.
