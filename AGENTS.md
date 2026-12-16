# Conventions

- Write everything in English: code, comments, messages, tests and technical docs.
- Exception: use-case documentation goes in `docs/use-cases/`, written in Brazilian Portuguese.
- Layers: `app → routes → models → infra`. Never reverse it.
- `app/api/**/route.ts` only wires dependencies. Logic lives in `routes/` and `models/`.
- Inject dependencies as parameters. In tests, use named fakes in `tests/fakes/`.
- Zod is only imported in `infra/validation.ts`.
- Always use SQL parameters (`$1`), never concatenate input.
- Every new function gets a test, and every bug fix gets a regression test.
- Before finishing: `yarn lint:eslint:check && yarn typecheck && yarn test`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
