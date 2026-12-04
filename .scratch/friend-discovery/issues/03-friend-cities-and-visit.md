# A Friend's Cities and their Visit

Status: ready-for-agent
Blocked by: none
Spec: ../spec.md

## What to build

RPC listing the Showcases of a Friend, "Cities" button on the Friend row, the list, the Visit from it and the way back.

## Acceptance criteria

- [ ] Only an accepted Friend can list; opted-out Cities are absent.
- [ ] Each line shows City name (with the same visibility rules as the Hall of fame), Citizens and date of the copy.
- [ ] "No published city" when the list is empty.
- [ ] Leaving the Visit returns to the list; "Back to my city" stays reachable; the visitor's City and saves are untouched.
- [ ] SQL tests, component tests, two-account check through `?local-auth`.
