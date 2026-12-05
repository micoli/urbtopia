import { TUTORIAL_STEPS, totalCitizens, type GameState } from '../core';

const ACHIEVEMENT_MILESTONES: Readonly<Record<string, string>> = {
  'production.firstProduction': 'first-production',
  'production.market': 'first-market-sale',
  'social.friendRequest': 'first-friend-request',
  'social.tradeOffer': 'first-trade-offer',
  'social.visit': 'first-visit',
  'social.challenge': 'first-challenge',
};

const CITIZEN_THRESHOLDS = [10, 50, 100, 500] as const;

export function isFreshGame(state: GameState): boolean {
  return state.tutorial === TUTORIAL_STEPS[0] && state.buildings.length === 0;
}

export function milestonesOf(state: GameState): string[] {
  const milestones: string[] = [];
  const step = state.tutorial === null ? -1 : TUTORIAL_STEPS.indexOf(state.tutorial);
  for (let index = 0; index <= step; index++) milestones.push(`tutorial-step-${index + 1}`);
  for (const id of state.achievements ?? []) {
    const milestone = ACHIEVEMENT_MILESTONES[id];
    if (milestone) milestones.push(milestone);
  }
  if ((state.puzzleClaims?.length ?? 0) > 0) milestones.push('first-daily-puzzle');
  const citizens = totalCitizens(state);
  for (const threshold of CITIZEN_THRESHOLDS) if (citizens >= threshold) milestones.push(`citizens-${threshold}`);
  return milestones;
}

export function tutorialEndMilestone(before: GameState, after: GameState): string | null {
  if (before.tutorial === null || after.tutorial !== null) return null;
  if (before.tutorial === TUTORIAL_STEPS[TUTORIAL_STEPS.length - 1]) return 'tutorial-done';
  return `tutorial-skipped-${TUTORIAL_STEPS.indexOf(before.tutorial) + 1}`;
}
