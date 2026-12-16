# Design doc first, worktree per feature

A small showcase of a workflow for building features with a coding agent:
**agree on a short design doc before any code, then build in an isolated git
worktree until the checks pass, then review the change against the doc.**

The app itself is a small local Next.js dashboard for setting up a terminal
coding workstation (setup todos, a system health scan, an architecture map and
a budget calculator). It exists to have something real to build on.

## The approach

1. **Grill the spec (read-only).** Read the code, tests, scripts and history,
   then ask at most 4 hard edge-case questions. No file edits in this step.
2. **Design doc.** At most 15 lines: goal, in scope, out of scope, state rules,
   failure cases, test plan. Stop for approval, then commit the doc on its own.
   The doc is not edited afterwards: if the design breaks, stop and ask.
3. **Isolated worktree.** Build on `feat/<feature-name>` in its own
   `git worktree`, never on `main`.
4. **Build loop.** Run typecheck and build (plus tests and lint when the repo
   has them) until they pass.
5. **Hand-off.** A small PR that maps each line of the design doc to the change
   that covers it, and lists anything not done.

The rule as the agent reads it:
[`.claude/rules/design-doc-worktree-workflow.md`](.claude/rules/design-doc-worktree-workflow.md).

## Where to look

- **The design doc:** [`docs/design/health-linked-todos.md`](docs/design/health-linked-todos.md)
  on the `feat/health-linked-todos` branch. It is the first commit on that
  branch, on its own, so any later change to it would show up in review.
- **The feature commit:** the second commit on that branch. Setup todos that
  have a matching health check now follow it automatically (pass sets done,
  fail sets todo) and are locked against manual changes.
- **The pull request:** the hand-off, with the doc-line-to-change map and the
  manual test results.

## What the run showed

- The useful findings came before any code: which todos map to a check, that a
  UI-only lock needs a server-side `409` as well, and two side effects worth
  writing down (the health scan now writes a file, and a todo ticked by hand
  can flip back on the first scan).
- With those settled, the build passed typecheck and build on the first try
  and the doc did not need a change.
- The cost is a few explicit human stops (questions, doc approval), which pays
  off more on bigger or parallel features than on a small one like this.

## Run it

Windows, Node 22+ and pnpm:

```bash
pnpm install
pnpm dev        # http://localhost:3456
pnpm typecheck
pnpm build
```

The health scan checks the local machine (config files under
`~/.config/opencode`, tools on `PATH`, an environment variable). On another
machine most checks simply show as failing.
