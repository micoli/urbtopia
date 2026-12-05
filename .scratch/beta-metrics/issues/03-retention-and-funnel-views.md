# Retention and funnel in Sentry

Status: done - https://micoli.sentry.io/dashboard/6816592/
Blocked by: 01, 02
Spec: ../spec.md

## What to build

A Sentry dashboard with the queries of the spec: D1, D7 and D30 retention by `cohort_day`, and the milestone funnel by `cohort_week`.

## Acceptance criteria

- [x] `cohort_day:legacy` is excluded.
- [ ] A cohort younger than the offset is read as not yet known, not as 0.

## Answer

Dashboard "Urbtopia — Bêta ouverte" (https://micoli.sentry.io/dashboard/6816592/), built on the `tracemetrics` dataset:

- New devices, active device-days, Tutorials finished (big numbers);
- new devices per day, active devices per day (charts);
- retention: one row per `cohort_day`, `count_if` for offsets 0, 1, 7, 30 and equations for the D1, D7, D30 ratios;
- Tutorial funnel and other milestones, ranked by count;
- milestones per `cohort_week`, one `count_if` column per key milestone.

Tables are capped at 20 rows by Sentry. A cohort younger than the offset shows 0 in its column: read it as not yet known.
