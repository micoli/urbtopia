# Beta metrics: where new players stop and whether they come back

Status: needs-triage
Source: engagement proposals before the open beta (2026-12-05).

## Problem

Sentry metrics only measure performance (`tick_ms`, `save_ms`, `load_result` in `src/monitoring/gameMetrics.ts`). Nothing says where a new player stops in the Tutorial, nor how many players come back after one, seven or thirty days. Without these numbers, no feature built for the open beta can be judged.

## Existing

- A Player account is created silently on first play (anonymous Supabase identity), so every player has an id from the first minute.
- Medals already go through an outbox that survives being offline (`src/achievements/medalOutbox.ts`).
- A back office exists (`src/backOffice`).

## Proposed decisions

- **Milestones.** One row per Player account and milestone, first occurrence only. Codes: `tutorial-step-<n>` (1 to 12), `tutorial-skipped-<n>`, `tutorial-done`, `first-production`, `first-tax-collected`, `citizens-10`, `citizens-50`, `citizens-100`, `citizens-500`, `first-friend`, `first-trade`, `first-daily-puzzle`, `city-shared`, `visit-from-link`. Written through an idempotent RPC `urb_track_milestone(code)`.
- **Active days.** One row per Player account and Paris day, written by `urb_mark_active_day()` when a City opens and when the tab comes back after 30 minutes hidden.
- **Views.** Retention by cohort of account creation day (D1, D7, D30) and a funnel counting accounts per milestone per cohort week. Read in the back office, never by players.
- **Offline.** Milestones queue like the Medal outbox and are sent once online.
- **No personal data.** Account id, code, timestamp. No City content, no email. Accounts flagged as test (`?e2e`, `local-auth`, back office) are excluded from the views.
- Objects prefixed `urb_`; RLS: insert only for one's own account through the RPCs, no select for `anon` or `authenticated`.

## Open questions

- Legal mention: first party, no cookie, but linked to an account. One line in the privacy text is probably enough; to confirm.
- Retention of rows: 13 months?
- Should a Time skip count as activity? Proposed: no.

## Out of scope

Third-party analytics, session replay, A/B tests, an in-game "why are you leaving" survey.
