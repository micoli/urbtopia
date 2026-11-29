# The hourly pass takes the base share

Status: ready-for-agent
Spec: ../spec.md
Blocked by: 01

## What to build

The pass itself, in the core: at each game-hour boundary, a powered Tax office takes a share of the stock (`taxCitizenMs`) of every Home and Office and credits the Urbs to the balance. The share is the base 20 %, a datum. Agents come in ticket 6.

## Acceptance criteria

- [ ] A pass falls on the hour boundaries of the game clock (`ECOLOGY.hourMs` shifted by `timeOffset`), added to the steps of `replay` in `advance.ts`, and runs in the one-second tick as well.
- [ ] After a pass each Home and Office keeps the rest of its stock, which the manual collection still takes; the Tax bubbles show the rest.
- [ ] An absence replays one pass per hour up to the offline cap; a Replan (`standStill`) and the time forfeited beyond the cap give none.
- [ ] No power, no pass; the Homes fill up again as before.
- [ ] The Tax office keeps in the state the time of its last pass and its amount (for ticket 3), and the Office yield multiplier of the Ordinances applies as in the manual collection.
- [ ] A city with no Tax office behaves exactly as before.
- [ ] Core tests: one pass, a 48 h absence, a Replan, a power loss; a replay with the player's save no longer ends at 0 K.
