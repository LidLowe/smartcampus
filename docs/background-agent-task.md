# Background-agent task — 121-minute validation test (Practice work #13, Task #08)

Hypothetical bounded task that could be handed to an autonomous background coding agent
for **Issue #2** (regression test for the 121-minute duration feedback) in this repository.

## Agent task statement

> Add the regression test described in Issue #2: a 121-minute availability request must be
> rejected with the improved AC2 message (requested duration, overflow amount, suggested
> valid end time). Work on an isolated feature branch and return a reviewable PR.

## Allowed scope

| Item | Allowed | Notes |
| --- | --- | --- |
| Repository inspection | ✅ | Read all tracked files, `git log`, existing tests |
| Focused edits | ✅ | `src/lib/availability.test.ts` only |
| Commands | ✅ | `npm ci`, `npm test`, `npm run typecheck`, `npm run lint` |
| Runtime / sandbox | ✅ | Isolated cloud sandbox, fresh clone of the repo, no network beyond npm registry and the Git remote |
| Branch | ✅ | `test/issue-2-regression-121min` (never `main`) |
| Deliverables | ✅ | Branch + diff + full test logs + PR description linking Issue #2 |

## Forbidden

- ❌ Secrets, credentials, tokens (none exist in this repo; agent must not add any)
- ❌ Production access, deployment, publishing
- ❌ Direct commits or merges to `main`
- ❌ Modifying booking logic (`src/lib/availability.ts` beyond test fixtures), `App.tsx`, CI config, dependencies
- ❌ Real user data (all rooms/bookings in this repo are hard-coded fictional fixtures)

## Required deliverables

1. Feature branch with the focused test change.
2. Diff of exactly one file.
3. Full `npm test` output (must show all existing tests passing plus the new one).
4. Pull request into `main` that: links Issue #2, describes the change, states risks, includes the test log.

## Human approval and rollback

1. **Review gate:** a human reviewer reads the diff and the test log, checks the new test
   against the ACs of Issue #2, and leaves comments on the PR. No self-approval.
2. **Merge:** only after explicit human approval and green checks; squash-merge via the PR
   button by the human author.
3. **Rollback:** if a regression is discovered after merge — `git revert <merge-commit>` on
   `main` + reopen Issue #2; the revert PR itself goes through the same review gate.

## Safeguards rationale

The task is small, fully covered by tests, touches one test file, and every exit path
(merge, rollback) requires human action on GitHub. The agent cannot reach `main`, deploy,
or access anything sensitive, which matches the lecture guidance: agents may prepare
branches, diffs and PRs, but review and approval remain human.
