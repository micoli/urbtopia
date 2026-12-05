# Public Showcase and `?visit=` entry

Status: needs-triage
Blocked by: none
Spec: ../spec.md

## What to build

RPC `urb_public_showcase(city_id)` granted to `anon`; the `?visit=<cityId>` URL parameter opening a read-only Visit at load.

## Acceptance criteria

- [ ] An opted-out or unknown City gives a clear message, then the visitor's own game.
- [ ] Works for a visitor with no account and no local save, without creating one.
- [ ] Nothing of the visitor's City is modified or saved during the Visit.
