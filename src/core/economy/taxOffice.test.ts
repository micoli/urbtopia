import { describe, expect, it } from 'vitest';
import { advance, createBuilding, newGame, type GameState } from '../index';
import { TAX_OFFICE, nextTaxPassAt } from './taxOffice';

const HOUR = 3_600_000;
const FAR = 10_000 * HOUR;

function cityWith(...types: ('home' | 'taxOffice')[]): GameState {
  const state = newGame({ seed: 'tax-office', now: 0 });
  const buildings = types.map((type, index) => ({ ...createBuilding(index + 1, type, 55 + index * 4, 57, 0), ...(type === 'home' ? { tier: 8 } : {}) }));
  return { ...state, urbs: 1_000, buildings, lastSeen: 0, adaptationUntil: FAR };
}

const stockOf = (state: GameState) => state.buildings.find(building => building.type === 'home')!.taxCitizenMs;
const officeOf = (state: GameState) => state.buildings.find(building => building.type === 'taxOffice')!;

describe('the Tax office pass', () => {
  it('takes the base share of the Tax of a Home at the end of the hour and leaves the rest', () => {
    const withoutOffice = advance(cityWith('home'), HOUR).state;
    const withOffice = advance(cityWith('home', 'taxOffice'), HOUR).state;
    expect(withOffice.urbs).toBeGreaterThan(withoutOffice.urbs);
    expect(stockOf(withOffice)).toBeCloseTo(stockOf(withoutOffice) * (1 - TAX_OFFICE.baseShare), -2);
    expect(withOffice.urbs - withoutOffice.urbs).toBeCloseTo(stockOf(withoutOffice) * TAX_OFFICE.baseShare / HOUR, 1);
  });

  it('keeps the time and the amount of the last pass on the Tax office', () => {
    const state = advance(cityWith('home', 'taxOffice'), 3 * HOUR).state;
    expect(officeOf(state).taxPass?.at).toBe(3 * HOUR);
    expect(officeOf(state).taxPass?.amount).toBeGreaterThan(0);
  });

  it('passes once an hour while the player is away, and not before the hour is over', () => {
    const away = advance(cityWith('home', 'taxOffice'), 5 * HOUR).state;
    const early = advance(cityWith('home', 'taxOffice'), HOUR - 1).state;
    expect(officeOf(away).taxPass?.at).toBe(5 * HOUR);
    expect(officeOf(early).taxPass).toBeUndefined();
  });

  it('passes on the hours of the game clock, shifted by the time offset', () => {
    const shifted = { ...cityWith('home', 'taxOffice'), timeOffset: HOUR / 2 };
    expect(advance(shifted, HOUR / 2 - 1).state.buildings.find(building => building.type === 'taxOffice')!.taxPass).toBeUndefined();
    expect(officeOf(advance(shifted, HOUR / 2).state).taxPass?.at).toBe(HOUR / 2);
  });

  it('does nothing without power', () => {
    const dark = { ...cityWith('home', 'taxOffice'), adaptationUntil: 0 };
    const state = advance(dark, 2 * HOUR).state;
    expect(officeOf(state).taxPass).toBeUndefined();
  });

  it('leaves a city with no Tax office as it was', () => {
    const state = advance(cityWith('home'), 3 * HOUR).state;
    expect(state.buildings.every(building => building.taxPass === undefined)).toBe(true);
  });
});

describe('the time before the next pass', () => {
  it('is the next hour of the game clock', () => {
    const state = cityWith('taxOffice');
    expect(nextTaxPassAt(state, 0)).toBe(HOUR);
    expect(nextTaxPassAt(state, HOUR - 1)).toBe(HOUR);
    expect(nextTaxPassAt(state, HOUR)).toBe(2 * HOUR);
  });

  it('follows the time offset of the game clock', () => {
    const shifted = { ...cityWith('taxOffice'), timeOffset: HOUR / 4 };
    expect(nextTaxPassAt(shifted, 0)).toBe(HOUR * 3 / 4);
    expect(nextTaxPassAt(shifted, HOUR * 3 / 4)).toBe(HOUR * 7 / 4);
  });
});
