# Hall of fame requests: schema and RPC

Status: ready-for-agent
Blocked by: none
Spec: ../spec.md
ADR: ../../../docs/adr/0100-a-friend-request-can-come-from-the-hall-of-fame.md

## What to build

Supabase migration: a profile setting accepting requests from the Hall of fame (default true) with its RPC setter, returned by the social state; each Hall of fame entry says whether its owner accepts requests; an RPC sending a Friend request to a user id.

## Acceptance criteria

- [ ] The request is opened only if the target has a City in the caller's Hall of fame and accepts these requests; otherwise the call succeeds with no effect.
- [ ] Block, existing request, existing Friendship and self behave as for the email request.
- [ ] Caller needs email and Handle; caps of 20 outgoing and 50 Friends enforced.
- [ ] "findable by email" and the new setting do not affect each other.
- [ ] SQL tests for each rule; generated types updated.
