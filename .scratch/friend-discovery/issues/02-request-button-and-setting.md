# Request button in the Hall of fame and the Visit, and its setting

Status: ready-for-human - code done, typecheck, lint and vitest pass; setup detour and recipient side not played in the browser
Blocked by: 01
Spec: ../spec.md

## What to build

`SocialClient` (and its fake) support the new setting and request. Button on the Hall of fame row and in the Visit, toggle in Profile, and the setup detour for a player without email or Handle.

## Acceptance criteria

- [x] Button absent for a Friend and for an owner who refuses; "Request sent" when outgoing or just sent.
- [ ] A visitor without email or Handle is told what is missing, configures it, and is offered the same request again.
- [x] Cap errors show an understandable reason.
- [ ] Component tests and stories; keyboard and phone width checked.
- [ ] Played with two accounts through `?local-auth`.

## Comments

- Played in the browser with one `?local-auth` account against local dev data: request sent from a Hall of fame row (pending row confirmed in the database), button in the Visit banner, setting turned off (confirmed in the database), phone width.
- Still to play: the detour of a player without email or Handle (covered by unit tests only), the recipient accepting, keyboard.
