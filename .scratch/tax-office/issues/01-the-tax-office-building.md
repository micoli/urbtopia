# The Tax office building

Status: resolved
Spec: ../spec.md

## What to build

The Tax office as a building the player can place once, with its Tiers and its power draw. It does nothing yet.

## Acceptance criteria

- [x] A building definition `taxOffice` (`unique: true`, like `townHall`), unlocked at 800 Citizens, base cost 2 500 Urbs, 5 Tiers with upgrade costs in data, a placeholder model, `requiresRoad`.
- [x] A second one cannot be built; the Build menu says why.
- [x] It consumes power like the other buildings and shows as unpowered without it.
- [x] Side panel with its Tier and the Tier upgrade.
- [x] Texts in English and French ("Tax office" / "Hôtel des impôts").
