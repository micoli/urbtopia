# Urbtopia: feature inventory and ideas for what comes next

## Context
This document has two parts:
- an exhaustive list of Urbtopia's features;
- ideas for how the game could evolve: gameplay, minigames and everything else.

The inventory cross-checks several sources: `src/`, `assets/defs/`, ADRs 0001 to 0094, `CONTEXT.md`, `supabase/migrations`, the `.scratch/` backlog and the unmerged branches.

The ideas leave out work already in progress, so none of them duplicates it. They build on mechanisms the engine already has:
- seeded draws at hour boundaries;
- the interior link engine;
- deterministic replay;
- solvers;
- server Challenges.

---

## Part 1: exhaustive inventory

### 1.1 Engine and time
- **Pure, replayable core.** `dispatch(state, command, now)` handles about 150 Commands (`src/core/engine/`).
- **Offline catch-up.** It is capped at 48 h and runs step by step: at every hour, and at every end of a production, a sale or a Gathering.
- **Time skip** (`SkipTime`, `SkipToCycleHour`).
- **Day/night cycle** in 4 phases, separate from the economy clock. Windows light up at night, and an "always day" option exists.
- **Adaptation period** after a change.
- **4 difficulty levels**: cozy, easy, medium and hard.
- **Balancing autoplayer**, dev only (`?simulation`).

### 1.2 Map and terrain
- **Map size.** 128×128 tiles, made of 8×8 Parcels of 16×16. The player owns 4 at the start. Further Parcels must be adjacent and cost 300 × 1.12ⁿ.
- **Building placement**: rotation, Access modes (front, BRT only), move, sale at 75 %, Repaint.
- **Wild land**: decorative, derived from the map and never saved.
- **Water**: tiles to lay and remove, plus sea scenery (a desert island and 3 forts).
- **Bridges**: 1, 2, 3 or 5 tiles long, carrying a road, a BRT or pedestrians. They can cross over other infrastructure. Drawbridges open for boats and stop the traffic while open.
- **Underground**: level −1 (pedestrian walkways, from 200 Citizens) and level −2 (metro tunnels).

### 1.3 Mobility
- **Roads**: 3 road tiers, crossings, 3×3 roundabouts.
- **Congestion** simulated per lane. It lowers Well-being, and a button jumps to the worst bottleneck.
- **Job search.** Each Citizen picks a commute mode by travel time: car, walking, bike or transit.
- **Unemployment.** It lowers Well-being. Homes with no road count their unemployed.
- **Pedestrian network**: sidewalks, Pedestrian ways, walking trips to 8 kinds of destinations.
- **Cycling** over the pedestrian network. Bikes can ride on transit.
- **Transit**: bus and loop lines, BRT, rail (coal or electric), metro, multimodal hub. The fleet is purchased, headways are set, and transfers are capacity-aware.
- **Transit reach**: fast lines extend service coverage.
- **Tourists** arrive by rail station or hub, otherwise by road.
- **Service and traffic vehicles**, purely visual.

### 1.4 Housing and needs
- **Housing.** 42 Homes, including `home` (8 Tiers), the apartment building (3 Tiers) and about forty world styles: haussmann, riad, machiya, tulou…
- **Home upgrades**: solar panels, insulation, repaint, variants.
- **Services required by Tier**: school, hospital, town hall, fire station, police station.
- **Needs pyramid**: 5 levels for 21 factors, with bottleneck detection.
- **Well-being.** It scales the Tax. Pollution, smell, congestion and unemployment lower it. Greenery, health and leisure raise it.
- **Climate**: temperature, emissions, cooling by greenery.
- **Ecology**: biodiversity, green cover.

### 1.5 Economy and production
- **Items**: 25 Materials, 23 Goods (food, construction, equipment, luxury), 18 Crops.
- **Production buildings**: Workshop (8 materials), Factory (11), Mill, Bakery (with a sales counter), Dairy, Livestock farm, Textile mill, Knitwear factory, Fishing boat.
- **Production queue**: purchasable Slots, paid Rush, Tiers.
- **Farming**
  - Farm, fields, seed packs, harvests, Packhouse.
  - Perennial orchard trees (apple, cherry, mulberry, olive), hive.
- **Storage**: Storehouse, Material depot, Grain silo and Vault.
- **Selling**
  - 5 Shops and the Supermarket.
  - The Market: its price drops with every sale, then recovers.
- **City income**: Tax collected by hand, Office income (per filled Job), hourly service budget. At 0 Urbs, services stop.
- **Solidarity**: donations at a quarter of their value, solidarity reserve.

### 1.6 Energy, water, waste
- **Energy**
  - Sources: wind, solar (ground and rooftop), hydro, small and large geothermal, coal as a top-up.
  - Neighbourhood battery and backup plant.
- **Water**: water tower.
- **Waste.** Three channels: mound (smell), incinerator (pollution), recycling (electricity). Coverage depends on collection distance. The diagnosis explains 6 causes of missing coverage.

### 1.7 Services, politics, sanctions
- **Public facilities (16)**: 4 school levels, library, town hall, hospital, fire station, police station, 4 places of worship.
- **Knowledge**: it acts on production, Offices, Tax, Well-being, waste and energy.
- **Politics**
  - Mayor and a 9-seat council split into 3 factions.
  - Approval; an election every 10 days in medium and hard.
  - Petitions and supports; demonstrations in medium and hard.
  - Political journal.
- **8 Ordinances**: tax increase, tax relief, green belt, waste sorting, transit subsidy, energy saving, office relief, cultural festival.
- **8 Objectives**: 3 active at a time. They pay Grants weighted by Approval.
- **Sanctions**, 0 to 9 factors depending on the difficulty. They only lower the Tax.

### 1.8 Leisure, tourism, sport
- **Casino** (also as a boat). 3 minigames: slot machine, blackjack, Blockmatch (a full match-3 with a solver and stars).
- **4 Venues**: restaurant (menu), hotel (rooms, reputation), arcade, supermarket. They have staff, wear, a rank, scheduled events and a settable price.
- **Attractions**: 7 museums, ferris wheel, rollercoaster, Grand Palais, Colosseum. They sell tickets and draw tourist demand.
- **8 arenas** (theatre, concert hall, Colosseum, stadiums, pirate cove). They earn only from their Gatherings: shows with 100 rated artists, matches, meetings.
- **8 sport facilities.**
- **Clubs** (beta): football, baseball, basketball. Squad, transfers, lineup, live match with decisions, championship.
- **Marina**: 5 boat families (pleasure, casino, fishing, pirate, frigate).
- **Pirate cove** with stands.

### 1.9 Interiors: the game inside the game
- **Scale.** 23 kinds of interiors, found in 26 buildings. They hold 519 fixtures, generated from 276 templates.
- **3 interior families**
  - Venue: earns Urbs.
  - Production: speed and yield.
  - Service: quality of the service.
- **Link engine**
  - Drive: motors, gears, bevels, reversers, with a parity puzzle.
  - Flow: pumps, tanks, pipes.
  - Line: conveyors, splitters, junctions.
  - Typed engine-room ports: coal, water, steam, electricity.
- **Staff**: role assignment per fixture, technician, restocker, breaker, seeded wear and breakdowns.
- **Production interiors**: Factory, Packhouse, Mill, Bakery, Dairy, Storehouse/Vault/Depot, Workshop, Recycling, Textile, Knitwear, Livestock, Farm (irrigation and harvest), engine room (coal, hydro, geothermal).
- **Service interiors**: school, library, hospital.
- **Furnishable sample dwelling**: comfort split into 6 groups, bonus from +5 to +12.
- **46 guided demonstrations**, replayed in an isolated state.

### 1.10 Other game modes
- **District plan** (Planning office). A hex placement game with a seeded deck, scores by pairs of edges and bronze, silver and gold medals. The reward is a Well-being bonus over an area.
- **Architect office** (beta). The player draws a house (walls, openings, floors, roofs), then builds it as a real Home.
- **Replan / Stash**: lift an area of the city and place it again, with the economy paused.
- **Street view**: eye-level camera that walks the pedestrian graph.
- **Annual events**: 8 events (spring, Easter, midsummer, summer, autumn, Halloween, winter, winter holidays) on the device calendar. They unlock 44 decorations.
- **60 achievements** in 11 categories.
- **Tutorials**: a 12-step main tutorial, plus arcade and supermarket tutorials.

### 1.11 Social and online (Supabase, optional, polling)
- **Relationships**: friends, direct messages, groups with messages and member reports.
- **Trades** with escrow and an exactly-once ledger. Donations and solidarity medals.
- **Hall of fame**: top 10, read-only visit of a city.
- **Challenges**: daily challenges at 7 am, event challenges, medals.
- **Shipments** between one's own cities (server escrow).
- **Bug reports**: screenshot, attachments, reply thread, Sentry.

### 1.12 Platform, UI, tooling
- **Saves**
  - Versioned local save (migrations v2 to v21), autosave, single active tab, recovery screen.
  - File export and import.
  - Several cities.
  - Cloud save with sign-in by emailed code, 10 versions, conflict handling.
- **App**: offline PWA that updates itself, install prompt. Sentry and FPS monitoring. Feature flags: clubs, architect, advisor.
- **HUD**
  - 3 layouts (A, B, C), configurable floating menu.
  - City management page with 7 tabs.
  - Analytics view with 18 layers, probe, diagnoses.
- **Settings** in 4 tabs: difficulty, traffic and pedestrian density, shadows, fine rotation, calibration…
- **Languages**: French and English.
- **Player help**
  - Codex: 21 rule pages, entries, favourites.
  - Pre-rendered Guide (MDX, search).
  - Local AI Advisor with WebLLM (beta).
  - "What's new" dialog, credits.
- **Tools**: back office (accounts, bans, reports), assets editor, GLB viewer, casino simulator, Storybook, Playwright (visual, guide, gameplay), Blender skills.

### 1.13 Verified absences and partial features
- **Missing from the game.** Searches in the code find nothing for:
  - audio and music;
  - photo mode;
  - minimap;
  - seasons and weather;
  - disasters;
  - simulated fires and crime;
  - tram;
  - debt or loans;
  - push notifications;
  - gamepad;
  - colour-blind mode, text size, dark HUD;
  - languages other than French and English.
- **Effects with no impact**
  - `citizenLossSeverity` is 0 in all 4 difficulties: no emigration.
  - The food, shops, biodiversity and climate (except in hard) factors have `effects: ['none']`.
- **Missing interiors**: theatre, concert hall, shops, town hall, police, fire station. There is no tutorial for the hotel and the restaurant either.
- **Already in progress, so left out of the ideas**
  - Branch `feat/daily-puzzle`: daily chain-reaction puzzle.
  - Branch `feat/multi-device`: one active device per city, takeover.
  - `release-polish` 01 to 11: model rework, design tokens, lighting and fog.
  - Guide pages 14 to 26.
  - Architect, tickets 05 to 07.
  - pedestrian-ways 04.
  - Libraries (knowledge 09).
- **Inconsistencies**
  - Recycling is declared `production` in `interiors.json`, while ADR 0076 makes it a service interior.
  - Several specs have an outdated status: casinos, district-plan, advisor.

---

## Part 2: ideas for what comes next

Effort is given in brackets: **[S]** a few days, **[M]** one to two weeks, **[L]** more.

### 2.1 Gameplay: deepen the simulation
1. **City incidents (fire, crime, medical emergency) [M].**
   - A seeded draw at hour boundaries, like interior wear. Its probability drops with fire, police or health coverage.
   - The service vehicles, decorative today, actually drive to the scene.
   - An unhandled incident damages the building, which then needs the existing Repair action.
   - Benefit: safety and health stop being mere coverage radii.
2. **Emigration and immigration [S].**
   - Turn on `citizenLossSeverity` in medium and hard: a Home under a Well-being threshold loses Citizens.
   - Give the food, shops and biodiversity factors an effect, for example on Tier growth.
   - Benefit: the needs pyramid finally becomes a real lever.
3. **Seasons and weather [M/L].**
   - They build on the annual events calendar.
   - Rain raises hydro flow and waters the fields. Heatwaves weigh on the climate. Winter raises energy demand.
   - Crops have seasons. Snow and leaves are visual palettes, with no new 3D model.
4. **City finances [S/M].**
   - A fixed-rate municipal loan replaces the abrupt stop of services at 0 Urbs.
   - Bonds can finance a large project.
   - A credit rating agency is tied to Approval.
5. **Great projects [M].**
   - Multi-phase monuments, such as a tower, an airport or a world's fair. Each phase asks for a delivery of Goods.
   - They reuse the set-aside stock of Challenges, but offline.
   - Benefit: a long-term goal for developed cities.
6. **NPC export contracts [S].**
   - A trade port offers orders with a deadline: "40 sweaters before 6 pm".
   - Benefit: Challenges that are always available, even without an account.
7. **Named districts and local ordinances [M].**
   - Paint districts, then apply an ordinance to them: pedestrian street, industrial zone, historic quarter that freezes the Tier.
   - Benefit: gives meaning to land value, which already exists as a layer.
8. **Tram and cable car [M].**
   - Two new transit network modes, next to `brt`, `rail` and `metro`.
   - The tram runs on the road and shares its congestion. The cable car crosses water and terrain.
9. **Citizen stories [S/M].**
   - Named, recurring Citizens send requests that form small quests.
   - They build on petitions and on the existing diagnoses.
   - The Advisor can write their text when it is enabled.
10. **Missing interiors [M each].**
    - Theatre or concert hall: a stage, dressing rooms and a control booth, which raise the fame of shows.
    - Town hall: counters, which give Approval.
    - Fire station: to tie in with idea 1.
    - Hotel and restaurant tutorials.

### 2.2 Minigames
The principle stays the same as for the casino and the district plan: seeded draws that reloading cannot reroll, a solver that guarantees the goal is reachable, a capped reward and a local bonus.

1. **Street view hunt [S/M].**
   - Find X items hidden in one's own city, for example eggs at Easter, pumpkins at Halloween or gifts during the holidays.
   - Street view, the annual events and the pedestrian graph already exist.
   - Reward: exclusive decorations.
2. **Junction tuning [M].**
   - A traffic-light puzzle on the city's worst bottleneck, the one the existing button points to.
   - A good setting lowers congestion at that node.
3. **Marina regatta [M].**
   - A boat race on the water the player laid, with wind, buoys and a seeded daily ghost.
   - Reward: tourist fame.
4. **Active fishing [S].** A timing game on the Fishing boat. The quality of the catch multiplies the yield, up to a cap.
5. **Kitchen rush [M].**
   - Plate the restaurant's dishes to match orders, against the clock.
   - Good service raises the Venue's reputation.
6. **Election campaign [M].**
   - A card game of speeches, one per faction, played before each election in medium and hard.
   - It changes how Approval converges.
7. **New casino games [S each].**
   - Roulette, keno, video poker.
   - They can serve as a 4th Tier or as a weekly rotation.
8. **Codex quiz [S].**
   - Questions drawn from the Codex entries.
   - Reward: a small Knowledge bonus in libraries.
9. **Architect challenge [M].**
   - Reproduce a given silhouette in the studio, with a budget of parts.
   - It could be a variant of the daily puzzle in progress.
10. **Interior optimisation [M].**
    - A "puzzle of the week": reach a given throughput in an imposed interior, with as few fixtures as possible.
    - It reuses the demonstrations engine, with a ranking among friends.

### 2.3 Social and asynchronous multiplayer
1. **Club league among friends [M].** Club championships are played against friends' real teams, by polling, with no real time.
2. **Twinned projects [M].** Two friendly cities co-fund a monument through Shipments. Each gets a bonus.
3. **Postcards and reactions [S].** When visiting a city from the Hall of fame, leave a like or a gift, for example a decoration.
4. **Group rankings [S].** A weekly Challenge score per group.
5. **Plan sharing [M].** Share architect plans and interior layouts (blueprints) with friends, or publish them.

### 2.4 Experience, platform and polish
1. **Audio [M].** This is the biggest gap. It needs ambience by day, night and zoom, UI sounds, minigame sounds and a mixer in the settings.
2. **Photo mode and timelapse [M].**
   - The core already replays Commands deterministically.
   - That gives a timelapse of the city's growth, on top of a photo mode: free camera, hidden HUD, filters.
3. **Push notifications (PWA) [S/M].** They tell the player when production is ready, the Tax is full, a challenge is about to expire or a message has arrived.
4. **Minimap and camera bookmarks [S].** The camera position is already in the URL.
5. **Accessibility [S/M].** Colour-blind palettes for the analytics layers, text size and a dark HUD, built on the existing tokens.
6. **Sandbox mode and scenarios [M].**
   - Prebuilt maps already exist: island and valley.
   - Add scripted objectives to them.
7. **More languages [S each].** Spanish, German… The i18n catalogs are ready.
8. **Beta flags to general availability.** For clubs, the architect and the Advisor, the missing demonstrations, Guide pages and Codex entries remain to be done.

### 2.5 Recommended first picks
- **City incidents (2.1-1) and emigration (2.1-2).** They turn mechanisms that are already measured into real stakes.
- **Audio (2.4-1).** It is the gap players notice most.
- **Street view hunt (2.2-1).** It is cheap and almost all of its groundwork exists.
- **Timelapse (2.4-2).** It makes use of the replayable architecture, which is unique.

## Verification
- Every fact in the inventory points to a path in the repository.
- The absences were checked by searches in `src/`.
- The ideas overlap neither the open issues in `.scratch/` nor the `feat/daily-puzzle` and `feat/multi-device` branches.
