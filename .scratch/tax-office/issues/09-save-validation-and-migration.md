# Save validation and migration

Status: ready-for-agent
Spec: ../spec.md
Blocked by: 04, 06

## What to build

The validation of what the Tax office adds to the save, and proof that old saves are untouched.

## Acceptance criteria

- [ ] `validate.ts` accepts and checks the Tax office, its interior (Fixtures, Staff roles, last pass) and rejects a second Tax office with a reason.
- [ ] The save version goes up only if the format changes; a fixture of the new version is added under `src/persistence/fixtures`.
- [ ] An old save with no Tax office loads and behaves as before; a test in the migration contract covers it.
- [ ] A save with a Tax office round-trips through export and import.
