# Hall of fame requests: schema and RPC

Status: done - new pgTAP tests (24) and privileges pass on the local database; CI run pending
Blocked by: none
Spec: ../spec.md
ADR: ../../../docs/adr/0100-a-friend-request-can-come-from-the-hall-of-fame.md

## What to build

Supabase migration: a profile setting accepting requests from the Hall of fame (default true) with its RPC setter, returned by the social state; each Hall of fame entry says whether its owner accepts requests; an RPC sending a Friend request to a user id.

## Acceptance criteria

- [x] The request is opened only if the target has a City in the caller's Hall of fame and accepts these requests; otherwise the call succeeds with no effect.
- [x] Block, existing request, existing Friendship and self behave as for the email request.
- [x] Caller needs email and Handle; caps of 20 outgoing and 50 Friends enforced.
- [x] "findable by email" and the new setting do not affect each other.
- [x] SQL tests for each rule; generated types updated.
