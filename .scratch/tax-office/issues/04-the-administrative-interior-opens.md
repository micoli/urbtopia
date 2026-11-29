# The Administrative interior opens

Status: resolved
Spec: ../spec.md
Blocked by: 01

## What to build

A fourth Interior family, `administrative`, declared in the Interior profile (never deduced from the building type), and the room that opens from the side panel of the Tax office in the Management view, like a Venue. Empty for now.

## Acceptance criteria

- [x] The Interior profile of `taxOffice` declares the family, a grid that grows with the Tier, the sections of its build menu and the Staff roles (Tax agent, Technician).
- [x] The room opens from the side panel and from its floating button, and closes like the other interiors; a Tax office with an empty floor works as in ticket 2.
- [x] It is not a Venue: no Takings, Visitors, Rank or events.
- [x] The commands that edit an interior (ADR 0083) work on it: place, move, rotate, sell a Fixture.
- [x] Texts in English and French.
