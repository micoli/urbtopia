# A Friend request can come from the Hall of fame

Accepted. Amends [ADR 0025](0025-trade-escrow-trusts-the-client.md). [ADR 0030](0030-groups-have-no-invitation-link.md) stays valid: there is still no invitation link or code.

Finding a player required knowing their exact email. A Friend request can now also be sent to the owner of a City met in the Hall of fame, from its row or during the Visit. The recipient still has to accept. A setting of the Player account, on by default and independent of being findable by email, refuses these requests.

## Considered options

- **Personal friend link**: rejected. It is a secret to generate, expire, revoke and rate-limit, and a forwarded link reaches people its owner never chose.
- **Short friend code**: rejected, for the same states plus guessing.
- **A button in the Hall of fame**: chosen. It needs no secret and only reaches players who published a City and kept the setting on.

## Consequences

- Strangers can now become Friends. ADR 0025 accepted unverified Trade offers because a modified client could only cheat people who knew its owner. That argument no longer holds: an accepted stranger can offer, for a price, a Lot that never existed. We accept it, with acceptance of the request, the setting and Block as the only protections, and no server-side check of stocks.
- Only the ten Cities of the Hall of fame are reachable this way. Other players are still found by exact email.
- Players already ranked start receiving requests without having asked for them.
