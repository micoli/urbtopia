# Return summary: what happened while the player was away

Status: done - see issues 01 and 02
Source: engagement proposals before the open beta (2026-12-05).

## Problem

Catch-up replays up to 48 game hours when a City reopens. Only politics shows a summary on return (`src/ui/politics/PoliticsSummary.tsx`). Everything else changes silently: the player finds a different city with no account of what happened, at the very moment that should reward coming back.

## Proposed decisions

- **When.** One Return summary after a Catch-up of at least one game hour. Not under `?e2e`, not during a Visit, not before the end of the Tutorial.
- **Content**, one line per subject, each leading straight to it, empty lines hidden:
  - Tax waiting to be collected and Venue takings;
  - finished productions waiting to be collected, harvests ready;
  - change in Citizens and Well-being;
  - politics: the current politics summary becomes a section of this one;
  - Inbox: number of offers, claims and Friend requests waiting;
  - time lost when the absence was longer than 48 hours ("your city stood still after 48 hours").
- **Computed** by a pure function comparing the state before and after Catch-up; unit tested.
- **Order with other windows**: after the save conflict and the sign-in prompt, before the What's new window (same rule as `ReleaseNotes.tsx`).
- Vocabulary: add **Return summary** to `CONTEXT.md`. FR/EN strings, one React component per file, `Dialog` (Radix).

## Open questions

- Threshold: one game hour, or more so that a short break shows nothing?
- A "Collect all" button in the summary, or only links? Proposed: only links in the first version.

## Out of scope

Notifications outside the game (see [web-push-reminders](../web-push-reminders/spec.md)), changes to Catch-up itself.

## Comments

Implemented 2026-12-05:
- The politics summary of the Town hall stays in the Politics window: on return, politics shows as one line (number of new journal entries) leading to that window, and the `event.politicsDigest` toast gives way to the summary.
- Well-being change is not shown: no single city figure to compare.
- Threshold: the one-hour chunk of `catchUpInChunks`; links only, no "Collect all".
- A summary with no line and nothing in Social is dropped, so the news can open.
