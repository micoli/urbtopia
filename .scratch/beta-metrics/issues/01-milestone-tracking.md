# Milestone tracking

Status: needs-triage
Blocked by: none
Spec: ../spec.md

## What to build

Migration with `urb_milestones` (user_id, code, reached_at, primary key user_id + code) and the RPC `urb_track_milestone(code)`. Client side: a milestone outbox on the model of `medalOutbox.ts`, and the calls for the Tutorial steps, skip and end, first production, first tax collected and Citizen thresholds.

## Acceptance criteria

- [ ] Calling the RPC twice with the same code keeps the first `reached_at`.
- [ ] Codes outside the known list are refused by the RPC.
- [ ] Offline milestones are sent after reconnection; unit tests on the outbox.
- [ ] Nothing is sent under `?e2e`.
- [ ] A player cannot read or delete rows, even their own.
