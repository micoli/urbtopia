---
status: proposed
---

# The Tax office collects once an hour through a double network of tubes

A player who leaves the city finds an empty account on return, although the 24 h budget is positive. Homes and Offices stop earning once their stock is full (8 h of Tax), while the expenses (transport, water, Waste, energy) keep running during the absence, replayed up to the offline cap. The Tax office collects for the player.

## Decisions

- **A building collects, by itself.** The Tax office (`kind: taxOffice`) collects the Tax of the Homes and the Urbs of the Office buildings for the whole city, with no reach. It does not collect Takings or Grants, which have their own rules. A city without a Tax office collects by hand as before; no save changes behaviour until one is built.
- **Only one, bought with Tiers.** Unique like the Town hall and the Architect office (ADR 0091), not a Build limit with an Escalating price. Unlocked at 800 Citizens, 2 500 Urbs, 5 Tiers bought with Urbs. All numbers are data (ADR 0023).
- **One pass per game hour.** The pass falls on the hour boundaries of the game clock (`ECOLOGY.hourMs` shifted by `timeOffset`), the boundaries the replay already steps on. An absence replays one pass per hour, up to the offline cap. A Replan stands the clock still, so no pass; time lost beyond the cap gives none either. The side panel and the interior show the time before the next pass and the amount of the last one.
- **A pass takes a share, never the whole stock.** It takes a share of each Home's and Office's stock: 5 % with no Tax agent, +2.5 % per Tax agent whose Desk is Linked, 100 % at most. The rest stays in the building, under the 8 h cap, and is collected by hand; the Tax bubbles keep showing it. The share is the reward for fitting out the interior, so manual collection keeps its meaning.
- **No power, no pass.** The Tax office consumes power like the other buildings. Without it the Homes fill up again as today. Wear and a missing Technician only lower the share above the base; they never stop the base collection. When the Urbs fall short, the Tax agents stop counting and the building never closes, so a lack of Urbs cannot cause a spiral.
- **An Administrative interior, a fourth Interior family.** Built on the Line and the Link of the Packhouse interior (ADR 0085), with Fixtures that are templates with ports (ADR 0093): Intake desk → Arrival tubes → Desk → Return tubes → Archive. The Arrival and Return tubes are two media that never join; the Desk is the only bridge. Several Desks work in parallel. Motor, Gear and Shaft give the Drive; no new network. Files are a picture, never counted or saved.
- **A Tax agent works at a Desk.** Staff role hired like a Technician (one-off fee of five days of wages, then a daily wage), assigned by hand to a Desk, 2 posts per Tier, a Technician from Tier 3. He counts only while his Desk is Linked.
- **The budget follows.** The automatic income is `(Tax + Offices per hour) × share`. The cover of the Urbs in hand becomes `Urbs / (expenses − automatic income)` per hour, endless when the automatic income covers the expenses, and the warning of the budget panel ("collect regularly") disappears then. A "Collecte automatique" line shows the share. The wages of the Tax agents stay out of the budget, like those of the Staff of every interior.
- **Guidance.** A Codex page, and an Advisor suggestion once a Home has reached its cap; no tutorial step.

## Why

Collecting by hand is a rule that punishes absence: the stock is capped and the costs are not. Capping the costs would change the economy for every city. A building the player chooses to build, and fits out, answers the problem where it arises and gives the late game a place to invest.

## Considered options

- **Continuous collection, credited every tick.** Rejected: the Homes would never fill up and the bubbles would lose their meaning; an hourly pass gives a visible rhythm (the time before the next pass) and the replay already steps by hour.
- **Collect the whole stock for free.** Rejected: it would make the interior pointless and the building a pure convenience. A low base share and a share earned by agents give the player something to design.
- **Raise the 8 h cap, or freeze the expenses offline.** Rejected here: the first does not solve a long absence, the second changes the balance of every city. Left open as separate decisions.
- **One network of tubes, the Desk as a plain Machine on the Line.** Rejected: the player would not need to lay out a flow; two media make the Desk a real step between the Intake desk and the Archive.
- **A new interior family against a Service or a Production interior.** Rejected: the Tax office serves no Citizens and produces nothing; reusing a family would bend its rules.

## Consequences

- `CONTEXT.md` gains Tax office, Administrative interior, Tax agent, Desk, Intake desk, Arrival tube, Return tube, Archive and Next collection; Tax and Interior family are completed.
- A new building definition with its Tiers, an Interior profile for the Administrative family, and the Fixture templates, in `assets/defs`.
- `replay` runs a pass at each hour boundary; the Replan and the forfeit of offline time are unchanged.
- The budget (`cityBudget`) and its warning take the share into account.
- The saves need no migration and the version stays at 22: a new building type, an optional `taxPass` on a building and a new interior Staff role add to the format without changing any top-level key. The validation accepts them, refuses a second Tax office, and an older save loads and behaves as before.
- The Administrative interior runs on the floor engine of the Production interiors (`hasFloorEngine`): Fixtures, ports, wear and Technician are the same code. Only the Line engine changed, so that it links ports of the same medium; the Arrival and Return media are the two it knows beyond Packets.
- The Tax agent is a plain role, like the farmhand: assigned to a Desk by hand, counted by the share of Jobs Citizens fill. A city with no unemployed Citizen leaves his Job unfilled and he adds nothing.

## What the share really does

A pass takes a share of the stock and the stock keeps filling, so it settles at the hourly flow over the share, capped by what a Home or an Office holds (8 h). Over time the Tax office therefore collects `min(1, 8 × share)` of the flow: everything from a share of 12.5 %. With 5 % and no agent it collects 40 % of the flow, and each Tax agent whose Desk is linked adds 20 % of it: three agents reach 12.5 % and the whole flow, so the agents are what make the building efficient. A first choice of 20 % with no agent already collected everything and left the agents with nothing to add. The budget counts it this way. The figures are data in `economy.json`.
