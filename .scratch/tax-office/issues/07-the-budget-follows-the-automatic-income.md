# The budget follows the automatic income

Status: ready-for-agent
Spec: ../spec.md
Blocked by: 02, 06

## What to build

`cityBudget` and its section count the Tax office.

## Acceptance criteria

- [ ] A "Collecte automatique" row shows the current share (for example 45 %) and the automatic income per 24 h, `(Tax + Offices) × share`.
- [ ] `runwayHours` becomes `Urbs / (expenses − automatic income)` per hour, and `null` (endless) when the automatic income covers the expenses.
- [ ] The "collect regularly" warning of the budget disappears when the runway is endless or longer than the offline cap.
- [ ] No change for a city with no Tax office, or with an unpowered one.
- [ ] The wages of the Tax agents stay out of the budget.
- [ ] Tests in `cityBudget.test.ts`; texts in English and French.
