# City share link: show one's City outside the game

Status: needs-triage
Source: engagement proposals before the open beta (2026-12-05).

## Problem

Showcase and Visit exist (`src/showcase`), but only reach Friends and the Hall of fame, inside the game. A player proud of their City has nothing to post elsewhere, while every share could bring a new player.

## Existing

- One Showcase per City, replaced at each online save; opt-out City by City (`urb_hall_of_fame_opt_outs`).
- Read-only Visit (`VisitController`).
- Showcase RPCs are refused to `anon`.

## Proposed decisions

- **Share button** on one's own City: builds an image card (screenshot of the scene, City name, Handle, Citizens, number of Medals, game logo) and a link `/?visit=<cityId>`.
- **Sharing:** Web Share API with the image when the device offers it (phones), otherwise copy the link and download the image.
- **The link** opens the game straight into a read-only Visit of that Showcase, with a banner "Build your own city" that leads to the visitor's own City, or to a new game for a first-time visitor.
- **Public read:** a new RPC `urb_public_showcase(city_id)` granted to `anon`, returning the Showcase only when the City is not opted out. An opted-out City has its Share button disabled, with the reason.
- **Metrics:** milestones `city-shared` and `visit-from-link` (see [beta-metrics](../beta-metrics/spec.md)).

## Open questions

- Link previews (Open Graph) stay generic without a server rendering them per City: acceptable for the first version?
- Should a visit through a link create the visitor's Player account at once, or only when they start playing? Proposed: only when they play.

## Out of scope

Per-City Open Graph image, video clips, embedding a City in another site.
