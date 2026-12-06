import { GAME_CONFIG } from '../core';
import { measureTick } from '../monitoring/gameMetrics';
import { gameStore, type createGameStore } from './gameStore';
import { canSummarizeReturn, returnSummaryStore, type ReturnSummary } from './returnSummaryStore';
import { achievementToast, toastStore } from './toastStore';

type GameStoreApi = ReturnType<typeof createGameStore>;

const CHUNK_MS = 60 * 60 * 1000;

let running = false;

const nextFrame = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

// Replays a long absence one hour at a time and gives the browser back between hours, so the page keeps answering taps.
// Short gaps (the one-second tick) go straight through. A tick that arrives while a replay runs is dropped: the replay reaches `now` itself.
export async function catchUpInChunks(now: number, store: GameStoreApi = gameStore): Promise<void> {
  if (running) return;
  if (store.getState().paused) return measureTick(() => store.getState().tick(now));
  const gap = now - store.getState().state.lastSeen;
  if (gap <= CHUNK_MS) return measureTick(() => store.getState().tick(now));

  running = true;
  const before = store.getState().state;
  const known = new Set(before.achievements);
  try {
    const replayUntil = store.getState().state.lastSeen + Math.min(gap, GAME_CONFIG.offlineCapMs);
    while (!store.getState().paused && store.getState().state.lastSeen < replayUntil) {
      store.getState().tick(Math.min(store.getState().state.lastSeen + CHUNK_MS, replayUntil));
      await nextFrame();
    }
    if (!store.getState().paused && gap > GAME_CONFIG.offlineCapMs) store.getState().forfeitOffline(now);
    const after = store.getState().state;
    const earned = (after.achievements ?? []).filter((id) => !known.has(id));
    if (canSummarizeReturn(after)) return summarizeReturn({ before, after, awayMs: gap, forfeitedMs: Math.max(0, gap - GAME_CONFIG.offlineCapMs), achievements: earned });
    if (earned.length > 0) toastStore.getState().showText(achievementToast(earned), undefined, 'trophy');
  } finally {
    running = false;
  }
}

// The Return summary says at once what the hour-by-hour replay announced in passing: its toasts give way to it.
function summarizeReturn(summary: ReturnSummary) {
  toastStore.getState().dismiss();
  returnSummaryStore.getState().open(summary);
}
