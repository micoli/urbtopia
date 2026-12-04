# Inbox tab, its lines and the opening rule

Status: ready-for-agent
Blocked by: none
Spec: ../spec.md

## What to build

Pure function building the ordered inbox lines from the social state and Groups; the Inbox tab; links to each subject; the new default tab rule.

## Acceptance criteria

- [ ] One line per subject, in the order of the spec; unit tests on the function.
- [ ] A pending item is reached in two interactions at most from the HUD.
- [ ] Badge total unchanged and consistent with the lines.
- [ ] Social opens on Inbox when non-empty, else on Friends; the sign-in and Handle cases keep working.
- [ ] Empty state, five tabs usable on phone width and by keyboard, focus returns on close.
