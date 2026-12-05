# Retention and funnel in Sentry

Status: ready-for-human - dashboard widgets to create in Sentry
Blocked by: 01, 02
Spec: ../spec.md

## What to build

A Sentry dashboard with the queries of the spec: D1, D7 and D30 retention by `cohort_day`, and the milestone funnel by `cohort_week`.

## Acceptance criteria

- [ ] `cohort_day:legacy` is excluded.
- [ ] A cohort younger than the offset is read as not yet known, not as 0.
