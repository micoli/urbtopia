# Active days

Status: needs-triage
Blocked by: none
Spec: ../spec.md

## What to build

Table `urb_active_days` (user_id, day in Europe/Paris, primary key both) and RPC `urb_mark_active_day()`, called when a City opens and when the tab comes back after 30 minutes hidden.

## Acceptance criteria

- [ ] One row per account and day whatever the number of calls.
- [ ] A Visit or a read-only session does not mark the day.
- [ ] Nothing is sent under `?e2e`.
