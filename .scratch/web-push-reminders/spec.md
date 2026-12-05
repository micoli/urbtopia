# Web push reminders

Status: needs-triage
Source: engagement proposals before the open beta (2026-12-05).

## Problem

Catch-up stops at 48 game hours (`GAME_CONFIG.offlineCapMs`). A player away longer loses time and, more often, the habit of playing. The game has no way to reach a player outside the tab, although it is already a PWA with a service worker (`src/pwa`).

## Proposed decisions

- **Opt-in only**, asked after a meaningful moment (from the Return summary, or after the first long production), never on load. A setting with one switch per kind.
- **Kinds:**
  - the city is about to stand still: 40 hours after the last session, "your city stands still in 8 hours";
  - Daily puzzles published at 07:00;
  - an accepted Challenge ending in less than 24 hours;
  - Trade offer or Friend request received.
- **Limits:** one notification per day and per Player account at most, none between 21:00 and 09:00 in the player's time zone.
- **Delivery:** Web Push with VAPID keys. Table `urb_push_subscriptions` (one per device), table of due reminders written by the client at each save (for example last session + 40 h). A Supabase Edge Function run by `pg_cron` every 15 minutes sends what is due. A subscription answering 410 Gone is deleted, and so is one whose device signs out or turns the setting off.
- **Service worker:** handles `push` and `notificationclick`, which opens or focuses the game on the subject.
- **iOS:** only for the PWA installed on the home screen (iOS 16.4+); the setting explains it and offers installation through `useInstallPrompt`.
- Texts in the language of the Player account.

## Open questions

- Is a "production finished" reminder worth it? Productions last game hours, that is real hours: probably too frequent.
- Where the VAPID private key lives (Supabase secret) and who rotates it.

## Out of scope

Email, SMS, native apps, marketing messages.
