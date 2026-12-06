import { describe, expect, it, vi } from 'vitest';
import { advance, GAME_CONFIG } from '../core';
import { buildIdealCity } from '../saves/idealCity';
import { catchUpInChunks } from './catchUpInChunks';
import { createGameStore } from './gameStore';
import { readOnlyStore } from './readOnlyStore';
import { returnSummaryStore } from './returnSummaryStore';
import { toastStore } from './toastStore';

vi.hoisted(() => vi.stubGlobal('window', { location: { search: '' } }));

const HOUR_MS = 3_600_000;

function earnTwoAchievements(store: ReturnType<typeof createGameStore>, start: number) {
  vi.spyOn(store.getState(), 'tick').mockImplementation((now) => {
    const state = store.getState().state;
    store.setState({ state: { ...state, lastSeen: now, achievements: [...(state.achievements ?? []), ...(state.lastSeen === start ? ['transport.bridge', 'transport.busLine'] : [])] } });
  });
}

describe('catchUpInChunks', () => {
  it('reaches the same city as one replay of the same absence', async () => {
    const city = buildIdealCity();
    const now = city.lastSeen + 5 * HOUR_MS;
    const store = createGameStore(city);
    await catchUpInChunks(now, store);
    const whole = advance(city, now).state;
    expect(store.getState().state.lastSeen).toBeGreaterThanOrEqual(now);
    expect(store.getState().state.urbs).toBeCloseTo(whole.urbs, -2);
  });

  it('gives the browser back between hours', async () => {
    const city = buildIdealCity();
    const store = createGameStore(city);
    let ticks = 0;
    const timer = setInterval(() => { ticks += 1; }, 0);
    await catchUpInChunks(city.lastSeen + 4 * HOUR_MS, store);
    clearInterval(timer);
    expect(ticks).toBeGreaterThan(0);
  });

  it('forfeits what lies beyond the offline cap, as one replay does', async () => {
    const city = buildIdealCity();
    const now = city.lastSeen + GAME_CONFIG.offlineCapMs + 6 * HOUR_MS;
    const store = createGameStore(city);
    await catchUpInChunks(now, store);
    const whole = advance(city, now).state;
    expect(store.getState().state.timeOffset).toBe(whole.timeOffset);
    expect(store.getState().state.urbs).toBeCloseTo(whole.urbs, -2);
  }, 120000);

  it('ignores a call while a replay runs', async () => {
    const city = buildIdealCity();
    const now = city.lastSeen + 3 * HOUR_MS;
    const store = createGameStore(city);
    const first = catchUpInChunks(now, store);
    await catchUpInChunks(now, store);
    await first;
    expect(store.getState().state.lastSeen).toBeGreaterThanOrEqual(now);
  });

  it('opens the Return summary with the Achievements earned during the absence', async () => {
    const city = buildIdealCity();
    const store = createGameStore(city);
    earnTwoAchievements(store, city.lastSeen);
    await catchUpInChunks(city.lastSeen + 4 * HOUR_MS, store);
    const summary = returnSummaryStore.getState().summary;
    expect(summary?.achievements).toEqual(['transport.bridge', 'transport.busLine']);
    expect(summary?.awayMs).toBe(4 * HOUR_MS);
    expect(summary?.before).toBe(city);
    expect(toastStore.getState().text).toBeNull();
    returnSummaryStore.getState().close();
  });

  it('lists the Achievements in one toast when no Return summary may open', async () => {
    const city = buildIdealCity();
    const store = createGameStore(city);
    earnTwoAchievements(store, city.lastSeen);
    readOnlyStore.getState().set(true);
    await catchUpInChunks(city.lastSeen + 4 * HOUR_MS, store);
    readOnlyStore.getState().set(false);
    expect(returnSummaryStore.getState().summary).toBeNull();
    expect(toastStore.getState().text).toBe('2 Achievements unlocked');
  });
});
