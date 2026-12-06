# Beta tester Medal

Status: needs-triage
Source: engagement proposals before the open beta (2026-12-05).

## Problem

The first players of the open beta are the ones who run into the bugs. Nothing marks them. A permanent distinction costs little and builds loyalty.

## Proposed decisions

- A **Medal** "Beta tester" ("Testeur de la bêta") for every Player account active during the open beta. ("Badge" is reserved for notification counters in `CONTEXT.md`.)
- **Window** stored in a server table (start and end dates), so the end of the beta needs no deployment.
- **Awarded server side** and idempotently, when the account marks an active day (see [beta-metrics](../beta-metrics/spec.md)) inside the window.
- Shown like every Medal, in the Social window and on profiles, with the dates of the beta.
- **Optional second Medal**, "Bug hunter": an account with at least one bug report marked fixed.
- Announced in the Release note of the opening.

## Open questions

- Do anonymous Player accounts get it, or only accounts with an email? Proposed: all, since the Medal follows the account when an email is attached.
- Grant it retroactively to the players of the closed beta?

## Out of scope

Cosmetic rewards in the City (exclusive building), ranking of testers.
