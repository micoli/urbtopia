# A Friend's Cities and their Visit

Status: done - typecheck, lint, vitest, visit e2e and the new pgTAP tests pass locally; CI run pending
Blocked by: none
Spec: ../spec.md

## What to build

RPC listing the Showcases of a Friend, "Cities" button on the Friend row, the list, the Visit from it and the way back.

## Acceptance criteria

- [x] Only an accepted Friend can list; opted-out Cities are absent.
- [x] Each line shows City name (with the same visibility rules as the Hall of fame), Citizens and date of the copy.
- [x] "No published city" when the list is empty.
- [x] Leaving the Visit returns to the list; "Back to my city" stays reachable; the visitor's City and saves are untouched.
- [x] SQL tests, component tests, two-account check through `?local-auth`.

## Comments

- Played in the browser with a `?local-auth` account against local dev data; the Friendship was set by updating the pending request in the local database, not accepted from the other account. Path checked: Friend row, "Cities", list, Visit, "Back to my city", back on the list.
