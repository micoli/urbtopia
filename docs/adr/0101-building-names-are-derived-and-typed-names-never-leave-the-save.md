# Building names are derived, and typed names never reach the Showcase

Accepted. Extends [ADR 0033](0033-wild-land-scenery-derived-and-never-saved.md) in spirit: what can be derived is not saved.

Lists of Homes, Offices and other Buildings told them apart by coordinates only. Every Building except nature and decorations now has a Building name. A generated one (a prefix for its family and a complement, "Résidence des Tilleuls") is derived from the City's Seed and the Building's id, translated FR/EN, and never saved. Only a name typed by the player is saved, and it is removed from the copy published as the Showcase, Stop names included.

## Considered options

- **Optional names with no generated one**: rejected. Few players would name ten Homes by hand, so the lists would stay unreadable.
- **A free name picked at construction and saved**: rejected. It avoids duplicates, but needs a migration for existing Cities and freezes a choice in the save.
- **Typed names visible during a Visit**: rejected. It exposes free text to strangers and calls for moderation.

## Consequences

- Two Buildings can bear the same name. Coordinates and the Compass direction tell them apart, so they stay next to the name.
- Changing the list of complements, its order or its length renames the Buildings that have no typed name.
- Visitors see generated names. A Showcase published before this change keeps its Stop names until its City is next saved online.
