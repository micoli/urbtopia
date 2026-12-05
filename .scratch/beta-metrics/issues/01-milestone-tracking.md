# Milestones sent to Sentry

Status: done - vitest, tsc and biome pass; record checked in the browser, Sentry delivery not observed
Blocked by: none
Spec: ../spec.md

## What to build

Pure function giving the milestones a City has reached, the Tutorial end milestone from two successive states, and the `beta_milestone` Sentry counter sent once per device.

## Acceptance criteria

- [x] Each milestone is sent once per device, whatever the number of Cities or sessions.
- [x] A device with a played City when the metrics ship records its reached milestones without sending them, with the cohort `legacy`.
- [x] Nothing is sent under `?e2e`, `?promo`, `?local-auth` or while read-only.
- [x] Unit tests on the milestones and on the once-per-device rule.
