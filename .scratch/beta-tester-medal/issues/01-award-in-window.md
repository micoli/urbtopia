# Award inside the beta window

Status: needs-triage
Blocked by: beta-metrics 02
Spec: ../spec.md

## What to build

Table holding the beta window, Medal code, award inside `urb_mark_active_day()` when the day falls inside the window; FR/EN names and the display with the beta dates.

## Acceptance criteria

- [ ] Awarded once per account, whatever the number of active days.
- [ ] No award outside the window; changing the end date needs no deployment.
- [ ] Shown in the Social window and on Friends' profiles like other Medals.
