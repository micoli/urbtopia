import { describe, expect, it } from 'vitest';
import { newGame, TUTORIAL_STEPS, type GameState } from '../core';
import { isFreshGame, milestonesOf, tutorialEndMilestone } from './betaMilestones';

const NOW = Date.UTC(2026, 11, 5);
const fresh = () => newGame({ now: NOW, tutorial: true, seed: 'beta' });
const atStep = (state: GameState, index: number): GameState => ({ ...state, tutorial: TUTORIAL_STEPS[index] ?? null });

describe('milestonesOf', () => {
  it('gives every Tutorial step up to the current one', () => {
    expect(milestonesOf(atStep(fresh(), 2))).toEqual(['tutorial-step-1', 'tutorial-step-2', 'tutorial-step-3']);
  });

  it('maps the Achievements that mark a first time', () => {
    const state = { ...atStep(fresh(), 0), achievements: ['production.firstProduction', 'social.tradeOffer', 'housing.thousandCitizens'] };
    expect(milestonesOf(state)).toEqual(['tutorial-step-1', 'first-production', 'first-trade-offer']);
  });

  it('marks a claimed Daily puzzle', () => {
    const state = { ...fresh(), tutorial: null, puzzleClaims: [{ day: '2026-12-05', difficulty: 'easy' }] } as unknown as GameState;
    expect(milestonesOf(state)).toContain('first-daily-puzzle');
  });

  it('gives the Citizen thresholds reached by a played City', () => {
    const played = newGame({ now: NOW, tutorial: false, seed: 'beta' });
    expect(milestonesOf(played).filter((milestone) => milestone.startsWith('citizens-')).every((milestone) => ['citizens-10', 'citizens-50', 'citizens-100', 'citizens-500'].includes(milestone))).toBe(true);
  });
});

describe('tutorialEndMilestone', () => {
  it('is done when the last step ends', () => {
    expect(tutorialEndMilestone(atStep(fresh(), TUTORIAL_STEPS.length - 1), { ...fresh(), tutorial: null })).toBe('tutorial-done');
  });

  it('names the step at which the Tutorial was skipped', () => {
    expect(tutorialEndMilestone(atStep(fresh(), 3), { ...fresh(), tutorial: null })).toBe('tutorial-skipped-4');
  });

  it('is nothing while the Tutorial goes on or was already over', () => {
    expect(tutorialEndMilestone(atStep(fresh(), 0), atStep(fresh(), 1))).toBeNull();
    expect(tutorialEndMilestone({ ...fresh(), tutorial: null }, { ...fresh(), tutorial: null })).toBeNull();
  });
});

describe('isFreshGame', () => {
  it('is a new game at its first Tutorial step with no building', () => {
    expect(isFreshGame(fresh())).toBe(true);
    expect(isFreshGame(newGame({ now: NOW, tutorial: false, seed: 'beta' }))).toBe(false);
  });
});
