# Save validation and migration

Status: resolved
Spec: ../spec.md
Blocked by: 04, 06

## What to build

The validation of what the Tax office adds to the save, and proof that old saves are untouched.

## Acceptance criteria

- [x] `validate.ts` accepts and checks the Tax office, its interior (Fixtures, Staff roles, last pass) and rejects a second Tax office with a reason.
- [x] The save version goes up only if the format changes: it does not (one optional field, one building type, one role), so there is no new fixture; the schema snapshot of the contract test still holds.
- [x] An old save with no Tax office loads and behaves as before; a test in the migration contract covers it.
- [x] A save with a Tax office round-trips through export and import.
