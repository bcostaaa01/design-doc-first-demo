# Health-linked todos

**Goal:** Setup todos that have a matching health check follow that check, so the board always reflects the real machine state.

**In scope:** optional `healthCheckId` on `TodoItem`; link the 8 todos that have a check (`p1-opencode-json`, `p1-mistral-key`, `p2-agents-md`, `p3-helper-scripts`, `p3-pwsh-profile`, `p4-playwright-verify`, `p5-commands`, `p5-optional-cli`); sync on every `GET /api/health`, saved to `data/todos.json`; "synced from health" marker on linked todos in the board; UI reloads todos after a scan.

**Out of scope:** new health checks for the 5 unlinked todos, a linking UI, fixing the existing concurrent-write race in `/api/todos`, a test runner.

**State rules:** check passes: linked todo becomes `done`. Check fails: linked todo becomes `todo` (also from `done`). Linked todos are locked: the status button is disabled in the UI and `PATCH /api/todos` rejects a `status` change on them with 409 (other fields stay editable). Unlinked todos behave as today. `updatedAt` changes only when the status actually changes; no write when nothing changed.

**Failure cases:** `healthCheckId` not found in the scan: todo left unchanged, warning logged. `todos.json` missing or unreadable: sync skipped, health response still returned. Write fails: health response still returned, error logged.

**Test plan:** `pnpm typecheck` and `pnpm build` pass. Manual run on port 3456: linked todos show the marker and match the Health tab; clicking a linked todo does nothing; a `curl` PATCH with a status on a linked todo returns 409; unset `MISTRAL_API_KEY` in the dev server env, re-scan, `p1-mistral-key` shows `todo`; set it, re-scan, shows `done`; unlinked todos still cycle by hand.
