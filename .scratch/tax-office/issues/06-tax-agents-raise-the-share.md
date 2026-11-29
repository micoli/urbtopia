# Tax agents raise the share

Status: ready-for-agent
Spec: ../spec.md
Blocked by: 02, 05

## What to build

The Tax agent Staff role and the share it gives: the pass of ticket 2 takes `20 % + 10 % per Tax agent at a Linked Desk`, 100 % at most.

## Acceptance criteria

- [ ] The Tax agent is hired like a Technician (one-off fee of five days of wages, then a daily wage, paid by `payInteriorStaff`), assigned by hand to a Desk, 2 posts per Tier; a Technician post from Tier 3.
- [ ] An agent counts only while his Desk is Linked and the Urbs cover the wages; otherwise he is paid for nothing or stops, and the building never closes.
- [ ] The wear of the Fixtures lowers only the share above the base, never the base.
- [ ] Hired Staff are Jobs of the building; Citizens who do not come leave Unfilled Jobs.
- [ ] The share, its base, the step per agent and the posts per Tier are data.
- [ ] Tests: 0, 3 and 10 agents, an unlinked Desk, no Urbs, a broken tube.
