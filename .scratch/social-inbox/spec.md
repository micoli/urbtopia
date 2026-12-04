# Social inbox: what waits for the player

Status: ready-for-human - implemented; see issue 03
Source: [multiplayer research](../../docs/research/multiplayer.md), step 1, as narrowed in a grilling session. Delivered after [friend-discovery](../friend-discovery/spec.md).

## Problem

The Social badge is a bare sum: the player has to open each tab to learn what waits and where.

## Decisions

Vocabulary (Inbox) in `CONTEXT.md`.

- **A fifth tab, first**: Inbox ("À traiter" in French). The four other tabs stay. No home screen and no "to discover" section.
- **Content.** Friend requests received, Conversations and Groups with unread messages, Trade offers received and open, payments and Lots to claim. No Challenge, Daily puzzle or Shipment.
- **Lines.** Everything is listed, one line per subject, each leading straight to it. Order: offers by earliest expiry, then claims, then Friend requests, then conversations by latest message.
- **Badge and opening.** The HUD Social badge keeps today's total, claims owed to closed Cities included. Social opens on Inbox when it holds something, else on Friends.
- **Offer line.** Lot, price, time left, receiving City (the open one), Accept and Decline in place. When blocked, the missing storage room or Urbs.
- **Choose another City.** Lists the other Cities, opens the chosen one, then reopens Inbox on the same offer. Room in closed Cities is not checked beforehand.
- **Claim elsewhere.** "Claim by opening <City>", with a button that opens it, and the claim deadline when there is one.
- **Named states** on offers: "Waiting for <Handle>", "Delivered to <City>", "Claim by opening <City>".
- **Offline.** The last known list, actions disabled with the reason; refreshed by the existing polling (ADR 0026) after reconnection.
- FR/EN strings, one React component per file.

## Out of scope

Renaming the Social entry, group project, supply requests, new notifications or Realtime, usage metrics.
