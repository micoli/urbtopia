# Choose another City and claim elsewhere

Status: ready-for-agent
Blocked by: 02
Spec: ../spec.md

## What to build

"Choose another City" on an offer and "Claim by opening <City>" on a claim, both switching City and reopening the Inbox.

## Acceptance criteria

- [ ] After the switch the Inbox reopens on the same offer; if it is gone, the player is told.
- [ ] Claims owed to closed Cities are listed, counted in the badge, with their deadline when there is one.
- [ ] A refused City switch (the existing rules) shows its reason and loses nothing.
- [ ] Checked with two accounts and several Cities through `?local-auth`.
