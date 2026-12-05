# Retention and funnel views

Status: needs-triage
Blocked by: 01, 02
Spec: ../spec.md

## What to build

SQL views (or back-office RPCs) giving, per cohort of account creation day: size, D1, D7, D30 retention; per cohort week: the number of accounts having reached each milestone. A back-office panel showing both as tables.

## Acceptance criteria

- [ ] Test accounts are excluded.
- [ ] D7 of a cohort younger than 7 days is shown as not yet known, not as 0.
- [ ] Only back-office roles can read the views.
