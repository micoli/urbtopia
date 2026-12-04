# Request button in the Hall of fame and the Visit, and its setting

Status: ready-for-agent
Blocked by: 01
Spec: ../spec.md

## What to build

`SocialClient` (and its fake) support the new setting and request. Button on the Hall of fame row and in the Visit, toggle in Profile, and the setup detour for a player without email or Handle.

## Acceptance criteria

- [ ] Button absent for a Friend and for an owner who refuses; "Request sent" when outgoing or just sent.
- [ ] A visitor without email or Handle is told what is missing, configures it, and is offered the same request again.
- [ ] Cap errors show an understandable reason.
- [ ] Component tests and stories; keyboard and phone width checked.
- [ ] Played with two accounts through `?local-auth`.
