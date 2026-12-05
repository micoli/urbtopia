import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createStore } from 'zustand/vanilla';
import { newGame, TUTORIAL_STEPS, type GameState } from '../core';
import type { GameStore } from '../store/gameStore';
import type { ReadOnlyStore } from '../store/readOnlyStore';
import { BETA_METRICS_STORAGE_KEY, readBetaRecord } from './betaCohort';
import { installBetaMetrics, isBetaMetricsAllowed } from './betaMetrics';

class MemoryStorage implements Storage {
  private readonly items = new Map<string, string>();
  get length() { return this.items.size; }
  clear() { this.items.clear(); }
  getItem(key: string) { return this.items.get(key) ?? null; }
  key(index: number) { return [...this.items.keys()][index] ?? null; }
  removeItem(key: string) { this.items.delete(key); }
  setItem(key: string, value: string) { this.items.set(key, value); }
}

const storage = new MemoryStorage();
const page = { visibilityState: 'visible' as DocumentVisibilityState, addEventListener: () => {}, removeEventListener: () => {} };
const DAY_ONE = Date.UTC(2026, 11, 5, 10);
const fresh = () => newGame({ now: DAY_ONE, tutorial: true, seed: 'beta' });
const played = () => newGame({ now: DAY_ONE, tutorial: false, seed: 'beta' });

function setUp(initial: GameState) {
  const game = createStore<Pick<GameStore, 'state' | 'lastChange'>>(() => ({ state: initial, lastChange: 'reset' }));
  const readOnly = createStore<Pick<ReadOnlyStore, 'readOnly'>>(() => ({ readOnly: false }));
  const report = vi.fn();
  let now = DAY_ONE;
  const install = () => installBetaMetrics({ game: game as never, readOnly: readOnly as never, report, clock: () => now, storage, page });
  const change = (state: GameState, lastChange: GameStore['lastChange'] = 'command') => game.setState({ state, lastChange });
  const milestones = () => report.mock.calls.filter(([name]) => name === 'beta_milestone').map(([, attributes]) => attributes.milestone);
  return { game, readOnly, report, install, change, milestones, setNow: (value: number) => { now = value; } };
}

describe('installBetaMetrics', () => {
  beforeEach(() => storage.clear());

  it('starts the cohort of a fresh game and counts the day once', () => {
    const { install, report, setNow } = setUp(fresh());
    install();
    install();
    expect(report).toHaveBeenCalledExactlyOnceWith('beta_active_day', { cohort_day: '2026-12-05', cohort_week: '2026-W49', day_offset: '0' });
    setNow(DAY_ONE + 86_400_000);
    report.mockClear();
    install();
    expect(report).toHaveBeenCalledExactlyOnceWith('beta_active_day', { cohort_day: '2026-12-05', cohort_week: '2026-W49', day_offset: '1' });
  });

  it('sends each milestone once per device', () => {
    const { install, change, milestones } = setUp(fresh());
    install();
    const second = { ...fresh(), tutorial: TUTORIAL_STEPS[1] ?? null };
    change(second);
    change({ ...second, lastSeen: second.lastSeen + 1 });
    change({ ...fresh(), tutorial: null }, 'command');
    expect(milestones()).toEqual(['tutorial-step-1', 'tutorial-step-2', 'tutorial-skipped-2']);
  });

  it('records without sending what a played City reached before the metrics', () => {
    const { install, change, milestones } = setUp(played());
    install();
    change({ ...played(), achievements: ['production.firstProduction'] });
    expect(readBetaRecord(storage)?.cohortDay).toBe('legacy');
    expect(milestones()).toEqual(['first-production']);
  });

  it('turns a new device into legacy when a City played elsewhere replaces its first game', () => {
    const { install, change, milestones } = setUp(fresh());
    install();
    change({ ...fresh(), lastSeen: DAY_ONE + 1 }, 'tick');
    change(played(), 'reset');
    expect(readBetaRecord(storage)?.cohortDay).toBe('legacy');
    expect(milestones()).toEqual(['tutorial-step-1']);
  });

  it('sends nothing while read-only', () => {
    const { install, change, readOnly, report } = setUp(fresh());
    readOnly.setState({ readOnly: true });
    install();
    change({ ...played(), achievements: ['social.visit'] });
    expect(report).not.toHaveBeenCalled();
    expect(storage.getItem(BETA_METRICS_STORAGE_KEY)).not.toBeNull();
  });
});

describe('isBetaMetricsAllowed', () => {
  it('is off for tests, promo videos, local accounts and the back office', () => {
    expect(isBetaMetricsAllowed('')).toBe(true);
    for (const search of ['?e2e', '?promo', '?local-auth=a@b.c', '?from-back-office']) expect(isBetaMetricsAllowed(search)).toBe(false);
  });
});
