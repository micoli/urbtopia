# Active days sent to Sentry

Status: done - vitest, tsc and biome pass; record checked in the browser, Sentry delivery not observed
Blocked by: none
Spec: ../spec.md

## What to build

The `beta_active_day` Sentry counter, once per device and Paris day, with `cohort_day`, `cohort_week` and `day_offset`.

## Acceptance criteria

- [x] One count per device and Paris day, at opening or when the tab comes back.
- [x] `day_offset` counts Paris days since the cohort day, `90+` beyond 90.
- [x] Unit tests on the Paris day, the ISO week and the offset.
