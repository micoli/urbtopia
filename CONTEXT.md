# Urbtopia

Urbtopia is a solo, serverless isometric city builder: the player produces resources, spends them to grow a city, and manages its infrastructure. Playable in a browser on phone, tablet and desktop.

## Language

**Urbs**:
The soft currency of the game, earned by selling goods and spent on building and upgrading.
_Avoid_: Coins, cash, money

**Game object**:
Any kind of thing of the game described by data rather than code: a Building, a Fixture, a Vehicle, a Service vehicle, a Transit fleet vehicle, a Boat, a Material, a Good, a Crop or an Orchard tree. Its definition, including its values per Tier, is edited in `tools/assets-editor`; the rules that use those values stay in code.
_Avoid_: Item (a Good), asset, entity, prefab

**Retired**:
The state of a Game object that can no longer be built, bought or unlocked, but still exists and works in the cities that already have it. A Game object is retired rather than removed, because its id lives in saves.
_Avoid_: Deleted, deprecated, removed

**Model id**:
The stable name of a 3D model, chosen by hand and independent of where its file lives. Game objects refer to models by Model id only; moving or renaming the file never changes it.
_Avoid_: Model key, model path, asset id

**Model definition**:
The entry of a 3D model, identified by its Model id: its file, footprint, scale or fit, rotation offset, recolor, and source license. Edited with `tools/assets-editor`; a model without one uses computed defaults.
_Avoid_: Asset config, model metadata

**Material**:
A raw resource produced by a Workshop with a fixed production time, or harvested from a Crop.
_Avoid_: Raw good, ore, resource (too generic)

**Good**:
A manufactured item produced by a Factory from Materials, sold in Shops or to the Market, or given to an association as a Donation.
_Avoid_: Product, item

**Workshop**:
A building that produces Materials.
_Avoid_: Raw factory, mine

**Factory**:
A building that turns Materials into Goods.
_Avoid_: Plant, mill

**Mill**:
A Workshop that turns Wheat into Flour and Olives into Olive oil.

**Bakery**:
A Factory that turns Flour and other Materials into Food Goods, and sells those Goods itself over its Counter.

**Counter**:
The sales Slots of a Production building that sells some Goods itself. The Bakery, the Dairy and the Knitwear factory each have one, with three Slots, apart from its production Slots; a Tier of the Bakery can give its own number of Counter Slots (`counterSlots` in its Tiers: 3, 3, 4, 4, 5), and the Slots of a Bakery that is upgraded grow with it; it sells only the Goods its definition lists and is stocked from the Storehouse like a Shop.
_Avoid_: Shop (a Shop is a building of its own)

**Shop**:
A building that sells Goods to citizens for Urbs. There is one Shop per Good category, each with four Tiers; it sells only the Goods of its Good category that its Tier makes available. The General shop is the exception: it sells the Goods of every Good category available at its Tier, and costs more to build, to upgrade and to extend with Slots.
_Avoid_: Store, boutique

**Good category**:
The family a Good belongs to (Construction, Food, Equipment or Luxury). A Good belongs to exactly one Good category. Each Shop is tied to one Good category and sells only Goods of that category; the General shop is tied to all of them.
_Avoid_: Shop type, Service category (that is for Public facilities)

**General shop**:
The original Shop, kept in the cities that have it and still buildable: it sells Goods of every Good category but costs more than a specialised Shop.
_Avoid_: Universal shop, Retired shop

**Major project**:
A Building constructed on its final footprint through successive Construction phases. It enters service when the last phase is complete. The finished Building has a single fixed Tier and cannot be upgraded.

**Construction phase**:
A step in building a Major project. The player delivers the required quantities of Materials and Goods over one or more visits. Completing the phase changes the visible state of the site.

**Export cargo**:
Materials and Goods the Player selects from the City's stock at the Trade port for sale to an external buyer. One Export cargo can contain several different items.
_Avoid_: Shipment, Trade offer

**Build limit**:
The number of copies of a building the player may own at once. It rises with the Citizens count, by thresholds set for each building, and its list of thresholds gives the maximum. Applies to the Farm, Livestock farm, Packhouse, Storehouse, Material depot, Vault, Grain silo, Office building, Hydro power plant and Geothermal power plant.
_Avoid_: Quota, cap (already the Field cap)

**Escalating price**:
The cost of the next copy of a building under a Build limit: its base cost multiplied by a factor (2 by default) for each copy already built.
_Avoid_: Repeat price, surcharge

**Farm**:
A building that holds the player's seed stock and is the entry point of cultivation. It does not produce anything itself, but employs Citizens like any workplace (10 Jobs per Tier). Several can be built, up to its Build limit; their seed capacities, Field caps and base Crop capacities add up, while Fields and the seed stock stay shared by the whole city. It has a Farm interior.
_Avoid_: Workshop, plantation

**Farm interior**:
The Production interior of a Farm. It raises the Field cap of its Farm through its Sprinklers, and the yield of every Harvest through its Harvest bins. It runs two circuits that share one Motor: Drive and Flow for the Sprinklers, and a Line of Washer, Thresher and Grader for the Harvest bins. The yield is that of the best Farm interior in the city, never the sum of several; the Field cap bonus of each Farm is added to its own Field cap. The Farm still produces nothing itself; its farmhands harvest, by themselves, the species picked on their Harvest bin.
_Avoid_: Barn, irrigation system

**Sprinkler**:
A Machine of a Farm interior that receives Flow from the Pipes of a Pump. Each Sprinkler with an irrigator assigned raises the Field cap of its Farm. A Tank feeds at most three Machines, the Washer and the Sprinklers counted together.
_Avoid_: Irrigator (that is the Staff role), Pipe

**Washer**:
The Machine of a Farm interior's Line that needs Flow, between the Intake and the Thresher. A Line whose Washer receives no Flow is incomplete.
_Avoid_: Cleaner (the Mill's Machine), Pump

**Thresher**:
The Machine of a Farm interior's Line that needs Drive, between the Washer and the Grader.
_Avoid_: Mill, Millstone

**Grader**:
The Machine of a Farm interior's Line that needs Drive, between the Thresher and the Harvest bin.
_Avoid_: Sorter (the Recycling plant's Machine)

**Harvest bin**:
The Exit of a Farm interior's Line. The player picks on it a Crop species. A Line is complete when it reaches a Harvest bin with a farmhand assigned: each one adds to the yield of the Harvest, and its farmhand harvests the ready Fields of its species. The output is Crop Material, never Seed packs.
_Avoid_: Seed bin, Storage bin (the Workshop's Exit)

**Farmhand**:
A worker of a Farm interior, hired like a Technician and assigned by hand to one Harvest bin. He delivers the yield part of the bonus in proportion to the posts hired, and harvests by himself the ready Fields, anywhere in the city, of the species picked on his bin, at a rate set by the Tier. He stops while the Grain silo is full or the Urbs fall short. An unassigned farmhand is paid all the same.
_Avoid_: Herder (Livestock farm), Restocker

**Irrigator**:
A worker of a Farm interior, hired like a Technician and assigned by hand to one Sprinkler. He delivers the Field cap part of the bonus in proportion to the posts hired.
_Avoid_: Sprinkler (that is the Fixture), farmhand

**Field**:
A tile laid by the player on free owned land to make it cultivable. Crops are planted on Field tiles and harvested from them.
_Avoid_: Plot, parcel, farmland, zone

**Crop**:
A species planted on a Field tile. Each species has its own growth time and water Demand, and goes through four growth stages before being ready to harvest.
_Avoid_: Plant, vegetable

**Orchard tree**:
A perennial tree placed on owned land that produces one fruit for Harvest, then remains in place and starts another production cycle. Orchard trees need water but do not use Fields or Seed packs; they also provide cooling, biodiversity and wellbeing.

**Seed pack**:
The unit of seeds needed to plant one Field tile, bought with Urbs and kept in the Farm's seed stock. Part of each harvest is converted back into Seed packs.
_Avoid_: Seed (already the game code), grain

**Harvest**:
The player gesture that collects ready Crops by pressing a ready Field's bubble and dragging over the others in one sweep. The yield becomes a Crop Material, stored in the Grain silo; a share of it is converted back into Seed packs.
_Avoid_: Picking, gathering

**Packhouse**:
A building that packs Crop Materials, Cherries, Olive oil, Eggs, Milk and Honey into packed Goods, the only way to sell a Harvest. It employs Citizens like any workplace (5 Jobs per Tier). Several can be built, up to its Build limit; each has its own Tiers.
_Avoid_: Factory, cannery, packing plant

**Livestock farm**:
A Workshop that turns the care of animals into Animal Materials (Eggs, Milk, Wool, Silk). Each animal species is a recipe worked in a Slot; each cycle consumes one Feed: Corn for poultry (hens, ducks), Wheat for ruminants (cows, goats, sheep, alpacas), Mulberry leaves for Silkworms, all taken from the Grain silo. Without Feed in stock the Slot waits. Species unlock by Citizens count, not by Tier. It is not a Farm, which holds the seed stock and produces nothing.
_Avoid_: Farm (already the cultivation entry point), ranch, barn

**Pen**:
A fenced enclosure of the Livestock farm, one more per Tier up to five. A Pen holds the animal of one production of the queue, whether running, waiting for its Slot or waiting to be collected, in the order of the queue; with an empty queue it stays empty.
_Avoid_: Paddock, stall

**Animal Material**:
A Material that comes from living animals or insects, never from killing them. No Good, Material or building of the game is made of meat, hide or any other part of a slaughtered animal.
_Avoid_: Meat, leather, animal product (too generic)

**Hive**:
A perennial placed on owned land that produces Honey for Harvest, then remains in place and starts another production cycle. Like an Orchard tree, it is a free-standing object, independent of the Livestock farm; unlike it, it needs no water and no road, and brings biodiversity and Well-being but no cooling.
_Avoid_: Beehive, apiary

**Dairy**:
A Factory that turns Milk into Cream and Cheese, and sells those Goods itself over its Counter.

**Textile mill**:
A Workshop of the Mill kind that turns Wool, Alpaca wool and Silk into Textile, Alpaca textile and Silk fabric. It has no Counter, since Textile is a Material.

**Knitwear factory**:
A Factory that turns Textile into clothing Goods (Sweater, Gloves, Hat, Alpaca sweater, Scarf), and sells those Goods itself over its Counter.

**Textile**:
The Material a Textile mill makes from Wool. Alpaca wool makes Alpaca textile and Silk makes Silk fabric: a recipe has a single input, so each wool has its own fabric. A Knitwear factory turns them into clothing Goods (Sweater, Gloves and Hat from Textile, Alpaca sweater from Alpaca textile, Scarf from Silk fabric).

**Mulberry tree**:
An Orchard tree whose harvest is Mulberry leaves. The leaves are kept in the Grain silo and serve only as Feed for Silkworms: the Packhouse does not pack them and the Market does not buy them.

**Production building**:
A Workshop, Factory, Mill, Bakery, Dairy, Knitwear factory, Livestock farm or Packhouse: a building that works a queue of items in Slots, faster, wider and richer with each Tier. Selling one is refused when the city's storage could no longer hold what it stores.
_Avoid_: Producer, plant

**Industry building**:
A Production building that employs people and draws on the city's economic activity: every Production building except the Packhouse. A Factory or a Bakery weighs twice a Workshop or a Mill per Tier.
_Avoid_: Industrial building, craft building

**Office building**:
A workplace with Tiers that offers many Jobs and produces only Urbs, in proportion to the Jobs its Citizens fill. The Urbs build up in the building up to a cap set by its Tier and are collected by hand. It uses no Materials or Goods, has no Slots, and is neither a Production building nor an Industry building. Several can be built, up to its Build limit.
_Avoid_: Tertiary building, company, Venue

**Storehouse**:
The general storage that holds Materials and Goods, with a limited capacity. Several can be built, up to its Build limit; each has its own Tiers that raise its capacity, and capacities add up.
_Avoid_: Warehouse, inventory

**Material depot**:
A specialized storage that adds capacity to the Materials compartment only. Several can be built, up to its Build limit; each has its own Tiers.
_Avoid_: Silo (it holds grain: see Grain silo), bin

**Grain silo**:
A specialized storage that holds Crop Materials only, in a compartment of its own that the Storehouse and the Material depot do not share. The Farm provides a small base capacity so the first Harvest is never blocked. Several can be built, up to its Build limit; each has its own Tiers.
_Avoid_: Barn, granary

**Vault**:
A specialized storage that adds capacity to the Goods compartment only. Several can be built, up to its Build limit; each has its own Tiers.
_Avoid_: Cellar

**Home**:
A residential building with eight Tiers (1 to 8) that houses citizens and upgrades by consuming Goods.
_Avoid_: House, residence, dwelling

**Tier**:
The level of an upgradable building (Home, Workshop, Factory, Shop, Storehouse, Power plant, Water tower, Tree, Tall tree, Park). A higher Tier improves the building: a Home houses more Citizens and has a higher Demand; a Workshop or Factory produces faster, gains Slots, yields more per cycle and can produce exclusive Materials or Goods; a Tree or Park reaches farther and gives more cooling, biodiversity and Well-being, without changing its footprint.
_Avoid_: Level, grade

**Capacity**:
The amount of power or water a Power plant or Water tower supplies to the whole city.
_Avoid_: Output, supply

**Demand**:
The amount of power and water the city requires: Homes need power and water according to their Tier, and economic buildings also need power. Electricity Demand can exceed available production, reducing service; water Demand cannot exceed water Capacity.
_Avoid_: Consumption, load

**Citizen**:
A resident of a Home. The number of Citizens depends on the Home's tier and drives Tax and utility demand.
_Avoid_: Inhabitant, resident, sim

**Well-being**:
The satisfaction of a Home's Citizens, raised by nearby Green spaces, Public facility coverage and an active Solidarity reserve, lowered by coal pollution, missing services, Congestion on its Commute and Unemployed Citizens. It modulates the Home's Tax.
_Avoid_: Happiness, bonheur, mood, attractiveness

**Mayor**:
The role of the player in the city. The Mayor makes the decisions that the Council votes on.
_Avoid_: Governor, boss

**Council**:
The simulated body of the city that votes on the Mayor's key decisions, such as a new tax, a major construction or a regulation. It does not vote on every building. It is inactive under Cozy Difficulty. It is shown as a circle of seats, with no left and no right, no hemicycle and no ordering of the Factions, so that nothing recalls traditional politics.
_Avoid_: Parliament, senate, assembly, hemicycle

**Approval**:
The standing of the Mayor among the whole city's Citizens. It derives from the Well-being of the Homes and also reacts to the Mayor's decisions. A low Approval only toughens the game gently (smaller Grants, a less cooperative Council); it never touches Tax or Sanctions: it never takes Citizens away and never ends the game. Distinct from Well-being, which is measured per Home.
_Avoid_: Popularity, mood, rating

**Politics window**:
The management view of the city's politics, opened from the selection panel of the Town hall. Its first section is a summary of the current politics (Approval, remaining days of the Term, the Council forecast, active Objectives, open Petitions); the others hold the Council, the Ordinances, the Objectives and the Petitions. It is the only way to act on the politics.
_Avoid_: Politics page, dashboard

**Term**:
The fixed duration, in game days, of a Mayor's mandate. It ends with an Election.
_Avoid_: Mandate, season

**Election**:
The vote at the end of a Term whose outcome is drawn from the game's Seed, so reloading never dodges it. The Approval decides how favourable the next Council is: a Mayor liked by the city faces a balanced Council, a disliked one sees seats move between Factions, and the Council votes with a mandate drawn from the Approval for the whole Term. Easy has no Election. Losing never takes the city from the player.
_Avoid_: Ballot, poll (already used by social features)

**Faction**:
An abstract bloc of the Council with a fixed number of seats, moved by the Election, such as Economy, Environment or Services. It votes on an Ordinance according to its effect on the Faction's concern. It is never a named party or a real person, and it is never placed on a left-right axis.
_Avoid_: Party, group (already Groups)

**Ordinance**:
A city-wide policy the Mayor proposes and the Council votes on, with a cost and an effect, such as the Tax level, a Waste sorting obligation or a Green space quota. A Game object defined by data and unlocked by Citizens thresholds.
_Avoid_: Law, decree, policy

**Objective**:
A target set by the State on existing city measures, such as a Need level satisfaction, a Service coverage or a number of Citizens. A few are active at a time, taken from a catalogue defined by data. Judged on the game clock and replayed by Catch-up.
_Avoid_: Goal (already used by Challenge), quest

**Grant**:
The Urbs paid by the State when an Objective has been held for a period, claimed by hand like Tax. Its amount is modulated by the Approval.
_Avoid_: Subsidy, reward (already used by Challenge)

**Petition**:
A localised message from Citizens naming the cause and the district of a lack of satisfaction, drawn from the existing Need factors. Handling it, by fixing its cause, raises the Approval from Medium Difficulty; on Easy it only informs. Ignored for long enough, it escalates to a Demonstration from Medium.
_Avoid_: Complaint, ticket

**Support**:
The mirror of a Petition: a localised message of Citizens welcoming a good result, drawn from the same factors.
_Avoid_: Applause, like

**Demonstration**:
The escalation of an ignored Petition. It only lowers the Approval and has no other effect.
_Avoid_: Riot, strike

**Need level**:
One of the five stages of the Needs pyramid, from the base up: Vital, Safety, Belonging, Esteem, Fulfilment. Each has a satisfaction from 0 to 100, computed from game data that already exists, weighted by Citizens. The Vital and Safety Need levels also drive the Sanction of a Home; the higher levels only modulate Well-being, apart from Knowledge, sanctioned under Hard.
_Avoid_: Maslow level, layer, tier (already Tier)

**Difficulty**:
The setting of a city that decides which Need factors cause a Sanction: Cozy (none, the default, and the one of every city saved before Difficulty existed), Easy (Safety and Health services), Medium (Easy plus Pollution and Congestion), Hard (Medium plus Climate and Knowledge). It can be changed at any time.
_Avoid_: Level (already Tier and Need level), mode

**Sanction**:
The reduction of a Home's Tax caused by its weakest unsatisfied Need factor among those its city's Difficulty makes sanctionable. It grows continuously with the lack of satisfaction, down to a floor of half the Tax, and never takes Citizens away. Computed per Home. Under Hard, Climate sanctions only the Homes without a Green space in reach, and Knowledge sanctions only the Homes whose Knowledge is below 50, in proportion to the shortfall; during an Adaptation period the Knowledge Sanction does not apply. The higher Need levels never cause a Sanction, apart from Knowledge under Hard: they only add or withdraw a Well-being bonus. Under Cozy there is no Sanction and no warning of one, but a power shortage still lowers the Tax of the Homes it leaves unpowered.
_Avoid_: Penalty (already used for Well-being malus), fine, malus

**Needs pyramid**:
The city management view that shows the five Need levels stacked, each with its satisfaction and the factors that feed it, and a table that explains every factor. A lower Need level that is unsatisfied marks the levels above it as fragile.
_Avoid_: Maslow pyramid, happiness chart

**Worship place**:
A Public facility of the Worship Service category (church, synagogue, mosque, Buddhist temple). Optional like Culture: its absence never lowers Well-being or blocks a Tier upgrade, and several Worship places count once, at half the Well-being of another Service category. It feeds the Worship factor of the Fulfilment Need level.
_Avoid_: Religious building, temple (one of the four)

**Knowledge**:
A measure from 0 to 100 of what the Citizens of a Home know, built from its Schooling and from the Libraries that cover it, with diminishing returns. The city's Knowledge is the mean of the Homes' Knowledge weighted by Citizens. It rewards on every Difficulty, and under Hard a Home whose Knowledge is below 50 is sanctioned, the 4 degrees of Schooling being enough to reach it without a Library. The Knowledge factor adds no Well-being malus when low. Modelled per Home in aggregate, never per individual Citizen.
_Avoid_: Intelligence, IQ, literacy, culture (already a Service category), skill

**Schooling**:
The share of Knowledge that comes from the Schools covering a Home: each distinct degree (School, Middle school, High school, University) adds its part, and several facilities of the same degree count once.
_Avoid_: Education level, diploma

**Library**:
A Public facility of the Education Service category with five Tiers. Never required by itself: its absence never lowers Well-being or blocks a Tier upgrade, and it does not replace the School required for a Home to reach Tier 3. Under Hard, the Knowledge it gives helps a Home escape the Sanction of Knowledge. Its Tier raises its Citizen capacity, its reach and its share of Knowledge, and its footprint grows with its Tier.
_Avoid_: Media library, bookshop, archive

**Public facility**:
A building that serves Citizens with a public service in a Service category, at no operating cost except the Waste facilities (Mound, Incinerator, Recycling plant), which charge for the Waste they process, and the wages of the Staff the player hires in its Service interior. Its Tier raises its Citizen capacity; the Town hall has no Tier.
_Avoid_: Civic building, public service, amenity

**Service category**:
The family of service a Public facility provides: Education, Administration, Culture, Health, Safety or Waste.
_Avoid_: Department, sector

**Service coverage**:
The state of a Home being served by a Public facility of a Service category: within the facility's reach (a square of twice its radius with corners rounded by 3 tiles) and inside its Citizen capacity, nearest Homes first. The Home that crosses the capacity is still served, so a single large Home can always be covered. Some facilities cover the whole city. Missing coverage lowers Well-being and can block Home Tier upgrades.
_Avoid_: Service range, zone

**Transit reach**:
The extension of a Public facility's Service coverage through fast public transport. A Home beyond the facility's reach is still covered when a BRT station, Railway station or Transit hub near the facility is linked, within a maximum travel time, by a Transit itinerary to one near the Home. It applies to every Service category except Waste, uses the same Citizen capacity as direct reach, and Homes in direct reach are served first. Ordinary Bus stops never extend reach.
_Avoid_: Isochrone, bus coverage

**Waste**:
What the Citizens of a Home throw away each day, in proportion to their number. It only matters once the city has about 1000 Citizens; collection is modelled per Home in aggregate, never as rubbish lying in the streets. A Home whose Waste is not processed lacks Waste Service coverage.
_Avoid_: Garbage, trash, rubbish

**Waste coverage**:
The Service coverage of the Waste category. Unlike other categories it has no reach square: a Home is covered when a Waste facility has capacity left and is joined to it by a route, along the Road network (where a BRT corridor joins the Roads it touches or crosses) no longer than the facility's Collection distance. A Home reached only by Pedestrian ways is joined when its Pedestrian path network touches a Road linked to the facility within the Carrying distance. When it is not covered, the Home says which cause applies: capacity full, beyond the Collection distance, beyond the Carrying distance or no road link.
_Avoid_: Collection range, Waste reach

**Carrying distance**:
The longest walk, along the Pedestrian path network, between a Home and the nearest Road a Waste facility is linked to. Shorter than a Walking trip to a service. Beyond it the Home is not covered, and within it a Home served this way costs more to collect.
_Avoid_: Walking distance (that is for Walking trips)

**Collection distance**:
The longest route, counted in tiles of Road, BRT corridor and Pedestrian way, between a Waste facility and a Home it covers. Each Waste facility has its own, fixed per facility and not per Tier. The usage cost per unit rises with the route, from the tariff next to the facility to twice the tariff at the Collection distance. Nearest Homes by route are served first.
_Avoid_: Reach, radius, range (those are for Public facilities and the Odor radius)

**Waste processing**:
The daily handling of Waste by a Waste facility, within its capacity and against a cost in Urbs per unit processed. A facility whose cost cannot be paid stops processing, and its Homes lose their Waste coverage. Facilities are used from the cleanest to the dirtiest: Recycling plant, Incinerator, then Mound.
_Avoid_: Disposal, collection

**Mound**:
A 1×1 Waste facility with three Tiers, the building block of a landfill. One Mound has a small capacity, so absorbing the Waste of a large population takes many Mounds side by side. It emits no Climate emissions, but its odor lowers the Well-being of Homes in its Odor radius.
_Avoid_: Landfill (a landfill is only the player's cluster of Mounds, not an object), dump, heap

**Odor radius**:
The distance around a Mound within which the Well-being of Homes is lowered. Never added up: a Home bears the worst of the Mounds around it.
_Avoid_: Smell zone, malus zone

**Incinerator**:
A Waste facility with a large capacity in a small footprint. It burns Waste, which lowers the Well-being of nearby Homes and adds Climate emissions in proportion to the Waste burnt.
_Avoid_: Furnace, burner

**Recycling plant**:
A clean Waste facility that consumes power. It has no Well-being malus, no Odor radius and no Climate emissions, and costs the most per unit of Waste. Its Collection distance is the largest of the Waste facilities, larger than the Incinerator's, itself larger than the Mound's.
_Avoid_: Sorting centre

**Leisure building**:
A building that entertains Citizens and raises the Well-being of nearby Homes. Unlike a Public facility it belongs to no Service category: its absence never lowers Well-being or blocks a Tier upgrade. It is not free to use.
_Avoid_: Amusement, entertainment venue, Public facility

**Casino**:
A Leisure building with Tiers where the player plays Minigames with Urbs. Several can be built. It consumes much more power than other buildings and is shut down when not powered.
_Avoid_: Gambling hall, arcade

**Minigame**:
A game played in a Casino: the slot machine, blackjack or blockmatch. Each Minigame requires a minimum Casino Tier and a Casino offers all the Minigames of its Tier and below. A Minigame in progress is never saved.
_Avoid_: Game (already the whole city builder), Attraction

**Round**:
One play of a Minigame, from the moment its Stake is debited to its payout. The slot machine settles at once; blackjack and blockmatch last until the player finishes, and a Round left unfinished loses its Stake.
_Avoid_: Hand, spin, game

**Stake**:
The Urbs the player puts on a Minigame round, from fixed steps capped by the Casino's Tier and never above the Urbs balance. It is debited when the round starts and lost if the round is left unfinished.
_Avoid_: Bet, wager, buy-in

**Venue**:
A building the player fits out and runs from the inside: Arcade, Supermarket, Hotel or Restaurant. Unlike a Casino, the player never plays in it: simulated visitors do, and the player manages Fixtures, Staff and prices to earn Urbs. Its Tier sets the size of its interior and its number of Staff posts.
_Avoid_: Establishment, business, Casino

**Management view**:
The page that opens from a Venue's side panel and shows its interior, where the player builds Fixtures and hires Staff.
_Avoid_: Interior, editor, back office

**Fixture**:
An item the player places inside a Venue's interior or a Factory interior: a counter, a table, a chair, a game machine, a billiard table, an air hockey table; on a Factory interior, a Motor, Gear, Shaft, Pump, Pipe or Machine; on a Packhouse interior, a Motor, Gear, Shaft, Packer, Conveyor, Strapper, Scanner or Exit (a Restocker is Staff, not a Fixture). Its position relative to the other Fixtures affects the Venue's performance.
_Avoid_: Furniture, equipment, decoration

**Staff**:
The workers of a Venue, held as roles, not as individuals: manager, employee, technician and security in an Arcade; manager, cashier, stocker and security in a Supermarket; manager, receptionist, housekeeper and technician in a Hotel; cook, kitchen assistant, maître d', waiter and bartender in a Restaurant. In a Production interior or a Service interior: miller (Mill); baker, seller (Bakery); cheesemaker, cream maker (Dairy); stocker (Storehouse); teacher (School); librarian (Library); nurse, doctor, surgeon (Hospital), each carrying its own part of the interior's effect in proportion to its own Fill rate, with a Technician where Fixtures wear. Each role fills a post of the Venue's Tier (the manager from Tier 2, the technician from Tier 3), is staffed by Citizens like a Job, costs a one-off hiring fee of five days of wages, then a daily wage in Urbs. Hired Staff are the Venue's Jobs; those Citizens do not come for are Unfilled Jobs.
_Avoid_: Employee (one of the roles), worker, personnel

**Condition**:
The wear state of a Fixture, lowered by use. A Fixture whose Condition is too low breaks down and stops earning. It is never discarded for wear: it is repaired.
_Avoid_: Durability, health, usury

**Repair**:
The act of restoring a Fixture's Condition, paid in Urbs, by the player or by a Technician. A Repair always costs less than buying the Fixture again.
_Avoid_: Maintenance, replacement, fix

**Shelf**:
A Supermarket Fixture that holds units of one Good taken from the Storehouse, for a handling fee. It sells them to Shoppers at the value of the Good plus a markup; an empty Shelf earns nothing.
_Avoid_: Stand, rack, Shop stack

**Restaurant**:
A Venue split into a kitchen and a dining room by Wall Fixtures. Its Diners are seated at Tables with Chairs or at the Bar, welcomed by the maître d', served by waiters and cooked for by the kitchen; the Checkout takes their payment and the Waiting armchair holds those who wait. It serves only dishes made from edible Goods and Materials taken from the Storehouse.
_Avoid_: Café, diner (a Diner is a customer), canteen

**Menu**:
The ingredients a Restaurant serves, chosen by the player from the edible Goods and Materials, up to a number set by the Venue's Tier. Each Diner served uses up one unit of an ingredient of the Menu, taken from the Storehouse.
_Avoid_: Carte, recipe (the game has no dishes)

**Room**:
A Hotel bed with a bathroom piece within reach. A bed without one counts for nothing. The comfort Fixtures near it set its Standing.
_Avoid_: Suite, unit

**Standing**:
The class of a Room, from 1 to 3, set by the comfort of the Fixtures around its bed. It sets the rate of the Room.
_Avoid_: Stars, grade, Tier

**Rank**:
The standing of a Venue, from 1 to 3, earned by the net Urbs it has made since it opened. It never costs Urbs and is kept through upgrades. The strongest Fixtures need a Rank as well as a Tier, and events open at Rank 2.
_Avoid_: Level, Tier, Standing, Reputation

**Reputation**:
The note, from 0 to 100, of a Hotel. It rises with the Standing and the cleanliness of its Rooms and falls with breakdowns, a shortage of housekeepers, or closure; it draws more or fewer guests from outside the city.
_Avoid_: Rating, score, fame

**Takings**:
The Urbs a Venue has earned and not yet collected, net of Staff wages and Fixture upkeep. Capped by the Venue's Tier like Tax, and collected by hand. A Venue whose wages cannot be paid closes.
_Avoid_: Revenue, income, till

**Visitor**:
A simulated customer of a Venue, modelled in aggregate. Arcade, Supermarket and Restaurant draw them from the surrounding Citizens; a Hotel draws them from outside the city, by the city's attractiveness and its Reputation. In a Supermarket they are called Shoppers, in a Hotel guests, in a Restaurant Diners. Only a visual silhouette is shown, never saved.
_Avoid_: Customer, guest, Citizen

**Attendee**:
A visual figure shown in the Service interior of a Library (a Reader) or of a Hospital (a Patient), standing for the Citizens the facility serves. Its number follows the share of the facility's Citizen capacity that its Service coverage fills, and is zero when it serves no Home. It has no effect on Knowledge, Well-being or Takings, and is never saved. Unlike a Visitor it belongs to no Venue and earns nothing.
_Avoid_: Visitor (a customer of a Venue), Citizen, Tourist, patient or reader as a role of Staff

**Factory interior**:
The Production interior of a Factory, opened from its side panel in the same Management view as a Venue: a 3D room whose grid grows with the Factory's Tier, where the player places Fixtures. It is not a Venue: it earns no Takings and has no Visitors, Rank or events. A Factory with an empty floor produces as it always did; the floor only adds a bonus to speed and yield, capped by the Factory's Tier.
_Avoid_: Factory floor, Venue (earns Urbs from Visitors), workshop floor, plant

**Packhouse interior**:
The Production interior of a Packhouse, opened from its side panel in the same Management view as a Venue and built on the same engine as the Factory interior: a 3D room whose grid grows with the Packhouse's Tier, where the player places Fixtures. It is not a Venue: it earns no Takings and has no Visitors, Rank or events. A Packhouse with an empty floor packs as it always did; the floor only adds a bonus to speed and yield, capped by the Packhouse's Tier, and only for the packed Goods whose Line is Linked. Its Machines wear like those of a Factory interior, and a Technician repairs them. A Restocker hired for it keeps the production of a Line's Good going on its own.
_Avoid_: Packhouse floor, Venue, Factory interior, packing line

**Production interior**:
The interior of a Production building or a Storehouse, opened from its side panel in the same Management view as a Venue, where the player places Fixtures to raise what the building produces or holds. It is not a Venue: it earns no Takings and has no Visitors, Rank or events. The Factory interior and the Packhouse interior are Production interiors.
_Avoid_: Venue, floor, workshop

**Service interior**:
The interior of a Public facility (a School, a Library, a Hospital), opened from its side panel in the same Management view as a Venue, where the player places Fixtures and hires Staff to raise the quality of the service (the Knowledge a School or a Library gives, the Well-being a Hospital gives), never its reach or capacity. It is not a Venue: it earns no Takings and has no Visitors, Rank or events. A Library and a Hospital show Attendees in it, a picture only.
_Avoid_: Venue, floor, Home interior (only a Comfort)

**Interior family**:
The class of rules an interior follows: Production, Service, Administrative or Home. A Venue is not one: it has its own Fixtures and its own rules. A building has exactly one Interior family, set in its Interior profile, never deduced from its type in code.
_Avoid_: Interior kind (that is the kind of Fixtures a building takes), category

**Interior profile**:
What a type of building with an interior declares, by Tier: its Interior family, the size of its grid, the sections of its build menu, the roles of its Staff, its caps and the model that computes its bonus. The Factory and the Packhouse are declared like every other type. One lookup answers every question about the kind of interior a building has.
_Avoid_: Interior config, interior definition, layout (the placed Fixtures)

**Line**:
The network of a Packhouse interior that carries Packets from a Packer to an Exit, through Conveyors and Strappers, in one direction. A Line is Linked when it is unbroken from the Packer to an Exit; a break, or a worn Fixture that has broken down, unlinks everything downstream of it. Packets shown on it are a picture of the Line, never counted.
_Avoid_: Belt, pipeline, Flow (the liquid network of a Factory interior)

**Packer**:
The Machine at the start of a Line, standing against the back wall of a Packhouse interior, on the tile along it and facing the room, that needs Drive, which enters on its right side or, in its left-handed version, on its left side, and puts Packets on the Line.
_Avoid_: Packing machine, entry

**Conveyor**:
A Fixture of a Line, at a worker's height, that carries Packets one way: straight, in an elbow (a left or a right turn for the Packets), in a T that merges two entries into one exit (from both sides, or from straight behind and one side), or in a T that splits one entry into two exits (to both sides, or straight on and to one side), where Packets take the two ways in turn, or in a cross that splits one entry into three exits (straight on and to both sides), where Packets take the three ways in turn. It needs no Drive.
_Avoid_: Belt, tape, treadmill

**Strapper**:
A Machine that a Line passes through, taking Packets in on one side and giving them out on the opposite side; it needs Drive, which enters on its right side or, in its left-handed version, on its left side. Several in a row add a small bonus of variety.
_Avoid_: Binder, wrapper

**Exit**:
The end of a Line: a Conveyor standing against any edge of a Packhouse interior, on the tile along it with its back to the edge, turned by itself to face away from the room, that delivers the Packets through a hatch. Each Exit serves one size of packed Goods (Crate, Box or Pallet), told apart by its colour; a Slot's bonus counts only if an Exit of its size is Linked, and a Packhouse interior has as many Exits of each size as its Tier allows. A truck waits outside each Exit that is Linked. An Exit carries a Restock and, once the player assigns one, a Restocker.
_Avoid_: Output, outlet, door

**Restocker**:
A worker of a Packhouse interior, hired from it like a Technician (a one-off fee of five days of wages, then a daily wage in Urbs, a number of posts set by the Packhouse's Tier) and assigned by hand to one Exit. While its Line is Linked and its Exit has a Restock, it keeps one production of that Good in the Packhouse's queue and sends each finished one to the Storehouse. It always works, whatever the Commute does, unless the wage cannot be paid, and is not one of the Packhouse's Jobs. An unassigned Restocker is paid all the same.
_Avoid_: Stocker (a Supermarket role), Technician, auto-production

**Recycling interior**:
The Service interior of a Recycling plant, opened from its side panel in the same Management view as a Venue and built on the engine of the Packhouse interior: a 3D room whose grid grows with the plant's Tier, where the player places Fixtures. It is not a Venue. Unlike the other Service interiors it raises the plant's Collection distance and its Waste capacity, and its Fixtures wear. An empty interior leaves the plant exactly as it was; the gains count only for Recycling lines, and are capped by the plant's Tier. Its only Staff is a Technician, paid by the city like the Staff of any Service interior.
_Avoid_: Sorting floor, Packhouse interior

**Recycling line**:
A Line of a Recycling interior that carries Waste, in one direction, from an Intake through a Sorter and a Recycler to a Collection exit, by Conveyors. It is complete only when unbroken in that order and every Machine on it is powered by Drive and not broken down; only a complete Recycling line counts. Waste shown on it is a picture, never counted.
_Avoid_: Packing line, Belt

**Intake**:
The Machine at the start of a Recycling line, standing against the back wall of a Recycling interior, on the tile along it and facing the room, that needs Drive and puts Waste on the line. It comes in a right-handed version (Drive enters on its right side) and a left-handed one.
_Avoid_: Entry, Packer

**Sorter**:
A Machine that a Recycling line passes through, taking Waste in on one side and giving it out on the opposite side; it needs Drive, entering on its right side or, in its left-handed version, on its left side. A Recycling line needs one before its Recycler.
_Avoid_: Sorting machine

**Recycler**:
One of three Machines of a Recycling line that follows a Sorter: the Shredder, the Smelting furnace or the Glass crusher, each with a right-handed and a left-handed version like the Sorter. Waste is not typed, so the three differ only by what they add up to: each Recycler on a complete Recycling line extends the plant's Collection distance by 1.5 tiles, and the plant gains a Waste capacity bonus when all three kinds are on complete lines.
_Avoid_: Processor

**Collection exit**:
The end of a Recycling line: an Exit of a Recycling interior, standing against any edge on the tile along it, that delivers the Waste to a truck waiting outside. There is one kind, with no size. Each Collection exit on a complete Recycling line adds 50 Waste units to the plant's daily capacity, in addition to its Tier's.
_Avoid_: Output, Crate exit

**Restock**:
The packed Good that the player chooses on an Exit, of the size of that Exit, for its Restocker to keep producing. It only drives the Restocker; the Slots stay free for manual productions.
_Avoid_: Recipe (the Oven's choice in a Bakery), repeat

**Recipe**:
The Good, among those a Bakery produces and the city has unlocked, that the player chooses on an Oven of its interior for the baker assigned to that Oven. The baker's speed then applies to the productions of that Good only.
_Avoid_: Restock (that is the Good of a Packhouse Exit)

**Sold Good**:
The Good, among those its Counter sells, the city has unlocked and the Ovens upstream of the Display counter bake (their Recipes), that the player chooses on a Display counter of a Bakery interior for the seller assigned to it. The seller's sales rate then applies to the sales of that Good only.
_Avoid_: Restock, menu

**Assignment**:
The link the player makes by hand between one hired Staff of a Bakery interior and one Fixture: a baker to an Oven (with its Recipe), a seller to a Display counter (with its Sold Good). Once the Fixture is reached by the Line, the Staff works on its own (each Oven bakes on a line of its own, slowed by the other lines at work): the baker keeps one production of the Recipe going and stores it, the seller keeps the Sold Good stocked on the Counter and collects what it earns. One Staff serves one Fixture and a Fixture has at most one Staff. A Staff hired and not assigned does nothing, and is paid all the same. Selling or moving the Fixture frees the Staff. The effect of an assigned Staff is still counted in proportion to its Fill rate.

**Scanner**:
A Fixture a Line passes through, like a Strapper, that checks Packets and lowers the wear of the Fixtures downstream of it.
_Avoid_: Quality control, inspector

**Home interior**:
The interior of one sample dwelling of a Home (its Comfort applies to the whole Home whatever its number of Citizens), opened from its side panel in the same Management view as a Venue: a 3D room whose grid grows with the Home's Tier, where the player places Fixtures of everyday life (bed, table, chair, stove, sink, bathroom, television, bookcase, wall paintings…) and chooses the floor. It is not a Venue: it has no Staff, Jobs, Takings, Visitors, Rank or events, and its Fixtures have no Condition. An empty interior leaves the Home exactly as it was; the only effect of a furnished one is its Comfort. It opens once the city has 700 Citizens. The floor is one of four parquets, a free choice; paintings hang on the back walls instead of standing on a tile. Every other interior (Production and Service) offers the same four parquets as an option, and keeps the floor of its kind until one is chosen.
_Avoid_: Venue, room (a Hotel's Room is a bed with a bathroom), apartment

**Comfort**:
A note from 0 to 100 of a Home interior, built from how many of the Citizens' daily needs it covers (sleeping, eating, cooking, washing, leisure) and, with diminishing returns, from its decor. It only adds a small bonus to the Well-being of the Home, capped by the Home's Tier; an empty interior is never penalized.
_Avoid_: Standing (a Hotel Room's class), Reputation, Happiness

**Planning office**:
A building with Tiers that opens the District plan from its side panel and anchors its reward: the Homes within its radius receive the Well-being bonus of its best Rank. It is unlocked at 150 Citizens and has a Build limit with an Escalating price. Overlapping offices never add up: a Home takes the best bonus that reaches it. An office that was never played, or was demolished, changes nothing.
_Avoid_: Town planning (the Architect office is a different building)

**Architect office**:
A building with Tiers that opens the studio from its side panel, where the player draws House plans. Only one can be built. Its Tier unlocks the studio's assets and the number of House plans the city can save; the Citizens threshold only unlocks the building itself.
_Avoid_: Planning office (opens the District plan), Architecture firm

**Tax office**:
A building with Tiers that collects the Tax of the Homes and the Urbs of the Office buildings for the whole city, with no reach, once an hour of game time, including during an absence. Only one can be built. Its Citizens threshold unlocks the building itself; its Tiers are bought with Urbs. Without Tax agents it collects only a small share of what the Homes and Offices hold; the Tax agents it employs make it efficient. A city without a Tax office collects by hand, as before; collecting by hand stays possible with one and takes what the Tax office has left, which the Tax bubbles of the Homes and Offices keep showing. It does not collect Takings or Grants. It stops with no power. It has an Administrative interior. Labelled "Hôtel des impôts" in French.
_Avoid_: Tax collector, Treasury, Revenue office

**Administrative interior**:
The interior of a Tax office, opened from its side panel in the same Management view as a Venue: a room of offices where the player places Fixtures and hires Tax agents. It is neither a Venue nor a Production interior or a Service interior: it earns no Takings and has no Visitors, Rank or events. It is an Interior family of its own, built on the Line and the Link of the Packhouse interior, where pneumatic tubes carry Files from a Mail room to Desks, then from the Desks to an Archive.
_Avoid_: Tax floor, Venue, back office

**Tax agent**:
A worker of an Administrative interior, hired like a Technician and assigned by hand to one Desk. While his Desk is on a Linked Line he raises the share of the Tax and Office Urbs the Tax office collects each hour. An unassigned Tax agent, or one whose Desk is not Linked, is paid all the same. His wages stay out of the city budget, like those of the Staff of every interior.
_Avoid_: Tax collector, inspector, clerk

**Desk**:
The Machine of an Administrative interior where a Tax agent works. It takes Files in from Arrival tubes and gives them out on Return tubes: it is the only bridge between the two networks, and it needs Drive. A Tax agent counts only while his Desk is Linked: reached by a Mail room through Arrival tubes, and reaching an Archive through Return tubes. Several Desks work in parallel; a Desk never passes its Files to another Desk.
_Avoid_: Office (a workplace building), counter

**Mail room**:
The Machine at the start of an Administrative interior's Arrival tubes, against the back wall, that needs Drive and puts Files on them. One serves every Desk of the room.
_Avoid_: Intake desk, reception, entry

**Arrival tube**:
A Fixture of an Administrative interior that carries Files to be handled one way, from a Mail room to Desks: straight, in an elbow, in a T that merges or splits, or in a cross. It never joins a Return tube. Files shown in it are a picture, never counted.
_Avoid_: Conveyor (Packhouse), pipe

**Return tube**:
A Fixture of an Administrative interior that carries handled Files one way, from Desks to an Archive, in the same shapes as an Arrival tube. It never joins an Arrival tube. Like the Fixtures of a Packhouse interior it wears, and a worn one unlinks everything downstream until a Technician repairs it.
_Avoid_: Conveyor (Packhouse), pipe

**Archive**:
The Exit of an Administrative interior: where the Return tubes end. A Desk that reaches none is not Linked.
_Avoid_: Exit (Packhouse), cabinet

**Next collection**:
The time left before the Tax office's next hourly pass, shown on its side panel and in its Administrative interior.
_Avoid_: Countdown, timer

**House plan**:
A house designed by the player in the studio of an Architect office: walls, doors, windows, floors, balconies and roofs, in its own wall and roof colors. A saved House plan is built as a Home that looks like the Homes of the game and keeps the colors set in the plan; it cannot be repainted. Its Citizens and Demand follow the number of its habitable cells, not a Tier.
_Avoid_: Blueprint, Architecture style (a fixed Home definition), custom Home

**District plan**:
The hex placement game of a Planning office, played on its own screen outside the city: the player places Hexes from a Deck on a hexagonal board and is scored on how well their edges fit. The best score of the office decides its Rank. It has no effect on Parcels, roads or the simulation other than the Well-being bonus of the Planning office.
_Avoid_: Neighbourhood game, puzzle, minigame

**Hex**:
A hexagonal piece of the District plan with six typed edges, two Hex categories per Hex, turned in steps of 60° before it is placed. Not a tile of the map, a Lot of a Trade or a Parcel.
_Avoid_: Tile, Card, Piece

**Hex category**:
The type of an edge of a Hex: Habitat, Park, Commerce, Industry, Service or Water. Not a Good category.
_Avoid_: Zone, Good category

**Deck**:
The Hexes of one game of the District plan, drawn from the game's Seed and the office, the same in every game of the office and always playable to Gold, with the next two in view. Its size grows with the Tier of the Planning office (24 Hexes at Tier 1). The game ends when it is empty.
_Avoid_: Pile, Pioche, Draw pile

**Start hex**:
The Hex the Deck imposes at the centre of the board; the board then grows by Hexes that touch a Hex already placed, within a radius of 4.
_Avoid_: Seed hex (the Seed is the game's random stream)

**Rank**:
Bronze, Silver or Gold: the level reached by the best score of a Planning office, giving 40 %, 70 % or 100 % of the Well-being cap of its Tier. The thresholds scale with the size of the Deck.
_Avoid_: Level, Star, Medal

**Machine**:
A Fixture of a Factory interior that needs Drive, Flow or both, and a given turning direction for its Drive. Linked, it contributes to the bonus of the Factory; unlinked, it contributes nothing.
_Avoid_: Equipment, Workshop

**Drive**:
The turning force a Motor sends through Gears and Shafts to the Machines. A Gear stands across the line, its axle running sideways: a Motor, a Shaft or a Machine feeds it only at an axle end, never on its rim, the rim meshes only with the rim of the next Gear along the line, and the axle ends also join the axle of a Gear beside it. Two Gears meshed rim to rim turn in opposite directions, so the number of meshes decides the direction a Machine receives; a group of Gears fed in two opposite directions (by two Motors, or by a Shaft that skips a mesh) jams, and no Machine in it turns.
_Avoid_: Power (electricity), torque

**Bevel gear**:
A Fixture of a Factory interior that turns the Drive a quarter turn (the elbow), splits it three ways (the tee) or four ways (the cross), so that one Motor can serve several Machines. Its cones mesh like Gears at a right angle: a turn is told about the +x or +z axis of the floor, whichever way a Fixture faces, so the Drive reverses between the stem and a side cone only when the two cones point toward the same sign of axis. In a tee the two side cones both mesh the stem, so they turn opposite ways; in a cross the cone across from the stem turns opposite to it as well, and the four cones never jam. A cross takes the Drive on any of its sides and gives it to the three others.
_Avoid_: Gearbox, junction

**Reverser**:
A Shaft of a Factory interior that turns the Drive the other way for everything it hands on. Its two halves, front and back, turn opposite ways, so a Machine behind it that needs the other direction gets it without a Gear, and a second Reverser restores the first direction. The Shaft before it keeps the turn of the Motor. It is a single tile in line with the Drive, on offer from Tier 2.
_Avoid_: Inverter, switch

**Strong motor**:
A Motor of a Factory interior that covers two tiles and hands its Drive over at one end, in line with its body, never on its sides or its other end. It drives five Machines or Pumps instead of three and draws one and a half times the power of an ordinary Motor, so less per Machine it drives. Its two tiles and its single end make it a layout decision. It is on offer from Tier 3, as is the Bevel gear cross.
_Avoid_: Big motor, generator

**Flow**:
The fluid a Tank holds and a Pump sends through Pipes to the Machines. A Pump takes the fluid in at its back and pushes it out of its front, and only does so when it is handed Drive like a Machine; without a Pump, a Tank gives nothing. A Tank feeds at most three Cooling vats; the ones past that, the highest ids first, get no Flow.
_Avoid_: Water (the city's water network), pressure

**Breaker**:
The switch in the main menu of a Production interior that cuts all its power. Off, the interior draws nothing from the city's electricity Demand, every Fixture stops (no bonus, no wear, no Restocker at work, no motion) and the building produces as it would with an empty floor; on again, everything resumes as it was. Its Staff and Fixtures stay and are paid and kept all the same.
_Avoid_: Power switch, shutdown

**Interior economy**:
What a Factory interior costs and brings. Each Motor draws power from the city's electricity Demand, a fifth of it with nothing to drive. A Motor drives three Machines or Pumps, linked or not (five for a Strong motor, and the Motors of a group of Drive add their strengths); the ones beyond that, the highest ids first, are overloaded: they stop and show red until a Motor is added or one is taken off. An active Machine (a linked one) adds its own speed and yield, and each kind of Machine that runs beyond the first adds a little yield. The bonuses count in full up to half the cap of the Factory's Tier, then every Machine adds less than the one before, and they never reach the cap.
_Avoid_: Upkeep, running cost

**Cooling vat**:
A Machine that needs Flow and, once linked, cools the Motors that stand next to it: every Machine such a Motor drives gets a share more of its speed and of its yield. When its circuit of Flow also holds a Boiler that runs, it cools twice as well: the Boiler heats the circuit and the Cooling vat takes the heat away. A Boiler that runs also saves a quarter of the Motors' power, and two of them half at most.
_Avoid_: Mixing vat, refrigerant, radiator

**Link**:
The state of a Machine that receives the Drive and the Flow it needs, in the direction it needs. A broken Gear or Pipe unlinks every Machine downstream of it until it is repaired.
_Avoid_: Connection, wiring, Road access

**Tourist**:
A person from outside the city drawn by its Attractions and the Gatherings of its Arenas. Unlike a Citizen it has no Home; unlike a Visitor it is not tied to one Venue. Besides the Ticket, a Tourist spends on site, so a visit earns about three Tickets. A Tourist who sleeps in a Hotel stays longer and spends more; without a Hotel, Tourists only come for the day. Modelled in aggregate, never saved; the figures around an Attraction on the map are only a picture of them.
_Avoid_: Visitor (a customer of a Venue), Citizen, guest

**Attraction**:
A building that Tourists come to see all day long: a Museum, the Colosseum, a Casino, a Marina and its Boats, or an amusement ride. It holds no Gathering, except the Colosseum. A Hotel is not an Attraction: it lodges Tourists. Each Attraction has its own drawing power, raised by its Tiers. A Museum is also a Culture facility: it covers the Homes within its reach like a Theater, shows on the Culture coverage Layer and stacks its Well-being with the other Culture facilities, and it is a Culture destination of the Walking trips.
_Avoid_: Landmark, sight, Minigame

**Arena**:
A building that earns only from the Gatherings it holds: the Theater, the Concert hall, a stadium or a Pirate cove. With no Gathering it draws nobody and earns nothing, though it still counts towards the city's attractiveness. Its Takings have no cap. The Colosseum is the only building that is both an Attraction and an Arena: Tourists come to see it all day and it can hold Shows.
_Avoid_: Venue (run from the inside), stage, hall

**Ticket**:
The price a Tourist or Citizen pays to enter an Attraction or an Arena, set by the player at one of three levels. A higher Ticket earns more per entry but draws fewer people. Its proceeds build up as Takings.
_Avoid_: Admission, fee, Stake

**Gathering**:
A one-day crowd event the player or the calendar holds in an Arena: a Show, a Match or a Meeting. A Show costs Urbs. A Gathering has a cooldown before the same Arena can hold another, and brings an extra crowd of Tourists and Citizens. It goes through four phases: scheduled, the crowd arriving (the hour before), under way, the crowd leaving (the hour after), when its Ticket sales are paid into the Takings. A Show can be cancelled before it starts, for half of its cost back. Distinct from an Event (a server Challenge) and an Annual event (a calendar occasion).
_Avoid_: Event, festival, Annual event

**Show**:
A Gathering held in a Theater, Concert hall, the Colosseum or a Pirate cove, programmed by the player. Each of these buildings has at most one Show waiting at a time. A Show in a Pirate cove bears a title drawn from a fixed list of invented names, with no effect on its figures.
_Avoid_: Concert (one kind of Show), performance

**Match**:
A Gathering held in a stadium that hosts a Club, set by the Club's Championship rather than programmed by the player.
_Avoid_: Game (already the whole city builder), fixture (taken by a Venue item)

**Meeting**:
A Gathering held once a day, for free, in a stadium with no Club. It is set by a calendar, has no result and no ranking, and every stadium seats the same crowd for it: only a Match fills the whole stadium.
_Avoid_: Match, Event, tournament

**Artist**:
A performer or group, solo or band, from a fixed list of invented names, who plays a Show in the Concert hall. Each has a Fame. The player picks one among three offered at each Show, drawn from those whose Fame is within what the city's Well-being and population allow.
_Avoid_: Singer, band, act

**Fame**:
The standing of an Artist, from 1 to 5. A higher Fame draws a bigger crowd and allows a higher Ticket, but costs a higher fee.
_Avoid_: Popularity, rating, Reputation (a Hotel's note)

**Club**:
The team a football stadium, baseball field or basketball arena hosts, run by the player from a dedicated management page. It has a Squad, a budget fed by the stadium's Takings, and takes part in a Championship. Saved with the city.
_Avoid_: Team, franchise, Venue

**Squad**:
The individual players of a Club, each with a position, a rating, a form, a morale, an age and a contract. Unlike Staff, they are individuals, not roles.
_Avoid_: Roster, Staff

**Championship**:
The calendar of a Club's Matches over one year of the Club, ending with a ranking and a prize in Urbs. Football, baseball and basketball each have one; a stadium with no Club holds Meetings, with no ranking.
_Avoid_: Season (taken by Annual event), league, tournament

**Vehicle**:
A visual automobile that drives along the roads. It is a projection of the city's Congestion: its presence follows the Commuters who drive, two Vehicles never overlap, and individual Vehicles are not saved.
_Avoid_: Car, automobile

**Service vehicle**:
A visual ambulance, fire truck or police car that leaves its Public facility by road towards covered Homes. It has no gameplay effect and is not saved.
_Avoid_: Emergency, incident, Transit fleet

**Traffic**:
The set of Vehicles on the roads, whose size follows Commuters who drive instead of using public transport. The buses of the active Bus lines are part of it.
_Avoid_: Flow, cars

**Commute**:
The daily journey of a Home's Citizens to their Jobs, by walking, cycling, public transport or car. Walkers are served first city-wide, then Cyclists (within twice the walking distance of a Job), then the others, who take public transport or the car, whichever has the shorter Travel time; within each group the nearest Job by Travel time is filled first. Citizens who find no Job within reach are Unemployed. Modelled per Home in aggregate, never per individual Citizen.
_Avoid_: Individual Citizen journey, Transit itinerary

**Job**:
A place at a workplace that one Citizen can fill, whatever the way they get there. A workplace offers a number of Jobs set by its type and Tier.
_Avoid_: Position, vacancy, employment

**Unfilled Job**:
A Job of a workplace that no Citizen fills on the Commute. For a Venue, the Jobs are its hired Staff: an Unfilled Job is a hired post nobody comes to, and its wage is still paid.
_Avoid_: Vacancy, open position

**Fill rate**:
The share of a workplace's Jobs that Citizens fill. For a Venue it is the filled Staff over the hired Staff. It is a reading, never a rule, except that a Venue's Staff counts for its performance only in proportion to its Fill rate.
_Avoid_: Occupancy, staffing level

**Unemployed**:
A Citizen who finds no Job within reach on their Commute. Their share in a Home lowers its Well-being above a tolerance, up to a cap, through the Employment Need factor; it never causes a Sanction or blocks a Tier upgrade, and changes neither Tax nor Needs otherwise. A Citizen of a Home cut off from every workplace is not counted Unemployed: being cut off already weighs on its Well-being through Congestion. A Home with no Road, reached only by a BRT corridor or Pedestrian ways, counts its Citizens Unemployed like any other.
_Avoid_: Jobless, out of work

**Travel time**:
The minutes a Citizen needs to get from a Home to a workplace by a given mode. By car it follows the length of the road path and the speed of each Road section, which Congestion slows; by public transport it adds the walk to the stop, the wait, the ride, the Transfers and the walk from the last stop. It is what makes a Citizen choose between the car and public transport.
_Avoid_: Distance, journey length

**Mode choice**:
The choice, for the Citizens who neither walk nor cycle to their Job, of public transport or the car, whichever has the shorter Travel time, a tie going to public transport. A line with no spare capacity cannot take more Riders, so the Citizen drives. It replaces the fixed share of Riders and the Modal shift.
_Avoid_: Mode switch, Modal shift, migration

**Commuter**:
A Citizen who drives on a Commute.
_Avoid_: Driver, rider (a rider uses public transport), Modal shift (retired: see Mode choice)

**Pedestrian path**:
The route on foot between a Building and a destination, over the sidewalks of roads and built Pedestrian ways. Sidewalks are implicit on every Road tile and have two sides; a road is crossed only at a Crossing or around a dead end. Its length counts tiles walked plus a cost per Crossing crossed.
_Avoid_: Footpath, pavement

**Pedestrian way**:
A player-built tile reserved for pedestrian traffic, connected to other Pedestrian ways and to a Road sidewalk at its endpoint. It cannot be used by Vehicles and has no pedestrian capacity limit.
_Avoid_: Footpath, pedestrian-only street

**Sidewalk side**:
One of the two edges of a Road tile along which Citizens walk. The two sides of a straight tile are joined only by a Crossing.
_Avoid_: Pavement, kerb

**Walking trip**:
A trip on foot from a Home to a shop, school, health, culture, casino, park or Town hall within walking distance. It adds no car demand, gives Well-being, and loads the Crossings it uses. Modelled per Home in aggregate.
_Avoid_: Stroll, individual journey

**Cyclist Rider**:
A Rider who reaches a BRT station, Railway station or Transit hub by bicycle from beyond walking range, up to three times the stop coverage distance, and takes the bicycle aboard. Bicycles are carried by BRT vehicles and Trains but not by ordinary buses, so a Cyclist Rider's Transit itinerary has no bus leg. A Cyclist Rider takes two places on each line used instead of one.
_Avoid_: Bike sharing, bike parking

**Cycling trip**:
A trip by bicycle from a Home to the same destinations as a Walking trip, within a cycling distance of three times the walking distance. It replaces the Walking trip when the destination is out of walking range, never adds to it. It travels over the Pedestrian path network, so Sidewalks and Pedestrian ways are also cycleways. It needs no purchase and no dedicated infrastructure, adds no car demand, gives Well-being, and loads the Crossings it uses. Modelled per Home in aggregate.
_Avoid_: Bike lane, bike sharing, individual journey

**Crossing**:
A straight Road tile where pedestrians can cross the road. The more pedestrians use it, the less capacity the road keeps for cars. A Footbridge crosses without that loss.
_Avoid_: Zebra, pedestrian crossing, crosswalk

**Lane**:
A traffic channel of a Road in one direction. The number of Lanes comes from the Road's Tier and sets its capacity.
_Avoid_: Track, way

**Road tier**:
The upgradable level of a Road tile, giving it 1, 2 or 3 Lanes per direction.
_Avoid_: Avenue, road type

**Congestion**:
The state of a Road section whose Commuters exceed its Lane capacity. The bottleneck of a Commute is its lowest-capacity section. A connected set of Roads that serves Homes but no workplace, or workplaces but no Home, is a disconnected section, marked with a red cross; the Commute of its Homes is at maximum Congestion.
_Avoid_: Jam, bouchon

**Analytics view**:
A read-only view of the city reached from the Land menu, in which the map is drawn through one Layer at a time. It never changes the city, is never saved and adds no simulation: every Layer projects figures the city already computes, except Land value.
_Avoid_: Heatmap, overlay, dashboard

**Layer**:
One reading of the city shown in the Analytics view. A Movement layer or a Data layer.

**Movement layer**:
A Layer showing how much Commuters or Pedestrians load the Roads and Sidewalks, as a share of capacity or as a volume: Pedestrians, Cars or All. It shows the city's aggregate load, never individual Vehicles or Pedestrians. The Building flows layer is the exception: it paints no tile but, for one tapped building, lists and joins the buildings its Citizens come from (arrivals) and go to (departures), by mode. Riders of public transport appear as a Public transport mode, shared among the activities (industries, shops, workplaces reached by BRT only) within reach of their last stop; their route is marked by the stops they use.
_Avoid_: Flow layer (Flow factor is a hydro term), traffic animation

**Data layer**:
A Layer showing a measure of the city over the map: Service coverage of one Service category, Well-being, Jobs, Pollution, Congestion, Odor radius or Land value. Pollution, Odor, Congestion and Land value are read at every tile; Well-being and Service coverage are read per Home; Jobs is read per Home (share of its Citizens Unemployed) and per workplace (Fill rate).

**Land value**:
A read-only indicator of how desirable a tile is: higher near Green spaces, Public facilities, Leisure buildings and Road or public transport access, lower near Pollution, Odor and Congestion. It has no effect on Parcel prices, Tax or Well-being.
_Avoid_: Price, rent

**Diagnosis**:
The short ranked list of Causes the game gives for a state of the city, such as why the roads jam or why Homes lack Waste coverage. It is derived from the figures the simulation already computes, in plain rules, never from a free-text generator. Shown at most three Causes at a time, heaviest first, and nothing when the city is fine.
_Avoid_: Advice, analysis, report

**Cause**:
One entry of a Diagnosis: a statement with its figures, a weight (the share of the city's Citizens it hurts) and, when it has a place, a spot on the map to show. A Cause is not a Sanction, a Petition or a Need.
_Avoid_: Reason, problem

**Advisor**:
An optional voice the Mayor can question about the city ("why do my roads jam?"). It explains and rephrases the Causes of the Diagnosis and the rules of the Codex in plain words; it never invents a Cause, never acts on the city and never votes. Its words are not kept: they are neither saved, exported nor shown to other Players. The game is the same without it.
_Avoid_: Assistant, chatbot, AI, Diagnosis (the Diagnosis stays computed by plain rules)

**Power plant**:
A building that supplies power to the city, using wind, water, the heat of the ground or coal. The code name `powerPlant` is the wind one; the others have their own names. The Coal, Hydro and Geothermal plants have an Engine room. Backup generation is a separate service role.
_Avoid_: Generator, energy station

**Coal Power plant**:
A polluting Power plant that supplies stable power from coal and reduces nearby Citizen well-being. It allows the player to power an entire city with coal.
_Avoid_: Wind turbine, Factory

**Hydro power plant**:
A clean Power plant built on land touching a Water tile. Its Capacity is scaled by its Flow factor and varies slowly over the day. It costs nothing to run and pollutes nothing.
_Avoid_: Dam, watermill, Wind turbine

**Flow factor**:
The share of a Hydro power plant's Capacity that its water supplies: the Water tiles connected to it divided by 8, at most 1. Without a connected Water tile it is 0.
_Avoid_: Water level, Demand (that is the city's need for water)

**Geothermal power plant**:
A clean Power plant that supplies the same Capacity around the clock whatever the weather or the hour. It is the only constant renewable source, paid for by a late unlock, a high price and a Build limit. It costs nothing to run and pollutes nothing.
_Avoid_: Heat pump, boiler, Coal Power plant

**Engine room**:
The Production interior of a Power plant (Coal, Hydro, Geothermal and Large geothermal; never the wind or solar plant), opened from its side panel in the same Management view as a Venue: a 3D room whose grid grows with the plant's Tier, where the player places Fixtures. It is not a Venue. An empty Engine room leaves the plant exactly as it was; the floor only adds a bonus to the plant's Capacity (and, for a Coal Power plant with a Filter on its boiler, lowers its pollution), counted only for a complete Circuit, capped by the plant's Tier and never reached. Its Fixtures wear and a Technician repairs them; it draws nothing from the city's electricity Demand, spends no coal and no water, and has no power switch.
_Avoid_: Power interior, machine hall, Factory interior

**Fixture template**:
The file that defines a Fixture once for every venue that has it: its Name, Model, price, `family` and `role`, its ports, its Effects and Traits, its placement and its look, and the venues that carry it, with the few fields that differ in one of them. The game unfolds it into one Fixture per venue, whose id is the venue followed by the name of the template. Not a Building.
_Avoid_: Blueprint, prefab

**Port**:
The place where a Fixture meets another, on one of its four sides, for one Medium, taking it in, giving it out or both. A port can be optional: the Fixture works without it, and linking it adds something (the smoke of a Steam boiler to a Filter). Drive, Flow and the Line of the Production interiors are ports like those of the Engine room.

**Effect**:
A number that a Fixture adds to what its venue earns, serves, holds or draws: speed, yield, sales, capacity, quality, comfort, generation… Each is read by the code of the venue that declares it; the file only says which Fixture carries which number. A Trait is the same with no number: a flag (heat, loud, picks) or a word (a seat of a table or of a bar, the size of a pack, the role of the Staff assigned).
_Avoid_: Bonus (that is what a whole building gets from its interior)

**Circuit**:
The chain of Fixtures of an Engine room that goes from its wall ports to its Power outlet, by typed links, and counts only when every required port of its Fixtures is met and no Fixture on it has broken down. It is derived from the ports, not listed: it grows from its anchor, the Fixture that carries the generation, and meets each port with a Fixture of another family that the links reach. Coal: Coal quay and Water inlet feed a Steam boiler, whose steam drives an Alternator that feeds a Power outlet. Hydro: a Water inlet feeds a Water turbine that returns the water to a Water outlet and feeds a Power outlet. Geothermal: an Underground water inlet feeds a Steam turbine whose steam goes through a Condenser to an Injection well, and the turbine feeds a Power outlet. A complete Circuit uses its own ports, never one that another Circuit uses; several can stand in a large room, each adding less than the one before.
_Avoid_: Line (the Packet network of a Packhouse), Flow (the liquid network of a Factory interior)

**Medium**:
What a port carries: coal, water, steam, electricity or smoke (the boiler's smoke to its Filter) in an Engine room; Drive, the rim of a Gear, Flow or Packets (a Line) on the other Production interiors. A Fixture declares ports, each on one side, of one Medium and in, out or both; two Fixtures are linked only through ports of the same Medium on the two sides of their edge, an out port facing an in port. Two Media never share a link.
_Avoid_: Fluid, resource

**Wall port**:
A Fixture of an Engine room that stands against the back wall, on the tile along it and facing the room: the Coal quay, the Water inlet, the Water outlet, the Underground water inlet, the Injection well and the Power outlet. A Circuit needs one of each of its ports.
_Avoid_: Intake, Exit (those of the Packhouse and the Recycling interior)

**Steam boiler**:
The central Fixture of a Coal Circuit: it takes coal from a Conveyor, water from a Water pipe, and gives steam to a Steam pipe. Not the Boiler of the Factory interior, which only heats a circuit of Flow.
_Avoid_: Boiler

**Filter**:
The Fixture of a Coal Engine room that stands in front of the Steam boiler, its back against it, and takes the smoke of its chimney. The Circuit counts, and raises the Capacity, without it; only a Circuit whose boiler has a Filter takes pollution away. A boiler with a Filter no longer smokes by its own chimney. A Filter serves one boiler.
_Avoid_: Scrubber, chimney

**Alternator**:
The Fixture of a Coal Circuit that turns steam into electricity for a Cable that leads to a Power outlet.

**Water turbine**, **Steam turbine**, **Condenser**:
The central Fixtures of a Hydro Circuit (a Water turbine: water in, water out, electricity out), of a Geothermal Circuit (a Steam turbine: steam in, steam out, electricity out) and the Fixture that follows the Steam turbine (a Condenser: steam in, steam out, which the Injection well takes).

**Water pipe**, **Steam pipe**, **Cable**:
The links that the player lays tile by tile in an Engine room, each in a straight and an elbow version, that carry water, steam or electricity. The coal travels on a Conveyor.

**Water tower**:
A building that supplies water capacity to the city.
_Avoid_: Pump, water plant

**Water tile**:
A 1x1 tile laid by the player on free owned land to make it navigable. Boats are placed on Water tiles. Not to be confused with water as a utility (Water tower, Capacity, Demand).
_Avoid_: Lake, river, sea, pond

**Boat**:
A persistent object bought with Urbs and placed on a Water tile connected to a Marina or a Pirate cove. It is saved, and drifts visually over connected Water tiles. A Boat belongs to one family for life: Pleasure boat, Casino boat, Fishing boat, Pirate ship or Navy frigate.
_Avoid_: Vehicle (a visual projection, never saved), ship (except a Pirate ship), watercraft

**Pleasure boat**:
A Boat that is a Leisure building: it raises the Well-being of nearby Homes, has an operating cost in Urbs and is never required. Unlike other workplaces it offers no Jobs. It has no effect when not connected to a Marina, or when its operating cost cannot be paid.
_Avoid_: Yacht, ferry

**Casino boat**:
A Boat that is a Casino: it offers Minigames under the same rules and has the same Tiers. It needs no power, so it is never shed on a shortage; it has an operating cost in Urbs equal to the energy bill of a Casino of the same Tier through Backup power. Without Urbs to pay it, it stops offering Minigames.
_Avoid_: Floating casino, riverboat

**Fishing boat**:
A Boat that produces a Material over a fixed production time, like a Workshop, with no Jobs and no Commute. The Material is stored in the Storehouse and turned into Goods by a Factory.
_Avoid_: Trawler, fisher

**Fish**:
The Material produced by a Fishing boat. A Factory turns it into Canned fish.
_Avoid_: Seafood, catch

**Canned fish**:
The Good a Factory makes from Fish, sold in Shops or to the Market.
_Avoid_: Fish product

**Marina**:
A building on land touching a Water tile, reached by Road. Boats can only be placed on the Water tiles connected to a Marina's; its Tier sets how many Boats it holds and how many Slots a Fishing boat has. It collects the operating cost of the Pleasure boats and Casino boats connected to it. It holds no Pirate ship.
_Avoid_: Port, harbour, dock

**Pirate cove**:
An Arena on land touching a Water tile, reached by Road, that holds Shows performed by its Pirate ships and Navy frigates in front of its Stands. It holds no other Boat. It is not a Marina. Its Tier caps the seats that count, not its Pirate ships. It cannot be removed while it has Pirate ships or Stands.
_Avoid_: Pirate marina, Attraction, pirate port

**Pirate ship**:
A Boat that performs in the Shows of the one Pirate cove it belongs to, and drifts faster than other Boats. It adds 15% to what each person pays and 150 Urbs to the cost of a Show. A Show needs at least one Pirate ship or Navy frigate. It cannot be sold from the moment a Show of its Pirate cove is programmed until that Show is settled or cancelled.
_Avoid_: Galleon, Pirate boat

**Navy frigate**:
A Boat that performs in the Shows of the one Pirate cove it belongs to, as the Pirate ships' opponent. It costs more than a Pirate ship, unlocks later, adds 30% to what each person pays and 300 Urbs to the cost of a Show. It is bought and sold under the same rules as a Pirate ship, and counts in the same limit.
_Avoid_: Warship, Pirate hunter

In a Show, every ship adds its cost, and every ship but the weakest adds its share to what each person pays. A body of connected Water tiles carries at most one Pirate ship or Navy frigate per 12 of its navigable Water tiles, shared between all the Pirate coves on it; other Boats do not count.

**Stands**:
A building on land touching a Water tile connected to a Pirate cove, and belonging to the nearest one when placed. It needs no Road. Their seats set the crowd a Show of that Pirate cove can hold; with no Stands it can hold no Show. They cannot be sold from the moment a Show of their Pirate cove is programmed until that Show is settled or cancelled.
_Avoid_: Bleachers, tribune, grandstand

**Desert island**:
A piece of scenery laid on Water tiles, which are no longer navigable while it stands. Its Tiers make it bigger, from 2x2 to 2x3 then 3x3. It has no other effect on the city's figures.
_Avoid_: Islet, atoll

**Sea fort**:
A piece of scenery of 3x3, 3x4 or 4x4 laid on Water tiles, which are no longer navigable while it stands. It has no other effect on the city's figures.
_Avoid_: Fortress, castle

**Bridge**:
A structure carrying a Road, a BRT corridor or pedestrians over an obstacle. A Bridge over Water is a single span of fixed length (1, 2, 3 or 5 tiles), from one bank to the other, aligned with a Road or Crossing at each end; Boats cannot be placed on it but still navigate beneath it, and it opens for them: see Bridge opening. A Bridge over infrastructure has three mandatory parts, a rising Bridge ramp, a Bridge span (1, 2, 3 or 5 tiles) and a descending Bridge ramp, and carries one network, its Carrier. Either kind joins the graph of its Carrier.
_Avoid_: Viaduct, overpass

**Bridge span**:
The raised part of a Bridge over infrastructure, whose tiles pass above at least one Road, BRT corridor or Railway tile, the other tiles being free land. Nothing but infrastructure and free land may lie under it, and no Bridge lies under another.

**Footbridge**:
A Bridge over infrastructure whose Carrier is the pedestrian network. It is 2 tiles wide and span + 2 long (span of 1, 2, 3 or 5 tiles): at each end a corridor and a stair of two flights at 90°, and between them a deck above at least one Road, BRT corridor or Railway tile. Both corridors lie on the same side of the deck. It lets pedestrians cross without loading any Road tile, so it never reduces Road capacity. It has no ramp: its stairs stand on free land.
_Avoid_: Pedestrian bridge, overpass, underpass

**Bridge ramp**:
The one-tile slope at each end of a Bridge over infrastructure, lifting the Carrier up to the Bridge span and bringing it back down. It stands on free land and is aligned at its outer end with a tile of the Carrier's network.

**Carrier**:
The network a Bridge over infrastructure carries: the Road, the BRT corridor or the pedestrian network (a Footbridge). A Railway is never a Carrier.

**Bridge opening**:
The raising of a Bridge in two leaves when a Boat has to pass beneath it, each leaf hinged on its bank (a 1-tile Bridge has one leaf; 3 tiles give 2 + 1, 5 tiles give 3 + 2). Traffic stops before it, like at a red light. Its cost is a closed fraction of time, from the Boats that can reach the Bridge, which lowers the capacity of its Road tiles.
_Avoid_: Lift, swing, drawbridge cycle

**Market**:
The simulated (non-player) buyer that purchases Goods from the player.
_Avoid_: Trade hub, exchange, auction

**Donation**:
A voluntary gift of Goods or Materials to a simulated association, with no Urbs received in exchange, that fills the city's Solidarity reserve and counts towards a permanent Medal.
_Avoid_: Trade offer (a gift to a Friend), sale

**Donation value**:
The worth of a Donation, which fills the Solidarity reserve and counts towards the Medal: the fixed base value of a Good, or 25% of the base value of a Material, rounded down. A Material whose quarter value rounds to zero (Crop Materials, valued 0) cannot be donated.
_Avoid_: Donation price (nothing is paid)

**Solidarity reserve**:
A capped reserve filled by Donations that gradually depletes and temporarily raises Well-being across the city. Further Donations refill the same reserve rather than stacking bonuses.
_Avoid_: Donation stock (the Goods have been given away), permanent bonus

**Slot**:
A position in a building's production queue (or a Shop's sales stack). A building has 2 to 5 Slots; extra Slots are bought with Urbs.
_Avoid_: Lane, tray

**Rush**:
The purchase, with Urbs, that immediately completes the production running in a Slot of a Workshop, Factory or Packhouse. Its price rises with the value of the item and falls as the remaining time shrinks, never reaching zero. The result is the same as a natural completion, and the next waiting Slot starts at once. Labelled "Finaliser" in French.
_Avoid_: Skip, Boost, Speed-up, Instant build

**Tax**:
Urbs produced over time by the citizens of a Home, collected by hand, or by itself once the city has a Tax office.
_Avoid_: Rent, income

**Parcel**:
A 16x16 tile square of land; the player owns some and can buy adjacent ones with Urbs. Buildings must fit entirely inside owned Parcels.
_Avoid_: Plot, lot, zone, sector

**Building name**:
The name that designates one Building wherever it is shown. Every Building has one except nature and decorations. The player can type it, at most 40 characters; otherwise it is generated from the family of the Building ("Linden Residence"), except for a Bus stop, BRT station, Railway station or Transit hub, which keeps its type and number. It is not unique, stays through Tiers, moves and a Replan, and goes away with the Building. A typed name is never part of the Showcase.
_Avoid_: Stop name, Label, Title, Address

**Compass direction**:
Where a Building or a Parcel lies in the City, as one of eight directions or the centre, measured from the centre of the Parcels the player owns. It goes with the coordinates and never replaces them, and can change when a Parcel is bought.
_Avoid_: Orientation, sector, zone

**Compass**:
The dial on the screen that shows where north is on the map as the view turns. North is fixed. It is absent from the interiors.
_Avoid_: Minimap, orientation

**Wild land**:
The land of the map outside the Parcels the player owns, and the scenery around the map. Nothing can be built on it; it becomes buildable only when the Parcel covering it is bought.
_Avoid_: Unclaimed land (claim is a Trade offer word), unowned parcel, wasteland

**Catch-up**:
The single pass that applies everything that happened since the last time the game was open, up to 48 game hours.
_Avoid_: Offline progress, sync

**Return summary**:
The window shown once after a Catch-up of more than one game hour, once the Tutorial is over: Urbs to collect, productions and Fields ready, change in Citizens, politics news, Achievements earned, what waits in Social and the time not counted beyond 48 hours, each line leading to its subject. It replaces the toasts of the Catch-up and comes before the What's new window.
_Avoid_: Offline report, digest

**Unlock**:
The moment a Material, Good or building becomes available, triggered when the city's total Citizens reach a set threshold.
_Avoid_: Level up, tech tree, research

**Tutorial**:
The guided sequence of steps played at the start of a new game, where the player places the first buildings to lay a solid base. It can be skipped at any time.
_Avoid_: Onboarding, intro, walkthrough

**Venue tutorial**:
The short guided sequence started when the first Venue of a type is placed, teaching the player to make it earn. It never locks commands and can be skipped or replayed. Distinct from the Tutorial.
_Avoid_: Onboarding, intro, walkthrough

**Guided demonstration**:
A replayable explanation of how an interior works, divided into detailed steps and played in a demonstration interior separate from the player's City. The player can pause playback and return to the previous step. An interior has one to three demonstrations: Simple teaches a first useful layout, Intermediate teaches combinations and constraints, and Advanced teaches optimization and diagnosis. These learning levels are independent of the building's Tier. Distinct from the Tutorial and a Venue tutorial.
_Avoid_: Video (playback does not require a video file), Tier (a building's upgrade level)

**Time skip**:
The player action that advances game time by a set number of game hours, up to the end of a Tutorial step, or up to the next occurrence of a chosen Cycle hour of the Day cycle (Dawn 05:00, Noon 12:00, Dusk 22:00, Midnight 00:00). A skip to a Cycle hour that is already the current one goes to the next cycle, 2 real hours later. It always advances the economy as well and is refused during a Challenge.
_Avoid_: Time warp, fast-forward

**Day cycle**:
The repeating alternation of Daytime and Night, lasting 2 real hours and anchored on the game clock, so every City shows the same moment of it. It is independent of the economy's hours: a game day of 24 hours is not a Day cycle. It lights the map and sets the output of solar and water power. A new City starts at dawn.
_Avoid_: Season (taken by Annual event), Sunlight cycle, Day (alone)

**Daytime**:
The 16 Cycle hours of the Day cycle between 06:00 and 22:00, during which solar power is produced.
_Avoid_: Day (alone)

**Night**:
The 8 Cycle hours of the Day cycle between 22:00 and 06:00. Dawn (05:00 to 06:00) and dusk (22:00 to 23:00) are one-Cycle-hour fades that fall within the Night.
_Avoid_: Darkness

**Cycle hour**:
One twenty-fourth of the Day cycle, 5 real minutes. Distinct from a game hour, which lasts one real hour and is the unit of production costs, taxes and Catch-up.
_Avoid_: Hour (alone)

**Lit window**:
A glass window of a powered building that shows light at Night. Each window is lit on its own: about 60% of them are lit at least once in a Night, switched on between 22:00 and 00:30 and off between 00:30 and 05:30, drawn from the window's place and the number of the Day cycle. A building without power keeps its windows dark. Purely visual: never saved and never read by the simulation.
_Avoid_: Night lights, street lamp (a separate thing, not modelled)

**Preference**:
A choice of the Player about how the game looks and behaves for them (language, layout, display settings, Always day…), never about the city itself. The save keeps the Preferences as plain keys and values next to the city, without a schema or a version, so they follow the city to another device, through the Cloud save or an export, except those that describe the device itself (graphics quality, touch or desktop layout), which stay on it. The device keeps a copy to start with before any city is read; a city saved before Preferences were kept leaves the device's own.
_Avoid_: Option, config

**Always day**:
A Preference that shows the map in Daytime light at all times without changing the Day cycle or power. Off by default.

**Seed**:
The text code generated for each game that fixes all of its chance-based outcomes.
_Avoid_: Random key, map code

**Solar Home**:
A Home equipped with panels that first cover its own power Demand and can share surplus with nearby Homes.
_Avoid_: Solar house, solar residence

**Solar panels**:
A paid improvement, independent of Tier, that equips an eligible building with panels so it produces power from daylight. A Home can be built with them (a Solar Home) or retrofitted; any other eligible building can only be retrofitted. Public facilities of the Education, Administration, Culture, Health, Safety and Worship categories are eligible (not Waste facilities nor the Ferris wheel and Roller coaster). A building is eligible when its definition declares Solar panels. Its price, unlock threshold, output and the placement of the panels on its roof are set per building definition. On a Home the panels are part of its solar models; on any other building they are a generic roof overlay, so its color and Repaint are unaffected.
_Avoid_: Solar Home (that is a Home built with them), Solar installation, Solar upgrade

**Mansard Home**:
A Home sold in three fixed footprints (1×1, 1×2, 2×2) whose five Tiers each add a floor, available in three colors and with solar panels. It shares the population and utility Demand of the first five Tiers of a Home.
_Avoid_: Mansard house, attic home

**Architecture style**:
A Home definition drawn after the architecture of a region of the world (for example the Brownstone), sold beside the base Home it reskins. It changes only the models and the names: footprint, Tiers, population, utility Demand, cost and unlock threshold are those of its base Home. The Housing menu groups the styles by region (Europe, Mediterranean, Asia, Africa, Oceania, Americas) in sub-menus.
_Avoid_: Skin, theme, Home variant (a variant is a Solar one)

**Insulation**:
A paid Home improvement that reduces power Demand independently of solar equipment.
_Avoid_: Energy generation, Home Tier

**Repaint**:
A paid improvement that changes the color of a Home, a shop, a Venue (Arcade, Supermarket or Hotel), the Baseball field or a production, storage or utility building to another of its available colors. Every repaintable building is drawn in four colors, the default and three others, as four tones of one model: Repaint swaps its palette. A building whose models were later redrawn keeps loading with the color it was saved with, which the game then ignores if its models no longer offer it. Solar installations, batteries, Backup Power plants and Facilities are not repainted. Its price depends only on the building's Tier, never on the color chosen, and a building cannot be repainted to the color it already has.
_Avoid_: Recolor (that is a Model definition field), Color change

**Solar installation**:
A standalone neighborhood building that produces power from daylight and occupies land.
_Avoid_: Solar Home, generator

**Neighborhood battery**:
A building that stores nearby renewable surplus and supplies nearby demand during deficits.
_Avoid_: Power plant, energy generator

**Backup Power plant**:
A dispatchable polluting source that supplies deficits at an operating cost in Urbs.
_Avoid_: Wind turbine, free power

**Green space**:
A natural element or small park that supports nearby cooling, biodiversity or Citizen well-being, with diminishing returns. Vegetation provides comfort; rocks, logs and stumps support biodiversity near vegetation.
_Avoid_: Carbon offset, universal pollution compensation

**Bus stop**:
A visible roadside sign marking a public-transport stop that covers nearby Homes and activity locations.
_Avoid_: Road STOP sign, station

**Bus line**:
An ordered set of road-connected Bus stops, with operating costs and usage driven by useful residential and activity coverage. An active Bus line drives on the ordinary roads like any other Vehicle: it loads them and is slowed by their Congestion, which lowers its Effective speed and capacity.
_Avoid_: Individual Citizen journey, decorative Traffic

**Loop line**:
A transport line of any mode (Bus line, BRT line or Railway line) whose last stop is followed by its first, so its vehicles circulate in one direction only. It needs at least three stops, and the closing section back to the first stop must be connected like any other.
_Avoid_: Circular route, return trip

**Effective speed**:
The speed of a Bus line once the Congestion of its route is counted: each tile of the route takes longer in proportion to how far its section is above capacity, down to half of the nominal speed. Capacity and itinerary times follow it. BRT and rail are never slowed.
_Avoid_: Delay, journey time

**Adaptation period**:
The announced grace period during which new electricity shortages or newly required Service coverage do not penalize production, Tax or Well-being.
_Avoid_: Permanent exemption, free energy

**BRT corridor**:
A dedicated infrastructure for bus rapid transit, separate from the ordinary road network. A crossing with a Road does not connect the two networks, except for Waste coverage.
_Avoid_: Ordinary Road, Bus line

**Railway**:
Transport infrastructure on which Trains run, independently of their propulsion type.
_Avoid_: Electric Railway, Coal Railway

**Train**:
A rail vehicle purchased by the city through City Management, with electric or coal propulsion.
_Avoid_: Railway, Traffic Vehicle

**Transit fleet**:
The city's purchased BRT vehicles and Trains, which can be assigned to transport lines. Each vehicle belongs to at most one line at a time.
_Avoid_: Traffic, Bus line

**Transfer**:
A change between public transport lines during a Citizen's journey, including changes between ordinary buses, BRT and Trains.
_Avoid_: Infrastructure crossing, Network connection

**Headway**:
The interval between successive vehicles serving a transport line.
_Avoid_: Vehicle speed, Journey duration

**BRT station**:
An accessible stop served by electric BRT vehicles on a BRT corridor. Nearby public transport stops can provide Transfers.
_Avoid_: Bus stop, Railway station

**Railway station**:
A passenger stop on a Railway, served by Trains assigned to Railway lines.
_Avoid_: BRT station, Freight terminal

**Transport map**:
A read-only schematic of the public transport network in City management: stops and Transit hubs as nodes, Bus, BRT and Railway lines as coloured strokes, and the possible Transfers between stops. The thickness and colour of a line follow its load, and the map can be filtered by mode. It shows the network and its volumes per line, not the car, walking and cycling flows, which stay in Traffic.
_Avoid_: Network editor, road map, minimap

**Transit layer** (Bus, BRT, Rail):
A movement Layer per transport mode. It paints the Riders of the lines of that mode on the tiles of their routes, added up where lines share a tile, and marks with a beacon the busiest stops served by the mode. The All layer draws the three modes together, each in its own colour. Its probe reads the Riders of a route tile and the boarding and alighting of a stop. A Transit hub appears in every mode it serves, with all its flow.

**Stop flow**:
The Riders who board and alight at a Bus stop, BRT station, Railway station or Transit hub, shown in the stop's panel. A Rider who makes a Transfer alights at one stop and boards at another, so counts at both. The Walking leg from a Home to its first stop is not counted.

**Walk flow**:
The Pedestrians who cross a Crossing or a Footbridge, listed busiest first in the Traffic section of City management. The pedestrian Layers also mark the busiest Crossings, Footbridges and stops with a beacon, and the probe reads the flow of the tapped one.

**Transit hub**:
A multimodal station that serves as a stop for every public transport network it touches among the Road, the BRT corridor and the Railway, and as a Metro station where a Tunnel runs under it, and is reached on foot from the Pedestrian ways and Sidewalks it touches. It is valid as soon as it touches one of these four networks, and is inactive while it touches no vehicle network. Lines of different modes can use it as a stop, and a Transfer between lines that share it needs no walking distance.
_Avoid_: Interchange, terminal, Bus stop

**Access mode**:
A network a building can be reached from: the Road, the BRT corridor or the Railway. Each building declares the modes it accepts. Homes, Leisure buildings, Shops and Public facilities accept both; every other building accepts the Road only. A position is valid when any accepted mode has a tile in front of the building.
_Avoid_: Entrance, connection type, requiresRoad

**Front**:
The side of a building turned towards its access. A building has one Front among its four sides. A side is a valid Front when it touches at least one accepted Access mode. A building touching several Roads (a corner, up to four) therefore has several valid Fronts; the player picks among them, and the Road side wins over a BRT side by default.
_Avoid_: Facade, entrance, orientation

**BRT-only access**:
The state of a building reached by a BRT corridor but not by a Road. It has no Commute by car, but the sides of a BRT corridor are Sidewalks: its Citizens use public transport, and also walk along the corridor to Shops, Schools and other destinations in reach. Its Citizens reach their Jobs by public transport, or on foot or by bicycle when a Job is within range. A BRT-only Home with no BRT station covering it, and no job in walking range, is marked disconnected.
_Avoid_: Roadless building, transit-only building

**Transit itinerary**:
A public transport journey linking a Home to an activity through one or more lines, with at most two Transfers.
_Avoid_: Infrastructure route, Individual Citizen simulation

**Level**:
One of the three planes stacked over the same map: the Surface, Level -1 and Level -2. A tile exists on every Level, and what stands on one Level never occupies the tile on another, except at an access. Only one Level is edited at a time.
_Avoid_: Floor, layer (a Layer is an Analytics view reading), depth

**Underground walkway**:
A player-built tile of Level -1 reserved for pedestrians and cyclists, joined to the surface by an access. It belongs to the Pedestrian path network, loads no Crossing and has no pedestrian capacity limit. It lies under anything on the Surface, Water included, and gives no access to a Building.
_Avoid_: Underpass (Footbridge avoids it too), tunnel, subway

**Pedestrian access**:
A player-built stair on a free Surface tile touching a Sidewalk or a Pedestrian way, opening onto the Underground walkway below it. A Metro station also serves as one when an Underground walkway touches it. It is inactive while no Underground walkway lies under it.
_Avoid_: Entrance, stairwell, exit

**Metro**:
A fourth public transport mode, on Level -2, independent of the Road, the BRT corridor and the Railway. Its vehicles are bought by the city into the Transit fleet and are never slowed by Congestion.
_Avoid_: Underground railway, Subway, Railway

**Tunnel**:
A player-built tile of Level -2 on which Metro vehicles run. It lies under anything on the Surface, Water included.
_Avoid_: Underground walkway, Railway

**Metro station**:
A stop served by Metro vehicles on a Tunnel. A Transit hub is one too where a Tunnel runs under it.
_Avoid_: Railway station, Subway stop

**Player account**:
The anonymous identity that owns up to three Cities and their Cloud saves, created silently on first play and bound to the device until an email is attached. Attaching an email makes it portable: the player signs in with a typed code on another device and plays their Cities there, one Active device at a time. Its Handle, Avatar, Friends, Groups and Medals are shared by all its Cities.
_Avoid_: User, profile, login

**City**:
One complete game owned by a Player account, with its own Urbs, Storehouses, Seed, Difficulty, politics, Tutorial and Solidarity reserve. Only the open City advances; the others stand still until reopened, when Catch-up applies to them. A City can be created, renamed and deleted (never the last one), and the game reopens the last City played.
_Avoid_: Game, save, slot, world, town

**City name**:
The name of a City, at most 32 characters, unique among the Cities of its Player account regardless of case, and visible to other players. It defaults to the words of the City's Seed without its digits ("Gently Amber Fox"), followed by a number if another City of the account already bears it, can be changed at any time, and an Admin can reset it.
_Avoid_: Title, label

**Replan**:
The mode in which the player draws a rectangle on the map and lifts everything they have placed inside it (Buildings, Roads of every Carrier and Level, Water tiles, Fields, Orchard trees, Hives) into the Stash, then lays it out again on the same terrain. The rest of the City stays where it is. It changes only the layout: Urbs, Citizens, Tiers, Venue and Home interiors, Objectives and politics are untouched, and a Building comes back with its interior as it was. It costs nothing and earns nothing, and the game stands still while it lasts.
_Avoid_: Reset, rebuild, new city

**Stash**:
The temporary holding area of the objects lifted by a Replan, from which the player places them again. A Replan can only be finished once the Stash is empty.
_Avoid_: Reserve (already the Solidarity reserve), inventory

**Cloud save**:
The copy of a City kept online for its Player account: the current one plus the 9 previous versions, for each City. Online, the Cloud save is the shared truth and a device opens a City from it; the local save is the device's cache, which lets the player keep playing offline.
_Avoid_: Remote save, sync, server save

**Save conflict**:
The situation where the local save of a City and its Cloud save have both advanced, with different content, since they last matched: typically both devices were played offline. A local save that equals the Cloud save is never a conflict. The player chooses which one to keep, with both summarised side by side; the other is kept as a previous version.
_Avoid_: Merge, overwrite

**Active device**:
The one device of a Player account that plays a City at a given moment, which the Cloud save knows by a short lease the device keeps renewing. The lease lapses on its own when the device goes quiet, so a closed tab never blocks another device. The other devices show that City read-only until the player takes it over. Each City has its own Active device. Two tabs of one browser are one device.
_Avoid_: Master device, session owner, lock

**Takeover**:
The player's explicit choice to make the device in front of them the Active device of a City, which puts the previous one in read-only. What the previous device had not yet sent stays available as a previous version.
_Avoid_: Force, steal, switch

**Handle**:
The unique public name of a Player account in multiplayer, the only identity shown to other players. It is required to enter multiplayer, which also requires an attached email. The email is never shown.
_Avoid_: Username, nickname, pseudo

**Avatar**:
The picture of a character chosen by a Player account from a closed set of twelve, shown next to its Handle everywhere the Handle appears. It is optional and can be changed at any time; an account without one shows a default Avatar derived from its identity.
_Avoid_: Portrait, profile picture, icon

**Friend request**:
An invitation from one Player account to another, found by exact email or met through one of its Cities in the Hall of fame, that the other accepts or ignores. Searching an email never reveals whether an account exists. A Player account can refuse the requests coming from the Hall of fame, independently of being findable by email.
_Avoid_: Follow, invite

**Inbox**:
The list, in the Social window, of what waits for a gesture of the player: Friend requests received, Conversations and Groups with unread messages, Trade offers received, and what a Trade offer pays or returns, whichever City it goes back to. One line per subject. Challenges, the Daily puzzle and Shipments are not in it.
_Avoid_: Notifications, to-do, activity feed

**Friend**:
A Player account linked to another by an accepted Friend request. The link is mutual and either side can end it.
_Avoid_: Contact, buddy

**Block**:
A player's choice to hide themselves from another Player account: they no longer appear in that account's searches and its Friend requests are silently refused.
_Avoid_: Ban, mute

**Message**:
A short plain-text note, 500 characters at most, that a Friend sends to another in their Conversation. Messages older than 30 days disappear.
_Avoid_: Chat line, DM

**Conversation**:
The exchange of Messages between two Friends. It ends, with all its Messages, when the Friendship ends or one side blocks the other.
_Avoid_: Thread, channel

**Group**:
A named room of Friends of its creator, where its members exchange Group messages. The creator names it, can rename it, and is the only one who adds members, from their own Friends; an added Friend is a member at once and can leave at any time. The creator can remove a member or delete the Group with all its Messages, and cannot leave without deleting it. A member who stops being a Friend of the creator (Friendship ended or Block, in either direction) is removed. Members of a Group are not Friends of each other; a Block between two members hides the blocked one's Group messages from the blocker. There is no invitation link.
_Avoid_: Channel, room, chat, guild

**Group message**:
A short plain-text note posted in a Group and visible to all its members, under the same limits as a Message (500 characters, 30 days, shared daily sending cap).
_Avoid_: Post, broadcast

**Trade offer**:
A Lot of Materials and/or Goods that one Friend proposes to another, for a price in Urbs set by the sender (0 for a gift). The recipient accepts or refuses; an offer left open expires after 72 hours. Seed packs, buildings and bare Urbs cannot be offered.
_Avoid_: Deal, auction, barter

**Shipment**:
A Lot that a Player account sends from one of its Cities to another of its own, with no price and no Friend involved. The server holds it in an Escrow until the destination City claims it when it is next opened online; it waits there as long as that City's Storehouse lacks room, never expires, and the sending City can cancel it until it is claimed. Open to accounts without Handle or email.
_Avoid_: Transfer, delivery, internal trade, Trade offer

**Lot**:
The Materials and Goods of a Trade offer or a Shipment: up to ten lines, one item each, with a quantity.
_Avoid_: Bundle, parcel, cargo

**Escrow**:
The hold the server keeps on a lot or a payment between the creation of a Trade offer or a Shipment and its claim, so that each side claims once and a refused or expired offer returns everything to its owner. The server does not check that the lot ever existed in the sender's city.
_Avoid_: Deposit, lock

**Challenge**:
A goal published by the server to all Player accounts: deliver a list of Materials and Goods (several kinds, each with a quantity) to the Challenge stock before a deadline. A Challenge is either a Daily challenge or an Event. Accepting one is optional and done City by City: each City has at most one accepted Challenge at a time, and several Cities of a Player account may accept the same Challenge. The player can abandon a City's accepted Challenge: it is closed for good for that City, its Challenge stock is lost and that City cannot accept it again, so it waits for the next one.
_Avoid_: Quest, mission, task

**Challenge name**:
The title of a Challenge, shown in the player's language. A Daily challenge's name is generated from a hook phrase and its main item, picked by keys the server stores, so the same Challenge reads the same for everyone in a given language. An Event can carry a hand-written name, translated FR/EN; the generated name is only its fallback.
_Avoid_: Title, label

**Daily challenge**:
A Challenge renewed every day at 07:00 Paris time by the server, paid in Urbs, published in three variants (easy, medium, hard), with a goal reachable in about 45 minutes of active play.
_Avoid_: Daily quest

**Daily puzzle**:
A puzzle played once a day per Player account, listed at the top of the Events tab of the Market window. Three Daily puzzles are published every day at 07:00 Paris time (easy, medium, hard), the same for every Player; the player picks one and is paid for each difficulty at most once a day, as many Urbs as the active City has Citizens (once for an easy puzzle, twice for a medium one, four times for a hard one), paid to that City. It needs the player to be signed in. A failed or abandoned attempt costs nothing and can be replayed until the next 07:00, the Contraption of an unfinished attempt never being saved. The player runs and resets the Contraption freely before the Aim is reached. Each is always solvable. Solving one counts towards the Medals of its Player account.
_Avoid_: Daily quest, Minigame (a Casino game), Challenge (a delivery goal)

**Part**:
A piece the player places on a Daily puzzle to build a Contraption, taken from a limited set given with the puzzle.
_Avoid_: Item (already Goods and Materials), Fixture (an interior piece)

**Aim**:
What a Daily puzzle asks of the Contraption: deliver the ball to the target, light every candle, flip every switch, or collect every star then reach the exit. An easy puzzle has one Aim, a medium one two, a hard one three. Its elements (target, candles, switches, stars, exit) are fixed on the board and are never Parts.
_Avoid_: Goal (already Challenge), Objective (already the State), Mission

**Contraption**:
The chain of Parts a player assembles to solve a Daily puzzle.
_Avoid_: Machine (already a Farm interior piece)

**Event**:
A Challenge with a start and an end date set by the server, longer than a day, paid in Medals. Distinct from an Annual event, which is calendar-based and involves no server.
_Avoid_: Festival

**Annual event**:
A yearly occasion (Halloween, Winter holidays, Easter, Midsummer, or one of the four seasons) tied to a date of the calendar, during which its Annual event items can be built. The date it is anchored on, in the northern hemisphere, is the same every year, except Easter and Midsummer, which move.
_Avoid_: Season (for the occasion in general), festival, seasonal event

**Annual event window**:
The period during which an Annual event is active: from 21 days before its anchor date to 14 days after it, both days included, judged on the date of the player's device. Windows of different Annual events may overlap.
_Avoid_: Period, duration

**Annual event item**:
A Building that belongs to an Annual event, sold at a high price in Urbs and purely cosmetic. It can only be newly built during its Annual event window; those already placed stay in the city for good, with no end date.
_Avoid_: Seasonal item, limited item

**Challenge stock**:
The units the player has set aside for an accepted Challenge, taken from the Storehouse of the City that accepted it at any time before the deadline, from any source (production, purchase, Trade offer). They are consumed: kept by the Challenge whether it succeeds or fails, and never returned.
_Avoid_: Basket, deposit, contribution

**Medal**:
A permanent distinction earned by completing a Challenge whose reward is a Medal, by reaching cumulative Donation value milestones, by solving 5, 10, 30, 50 or 100 Daily puzzles, or by completing an Achievement category. A Medal belongs to the Player account, not to a City. It is shown in the Social window, on the Player account's own profile and on its Friends'.
_Avoid_: Badge (reserved for the notification counter on a button), trophy. Distinct from an Achievement.

**Achievement category**:
A themed group of Achievements (Social, Transport, Construction…) that together cover one area of the game. It is complete when all its Achievements are, and completing it earns a Medal.
_Avoid_: Chapter, tab

**Achievement**:
A feature of the game that the player has used at least once in a City, such as placing a first Bus line. It is acquired by City and kept in its save, is binary (done or not, no counter), pays no Urbs, and is never taken back, even if the player later demolishes what earned it. Its purpose is to push the player to try every feature. Distinct from a Medal and from a Challenge.
_Avoid_: Trophy, badge, quest, mission

**Hall of fame**:
The public ranking of the ten biggest Cities by Citizens, among the Cities that have a Showcase and whose Player account has a Handle. A Player account can have several Cities in it. Each entry shows the Avatar, the Handle, the City name and the Citizens count of its City. Anyone can consult it.
_Avoid_: Leaderboard, top 10, scoreboard

**Showcase**:
The copy of a City that other players can Visit, one per City. It is kept separate from the Cloud save, which stays private, and is replaced whenever the City is saved online. A City whose player opts it out has no Showcase and is absent from the Hall of fame; the choice is made City by City.
_Avoid_: Public save, snapshot, preview

**Visit**:
Looking around the Showcase of another Player account's City in the game, chosen from the Hall of fame or from a Friend's Cities that have one, read-only: nothing advances, nothing can be built or changed, and the visitor's own city and saves are never touched. Anyone can Visit, including a Player account without email.
_Avoid_: Spectate, preview, load

**Back office**:
The local tool, never deployed, with which an Admin lists Player accounts, moderates them and inspects their Cloud saves and reads the Preferences kept in their latest ones. It runs only on the Admin's machine and acts with the service key of the Supabase project it is pointed at.
_Avoid_: Admin panel, dashboard, console

**Bug report**:
A message from a Player account with an attached email to the Admin, signalling a defect of the game. It carries a description, optional Report attachments and the technical context of the moment (game version, device, recent errors). At most five a day per Player account.
_Avoid_: Ticket, feedback, issue

**Report reply**:
A plain-text note, 500 characters at most, added to a Bug report by its author or by the Admin, read in the game under the player's reports. Replies are open until the Bug report is marked resolved, and do not count in the daily limit of Bug reports.
_Avoid_: Answer, comment

**Report attachment**:
A capture of the screen (the map alone or the whole screen with the interface), a copy of the open City, or both, that the player chooses to join to a Bug report after seeing what will be sent.
_Avoid_: File, upload

**Camera pose**:
The position, zoom, rotation and Level of the view on the map. A Bug report records it so the Admin can open the reported City at the same place.
_Avoid_: Viewport, view state

**Admin**:
The person who runs the Back office. Not a Player account and never visible to players.
_Avoid_: Moderator, operator

**Command gateway**:
The single module that applies a Command to the live game and owns all its consequences: the read-only guard, the toast of an error or an event, the effects bound to an event type (harvest, Casino rounds), the end-of-Tutorial notice and the replacement of the game state. The player, a Trade and a Challenge all reach the game through it.
_Avoid_: Dispatcher, command bus, game service

**Codex**:
The in-game reference window: one entry per Building, road, water construction and Crop, with its levels, plus rule pages on the game's systems. Some of its figures reflect the current city.
_Avoid_: Encyclopedia, wiki, help

**Guide**:
The public website, readable without playing, that presents every Codex entry and page and explains the game's mechanics. Its figures come from the game's definitions, never from a player's city.
_Avoid_: Docs, documentation, manual, wiki

## Relationships

- Politics (Council, Approval, Objectives, Grants, Petitions) exists only once a Town hall is built and only from Easy Difficulty. Under Cozy there is none, and cities saved before it stay untouched.
- The outcome of a Council vote is deterministic and forecast by Faction before the Ordinance is proposed: there is no luck and no buying of votes. A rejected Ordinance can be proposed again after a delay.
- Only the adoption of an Ordinance goes through the Council. The Mayor repeals it freely, without a vote, at a small loss of Approval if it was popular. An adopted Ordinance costs a daily upkeep in Urbs.
- A Codex page, linked from the Town hall panel like the Waste page is from Waste facilities, details every rule of the politics. The Politics window summarises the current state and links to that page; it does not repeat the rules.
- A Grant is fixed on Easy and Medium and modulated by the Approval on Hard only.
- The Approval stays between 0 and 100. Each game day it moves toward the Citizen-weighted mean Well-being; the Mayor's decisions (an Ordinance adopted or repealed, a Petition handled, a Demonstration) add one-off shocks that fade.
- The politics of a city is saved as its own block, absent in cities saved before it. Its draws (the Election, the generation of Petitions) use their own stream of the game's Seed.
- Time skip and Catch-up replay the politics in full: Petitions escalate, Elections take place, Objectives are judged, and a summary is shown on return. An Adaptation period follows its first activation, with no Demonstration and no Approval penalty.
- The launch Ordinances rest on existing systems only: Tax level (3 levels), Waste sorting, Green belt, subsidised public transit, energy saving, Office relief, Cultural festival. The launch Objectives are a Vital Need level threshold, full Waste coverage, Congestion under a threshold, a Green space share and Citizens milestones.
- From Easy Difficulty: Council, Ordinances, Objectives and Grants, with Petitions and Support informative only. From Medium: Demonstrations and the Election. On Hard the Approval also weighs on the Grants and on the Council's goodwill.
- A Command from the player, a Trade or a Challenge reaches the game through the Command gateway: the same read-only guard, toasts and event effects.
- A Trade offer is sent from the open City and accepted into the City open at the time of acceptance.
- An accepted Challenge belongs to the City that accepted it.
- What a Trade offer pays or returns (the payment, a refused or expired Lot or price) goes back to the City it left, claimed when that City is next opened.
- Deleting a City is refused while it has an open Trade offer, a waiting Shipment, sent or received, or an accepted Challenge.
- Exporting saves the open City to a file; importing a file always creates a new City, refused when the Player account already has three.
- A City's first Showcase publication enters the Hall of fame at 500 Citizens at most and climbs under the same growth cap as any later one, so importing an edited file cannot enter the ranking at an arbitrary value.
- A Shipment carries no Urbs, Seed packs or buildings. A sending City has at most 5 Shipments waiting, and a Player account sends at most 30 per day.
- A Trade offer can only be accepted if the recipient's Storehouse compartment has room for the lot and their Urbs cover the price.
- Blocking a Friend closes their conversation and returns any open Trade offer between them.
- A Cloud save never replaces the local save without the player's consent when a Save conflict exists.
- A Daily challenge pays twice the sum of the values of the items of its goal in Urbs, only if the Challenge stock is complete before the deadline (judged by the server clock, online); otherwise the stock is lost.
- While a City has an accepted and unfinished Challenge, a Time skip is refused in that City. Catch-up still applies.
- A Casino is a Leisure building, never a Public facility.
- A Venue is distinct from a Casino and a Shop: Minigames and Stakes belong to the Casino only.
- A breakdown of a Fixture is drawn from the Venue's own stream of the game's Seed, so reloading never dodges it.
- A Venue is simulated in aggregate per game tick, collected by hand like Tax, and replayed by Catch-up.
- A Factory interior is a Factory's interior, not a Venue: Minigames, Stakes, Takings, Visitors, Rank and events do not apply to it.
- A Factory interior is optional: a Factory with no Fixtures produces as before, and the bonus never lowers the production a Factory has by Tier.
- A Factory interior is simulated in aggregate, saved as its list of Fixtures and replayed by Catch-up like a Venue. Its Links are rebuilt from the grid, never saved.
- A breakdown of a Gear or Pipe unlinks the Machines downstream of it; the Repair is paid in Urbs, by the player or by a Technician.
- A Pleasure boat is a Leisure building and a Casino boat is a Casino, both hosted by a Boat on a Water tile.
- Removing a Water tile that carries a Bridge, a Desert island or a Sea fort, a Marina that holds Boats, or a Water tile that would cut a Boat off its Marina or Pirate cove is refused. A Water tile that carries a Boat can be removed: the Boat moves to the nearest free tile of the water of its Marina or Pirate cove and stays attached to it; with no free tile left, the removal is refused.
- Removing a Water tile, or laying a Desert island or a Sea fort, that would cut Stands off their Pirate cove or leave too few navigable Water tiles for the Pirate ships on them is refused.
- A Bridge is part of the graph of its Carrier: Commute, Congestion and Pedestrian paths use a Road Bridge like any Road. Bridge openings lower the capacity of a Bridge over Water in proportion to the Boats that can reach it.
- A Bridge over infrastructure does not connect to the networks beneath it. It has no side exit, no stop, station, Crossing or building access on its span or ramps, and its Sidewalks join those of the Road that extends it.
- A Road Bridge over infrastructure has one Road tier for its three parts, starting at the lower tier of its two ends, upgraded as a whole and capped like a Road. A BRT Bridge has no tier.
- A Footbridge joins the Pedestrian path network only. Each corridor reaches a Sidewalk or a Pedestrian way next to it along the Footbridge axis, never sideways; the walk from one corridor to the other costs span + 3 and counts no Crossing. Neither the corridors, the stairs nor the deck give access to a building.
- A Bridge over infrastructure can be moved or turned for free: it is lifted and placed again with its own length, Carrier and tier, under the same rules as a new Bridge. A Bridge over Water cannot be moved.
- Demolishing the last infrastructure tile under a Bridge span (under the deck, for a Footbridge) is refused. A new network may be built under an existing Bridge span only across it.
- A Pedestrian way joins the Pedestrian path network but not the Road or BRT networks. Homes, Schools, Shops, the Town hall, Basketball courts and Five-a-side pitches can use it as their only access; other buildings still require their existing access modes.
- A Pedestrian path uses the shortest route through the combined Sidewalk and Pedestrian way network. It crosses Roads only at a Crossing or around a dead end, and only the Crossings it uses reduce Road capacity.
- A building touching both a Road and a BRT corridor keeps the Road as its primary access, and its front faces the Road.
- Removing the last access of a building, Road or BRT corridor, is refused.
- Service vehicles stay on the network of their facility and never switch between Road and BRT corridor.
- Waste is a Service category: missing Waste coverage lowers Well-being, can block Home Tier upgrades, feeds the Vital Need level and is sanctioned from Easy Difficulty. A city already past 1000 Citizens gets an Adaptation period before Waste counts.
- A Mound works if it or a Mound adjacent to it touches a Road, or if their group touches a Pedestrian path network that reaches a Road. Incinerator and Recycling plant need their own Road.
- A Mound has two distances: the Collection distance along the route to the Homes it serves, and the Odor radius around it.
- A Casino is shed first when electricity falls short, before Homes, except during an Adaptation period. A Casino boat is never shed: it uses no power.
- A Minigame round of chance draws from the game's Seed; its outcome is fixed when the Stake is debited.
- A blockmatch round pays by stars on top of the returned Stake: none loses the Stake, 1 star wins 25% of it, 2 stars 50%, 3 stars 100%.

- The "Annual events" build section is shown only while at least one Annual event window is open, and groups its Annual event items by Annual event. The player can dismiss the notice of an Annual event once per year.
- An Annual event item has no Citizens threshold, no Build limit and no Escalating price, and it is never Retired when its window closes.

- A Replan starts from City management, Cities, on the row of the open City, and is refused during a Challenge, the Tutorial or a Save conflict. The window closes and the player draws a rectangle (two opposite corners); what it touches on every Level goes into the Stash, each object whole (id, Tier, interior, Boat, Club), a Building or Bridge that the rectangle only touches included, and the Boats of a lifted Marina or Pirate cove and the Stands of a lifted Pirate cove with it. A rectangle that holds nothing is refused. The Parcels never change. Transit lines stay: only the references to the stops that went into the Stash are taken out, and a line left with fewer than two stops goes, its vehicles unassigned. Cancel brings back everything, lines included.
- The game stands still during a Replan, with no Catch-up for its duration. It costs no Urbs and leaves Build limits and Escalating prices as they were. The only way to earn Urbs is to drop a group of the Stash, which pays back its initial price with its Tiers and options; Cancel takes those Urbs back.
- A Replan survives closing the game, can be cancelled to restore the layout it started from, and ends only when the Stash is empty. It then lists the Buildings with no Road, BRT corridor or Pedestrian way in front of them, and the Transit lines that lost a stop, without blocking.
- The Showcase of a City in Replan stays the last complete layout until the Replan ends.

## Naming rules

- Common words are kept for Materials and Goods; invention is reserved for brand-like terms (game name, currency, market).
- No trademarked terms from other games in code, docs or UI.
- Code identifiers and this glossary are in English; UI strings are translated FR/EN. The game name and the currency name are identical in both languages.

**Promo scene**:
A filmed sequence of the game, written as a TypeScript file in `scripts/promo/scenarios/` (`scene(name, options, play)`) and played by the promo engine in a headed browser at `?promo`. It starts from a saved City (`state`), may pin the language and the Cycle hour, and ends in its own video; a **Promo scenario** chains scenes into one MP4. A scene whose content has not changed is not filmed again.
