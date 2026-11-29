# The Tax office building

Status: ready-for-agent
Spec: ../spec.md

## What to build

The Tax office as a building the player can place once, with its Tiers and its power draw. It does nothing yet.

## Acceptance criteria

- [ ] A building definition `taxOffice` (`unique: true`, like `townHall`), unlocked at 800 Citizens, base cost 2 500 Urbs, 5 Tiers with upgrade costs in data, a placeholder model, `requiresRoad`.
- [ ] A second one cannot be built; the Build menu says why.
- [ ] It consumes power like the other buildings and shows as unpowered without it.
- [ ] Side panel with its Tier and the Tier upgrade.
- [ ] Texts in English and French ("Tax office" / "Hôtel des impôts").
