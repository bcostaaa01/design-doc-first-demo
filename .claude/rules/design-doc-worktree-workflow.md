# Design doc first, worktree per feature

Applies to new features in this repo. Small changes (typo, one-line fix, config tweak) skip the design doc, but say that you are skipping it.

## 1. Grill the spec (read-only)

- Do not edit any file in this step.
- Read the relevant code, existing tests, `package.json` scripts and recent git history.
- Ask at most 4 hard edge-case questions. Wait for the answers.

## 2. Design doc

- Write `docs/design/<feature-name>.md`, at most 15 lines:
  goal, in scope, out of scope, state rules, failure cases, test plan.
- Stop and ask for approval before writing any code.
- After approval, commit the doc on its own (`docs(design): add <feature-name>`).
- Do not edit the design doc afterwards. If the design does not hold up while coding, stop and explain what broke, then wait.

## 3. Isolated worktree

- Build the feature in a git worktree on branch `feat/<feature-name>`, never on `main`.
- If this folder is not a git repository yet, stop and ask instead of creating one.

## 4. Build loop

- Run `pnpm typecheck` and `pnpm build` (plus tests and lint if the repo has them) until they pass.
- Do not report the feature as done while any of them fails.

## 5. Hand-off

- Open a small PR, or give a summary if there is no remote.
- Map each line of the design doc to the change that covers it, and list anything not done.
