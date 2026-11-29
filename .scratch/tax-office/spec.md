# Tax office

Status: ready-for-agent

Decisions: [ADR 0098](../../docs/adr/0098-the-tax-office-collects-once-an-hour-through-a-double-network-of-tubes.md). Vocabulary: `CONTEXT.md` (Tax office, Administrative interior, Tax agent, Desk, Intake desk, Arrival tube, Return tube, Archive, Next collection).

## Why

A player away for hours returns to an empty account although the 24 h budget is positive: Homes and Offices stop earning once full (8 h of Tax) while the expenses keep running during the replay of the absence.

## Confirmed scope

- One Tax office per city, unlocked at 800 Citizens, 2 500 Urbs, 5 Tiers bought with Urbs.
- Once per game hour it takes a share of the stock of every Home and Office: 5 % with no Tax agent, +2.5 % per Tax agent whose Desk is Linked, 100 % at most. The rest stays under the 8 h cap and is collected by hand.
- Replayed hour by hour during an absence, up to the offline cap; none during a Replan or in forfeited time.
- No power, no pass. No Urbs, the Tax agents stop counting; the building never closes.
- Administrative interior: Intake desk → Arrival tubes → Desk → Return tubes → Archive, Drive from Motor, Gear and Shaft, wear and Technician as in the Packhouse interior. Files are a picture.
- Tax agents: 2 posts per Tier, Technician from Tier 3, hired like a Technician, assigned to a Desk.
- The time before the next pass and the last amount show on the side panel and in the interior.
- The budget counts the automatic income and drops the "collect regularly" warning when it covers the expenses.
- Not in scope: Takings, Grants, a continuous collection, a higher 8 h cap, frozen expenses offline.

## Tickets

1. The Tax office building.
2. The hourly pass takes the base share.
3. Next collection on the side panel and in the interior.
4. The Administrative interior opens.
5. Fixtures of the Administrative interior and their Link.
6. Tax agents raise the share.
7. The budget follows the automatic income.
8. Codex, Advisor and demonstration.
9. Save validation and migration.
