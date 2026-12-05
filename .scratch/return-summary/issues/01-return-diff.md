# Pure diff of a Catch-up

Status: done - vitest, tsc and biome pass; dialog checked in the browser (opened from the console)
Blocked by: none
Spec: ../spec.md

## What to build

A pure function taking the state before and after Catch-up and returning the lines of the Return summary, plus the hook that keeps the "before" state where Catch-up runs (`src/core/engine/advance.ts`, `src/store/catchUpInChunks.ts`).

## Acceptance criteria

- [x] Unit tests for each line, including the 48-hour cap and an empty result.
- [x] Catch-up in chunks produces one summary, not one per chunk.
