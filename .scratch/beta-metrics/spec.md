# Beta metrics: where new players stop and whether they come back

Status: done - dashboard: https://micoli.sentry.io/dashboard/6816592/
Source: engagement proposals before the open beta (2026-12-05).

## Problem

Sentry metrics only measure performance (`tick_ms`, `save_ms`, `load_result` in `src/monitoring/gameMetrics.ts`). Nothing says where a new player stops in the Tutorial, nor how many players come back after one, seven or thirty days. Without these numbers, no feature built for the open beta can be judged.

## Decisions

- **Stored in Sentry, not in the database.** Two Sentry counters, sent like `display_setting` (`src/monitoring/displaySettingsMetrics.ts`), with the usual game attributes (`gpu`, `device`, `city_size`, `city_id`). No table, no RPC, no back-office panel.
- **Counted per device.** The device remembers in local storage its Cohort day, its last active day and the milestones already sent, so each counter is sent once per device. A player on two devices counts twice; a player who clears the storage starts a new cohort.
- **Cohort.** The Paris day of the first session on a fresh game (Tutorial at its first step, no building). A device that already holds a played City when the metrics ship has the cohort `legacy`, and its milestones already reached are recorded without being sent.
- **`beta_active_day`**: sent once per device and Paris day, when the game opens and when the tab comes back. Attributes `cohort_day`, `cohort_week` (ISO week) and `day_offset` (days since the cohort day, `90+` beyond).
- **`beta_milestone`**: sent the first time the device reaches a milestone, with attribute `milestone` and the cohort attributes. Milestones:
  - `tutorial-step-<n>` (1 to 12), `tutorial-done`, `tutorial-skipped-<n>` (step at which the Tutorial was skipped);
  - `first-production`, `first-market-sale`, `first-friend-request`, `first-trade-offer`, `first-visit`, `first-challenge` (from the Achievements of the City);
  - `first-daily-puzzle` (a Daily puzzle reward claimed);
  - `citizens-10`, `citizens-50`, `citizens-100`, `citizens-500`.
- **Not sent** under `?e2e`, `?promo` or `?local-auth`, nor while the game is read-only (Visit, back office, another tab).
- No personal data beyond what Sentry already holds (the account id set by `installSentryIdentity`).

## Reading in Sentry

Dashboard "Urbtopia — Bêta ouverte": https://micoli.sentry.io/dashboard/6816592/ (period 30 days, all environments: pick `production` in its filter to leave out development).


- Retention D1 of a cohort day: `beta_active_day` with `day_offset:1` divided by `day_offset:0`, grouped by `cohort_day`. Same for 7 and 30. Exclude `cohort_day:legacy`.
- Funnel: `beta_milestone` grouped by `milestone`, filtered on a `cohort_week`, divided by `beta_active_day` `day_offset:0` of the same week.

## Out of scope

Database storage, back-office panel, cross-device identity, A/B tests, in-game survey.
