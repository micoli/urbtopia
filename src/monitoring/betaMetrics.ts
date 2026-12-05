import type { StoreApi } from 'zustand/vanilla';
import type { GameState } from '../core';
import { isE2eRequested } from '../store/e2eFlag';
import type { GameStore } from '../store/gameStore';
import type { ReadOnlyStore } from '../store/readOnlyStore';
import { cohortAttributes, LEGACY_COHORT, parisDay, readBetaRecord, writeBetaRecord, type BetaRecord } from './betaCohort';
import { isFreshGame, milestonesOf, tutorialEndMilestone } from './betaMilestones';
import { sentryCountReporter, type CountReporter } from './displaySettingsMetrics';

const FIRST_STEP = 'tutorial-step-1';

export interface BetaMetricsDeps {
  game: Pick<StoreApi<GameStore>, 'getState' | 'subscribe'>;
  readOnly: Pick<StoreApi<ReadOnlyStore>, 'getState'>;
  report?: CountReporter;
  clock?: () => number;
  storage?: Storage;
  page?: Pick<Document, 'visibilityState' | 'addEventListener' | 'removeEventListener'>;
}

export function isBetaMetricsAllowed(search: string): boolean {
  const params = new URLSearchParams(search);
  return !isE2eRequested(search) && !params.has('local-auth') && !params.has('from-back-office');
}

// A device that already holds a played City has no known cohort: what it reached before is recorded, not sent.
function legacyRecord(state: GameState): BetaRecord {
  return { cohortDay: LEGACY_COHORT, lastActiveDay: null, milestones: milestonesOf(state) };
}

const hasNoProgress = (record: BetaRecord) => record.cohortDay !== LEGACY_COHORT && record.milestones.every((milestone) => milestone === FIRST_STEP);

function firstRecord(state: GameState, today: string): BetaRecord {
  return isFreshGame(state) ? { cohortDay: today, lastActiveDay: null, milestones: [] } : legacyRecord(state);
}

// `beta_active_day` counts each device once per Paris day; `beta_milestone` counts each device once per milestone.
export function installBetaMetrics({ game, readOnly, report = sentryCountReporter, clock = Date.now, storage = localStorage, page = document }: BetaMetricsDeps): () => void {
  let record = readBetaRecord(storage) ?? firstRecord(game.getState().state, parisDay(clock()));
  writeBetaRecord(record, storage);

  const save = (next: BetaRecord) => {
    record = next;
    writeBetaRecord(record, storage);
  };

  const markActiveDay = () => {
    if (readOnly.getState().readOnly) return;
    record = readBetaRecord(storage) ?? record;
    const day = parisDay(clock());
    if (record.lastActiveDay === day) return;
    save({ ...record, lastActiveDay: day });
    report('beta_active_day', cohortAttributes(record, day));
  };

  const sendMilestones = (milestones: readonly string[]) => {
    record = readBetaRecord(storage) ?? record;
    const fresh = [...new Set(milestones)].filter((milestone) => !record.milestones.includes(milestone));
    if (fresh.length === 0) return;
    save({ ...record, milestones: [...record.milestones, ...fresh] });
    const attributes = cohortAttributes(record, parisDay(clock()));
    for (const milestone of fresh) report('beta_milestone', { ...attributes, milestone });
  };

  const stopGame = game.subscribe((current, previous) => {
    if (current.state === previous.state || readOnly.getState().readOnly) return;
    if (current.lastChange === 'reset') {
      // A City played elsewhere that replaces the first game of a new device is not this device's progress.
      if (hasNoProgress(record) && !isFreshGame(current.state)) return save(legacyRecord(current.state));
      return sendMilestones(milestonesOf(current.state));
    }
    const end = tutorialEndMilestone(previous.state, current.state);
    sendMilestones(end ? [...milestonesOf(current.state), end] : milestonesOf(current.state));
  });

  const onVisibility = () => {
    if (page.visibilityState === 'visible') markActiveDay();
  };
  page.addEventListener('visibilitychange', onVisibility);
  markActiveDay();

  return () => {
    stopGame();
    page.removeEventListener('visibilitychange', onVisibility);
  };
}
