# Inbox tab, its lines and the opening rule

Status: done - typecheck, lint and vitest pass; played in the browser; there are six tabs, not five, and the bar wraps
Blocked by: none
Spec: ../spec.md

## What to build

Pure function building the ordered inbox lines from the social state and Groups; the Inbox tab; links to each subject; the new default tab rule.

## Acceptance criteria

- [x] One line per subject, in the order of the spec; unit tests on the function.
- [x] A pending item is reached in two interactions at most from the HUD.
- [x] Badge total unchanged and consistent with the lines.
- [x] Social opens on Inbox when non-empty, else on Friends; the sign-in and Handle cases keep working.
- [x] Empty state, five tabs usable on phone width and by keyboard, focus returns on close.
