# Return summary dialog

Status: ready-for-human - one check left below; vitest, tsc and biome pass; dialog checked in the browser (opened from the console)
Blocked by: 01
Spec: ../spec.md

## What to build

The dialog, its opening rule and the links of each line; the politics summary moved into it as a section.

## Acceptance criteria

- [x] Shown once per return, never under `?e2e`, during a Visit or the Tutorial.
- [x] Opens after the save conflict and the sign-in prompt, before What's new.
- [ ] Each line reaches its subject in one click; focus returns on close. (wired, not clicked in the browser)
- [x] The politics content is unchanged and no longer shown twice (the digest toast gives way).
- [x] Legacy and modern layouts, light and dark themes, phone width (checked: legacy dark, modern light, 375 px).
