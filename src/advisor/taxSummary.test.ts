import { describe, expect, it } from 'vitest';
import { createBuilding, newGame, type GameState } from '../core';
import { buildAdvisorSummary, summaryToText } from './buildAdvisorSummary';

const HOUR = 3_600_000;

function fullHome() {
  const home = { ...createBuilding(1, 'home', 55, 57, 0), tier: 8 };
  return { ...home, taxCitizenMs: 1e12 };
}

const textOf = (state: GameState, language: 'en' | 'fr' = 'en') => summaryToText(buildAdvisorSummary(state, []), language, 2);

describe('the Advisor and the Tax office', () => {
  it('points out the Homes that are full when the city has no Tax office', () => {
    const state = { ...newGame({ seed: 'advisor-tax', now: 0 }), buildings: [fullHome()] };
    expect(textOf(state)).toContain('1 Homes are full');
    expect(textOf(state, 'fr')).toContain('1 Homes sont pleines');
  });

  it('says nothing about Tax while no Home is full and there is no Tax office', () => {
    const state = { ...newGame({ seed: 'advisor-tax', now: 0 }), buildings: [{ ...fullHome(), taxCitizenMs: 0 }] };
    expect(textOf(state)).not.toContain('Tax:');
  });

  it('describes the Tax office, its share and its Tax agents', () => {
    const state = { ...newGame({ seed: 'advisor-tax', now: 0 }), buildings: [fullHome(), createBuilding(2, 'taxOffice', 60, 57, 0)], adaptationUntil: 1_000 * HOUR };
    const text = textOf(state);
    expect(text).toContain('Tax office: Tier 1, collects 20%');
    expect(text).not.toContain('Homes are full');
  });

  it('suggests hiring Tax agents while none works', () => {
    const state = { ...newGame({ seed: 'advisor-tax', now: 0 }), buildings: [createBuilding(2, 'taxOffice', 60, 57, 0)] };
    expect(summaryToText(buildAdvisorSummary(state, []), 'en', 3)).toContain('Hiring Tax agents');
  });
});
