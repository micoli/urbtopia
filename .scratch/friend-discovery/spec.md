# Friend discovery: requests from the Hall of fame, visits of Friends

Status: ready-for-agent
Source: [multiplayer research](../../docs/research/multiplayer.md), step 2, as narrowed in a grilling session. Delivered before [social-inbox](../social-inbox/spec.md).

## Problem

A player can only be added by exact email, and a Friend's row gives no way to see their Cities. Nobody uses multiplayer yet, so meeting is the first thing to fix.

## Decisions

Vocabulary (Friend request, Visit) in `CONTEXT.md`; the model in [ADR 0100](../../docs/adr/0100-a-friend-request-can-come-from-the-hall-of-fame.md).

- **Request from the Hall of fame.** A button on each Hall of fame row and in the Visit of a City reached from it. The recipient accepts or ignores as for any Friend request.
- **Button state.** Absent for a Friend and for a player who refuses these requests. "Request sent" when a request is already outgoing, and after sending, whatever the server did with it.
- **Setting.** In Social, Profile: "Receive friend requests from the Hall of fame", on by default, independent of "findable by email".
- **Server rules.** The RPC accepts a target only if it has a City in the caller's Hall of fame and has the setting on; otherwise it returns without effect and without saying why. Block applies. The request counts in the existing caps (20 outgoing, 50 Friends), with no quota of its own.
- **Missing email or Handle.** The button stays visible, says what is missing, opens the setup, then comes back and offers the same request.
- **A Friend's Cities.** A "Cities" button on the Friend row lists the Cities that have a Showcase: City name, Citizens, date of the copy; "No published city" otherwise. The per-City opt-out hides a City from the Hall of fame and from Friends alike.
- **Return.** Leaving a Visit started from that list comes back to the list; a "Back to my city" action stays reachable during the Visit.
- Server writes through `urb_`-prefixed RPC (ADR 0015), polling per ADR 0026, FR/EN strings, one React component per file.

## Out of scope

Invitation link or code, invitation email, reaction after a Visit, cities to discover beyond the Hall of fame, renaming the Social entry, any server-side check of stocks, usage metrics.
