import { describe, expect, it } from 'vitest';
import { advance, createBuilding, newGame, type Building, type FixtureId, type GameState, type Rotation, type VenueFixture } from '../index';
import { TAX } from './economy';
import { TAX_OFFICE, nextTaxPassAt, taxCollectionShare, workingTaxAgents } from './taxOffice';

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

let nextFixtureId = 1;
const put = (type: string, x: number, y: number, rotation: Rotation = 0, extra: Partial<VenueFixture> = {}): VenueFixture => ({ id: nextFixtureId++, type: type as FixtureId, x, y, rotation, ...extra });
const driven = (x: number, y: number): VenueFixture[] => [put('taxOfficeShaft', x + 1, y, 1), put('taxOfficeMotor', x + 2, y, 1)];

// An Intake desk, a Desk turned to take the Files from above, and an Archive: the Desk is linked.
function linkedDesks(assigned: boolean): VenueFixture[] {
  return [
    put('taxOfficeIntakeDesk', 2, 0), ...driven(2, 0), put('taxOfficeArrivalTube', 2, 1),
    put('taxOfficeDesk', 2, 2, 1, assigned ? { assigned: true } : {}), ...driven(2, 2), put('taxOfficeReturnTube', 2, 3), put('taxOfficeReturnTube', 2, 4), put('taxOfficeArchive', 2, 5, 2),
  ];
}

function officeWith(fixtures: VenueFixture[], agents: number, urbs = 100_000): { state: GameState; office: Building } {
  const office: Building = { ...createBuilding(1, 'taxOffice', 55, 57, 0), tier: 5, interior: { fixtures, nextFixtureId: 100, staff: { taxAgent: agents } } };
  return { office, state: { ...newGame({ seed: 'tax-agents', now: 0 }), urbs, buildings: [office], adaptationUntil: FAR } };
}

describe('the Tax agents of a Tax office', () => {
  it('add their share to the base share when their Desk is linked', () => {
    const { state, office } = officeWith(linkedDesks(true), 1);
    expect(workingTaxAgents(state, office)).toBe(1);
    expect(taxCollectionShare(state, office)).toBeCloseTo(TAX_OFFICE.baseShare + TAX_OFFICE.agentShare);
  });

  it('add nothing while they are not assigned to a Desk', () => {
    const { state, office } = officeWith(linkedDesks(false), 1);
    expect(taxCollectionShare(state, office)).toBe(TAX_OFFICE.baseShare);
  });

  it('add nothing when their Desk is not linked to an Archive', () => {
    const withoutArchive = linkedDesks(true).filter(fixture => fixture.type !== 'taxOfficeArchive');
    const { state, office } = officeWith(withoutArchive, 1);
    expect(taxCollectionShare(state, office)).toBe(TAX_OFFICE.baseShare);
  });

  it('stop counting when the city cannot pay an hour of their wages, without closing the building', () => {
    const { state, office } = officeWith(linkedDesks(true), 1, 0);
    expect(workingTaxAgents(state, office)).toBe(0);
    expect(taxCollectionShare(state, office)).toBe(TAX_OFFICE.baseShare);
  });

  it('never take more than everything', () => {
    const desks = Array.from({ length: 12 }, (_, index) => put('taxOfficeDesk', index, 6, 1, { assigned: true }));
    const { state, office } = officeWith([...linkedDesks(true), ...desks], 12);
    expect(taxCollectionShare(state, office)).toBeLessThanOrEqual(1);
  });

  it('make the pass take a larger part of what the Homes hold', () => {
    const home = { ...createBuilding(2, 'home', 59, 57, 0), tier: 8 };
    const withAgent = officeWith(linkedDesks(true), 1);
    const without = officeWith(linkedDesks(false), 1);
    const run = (city: { state: GameState }) => advance({ ...city.state, buildings: [...city.state.buildings, home], lastSeen: 0 }, HOUR).state;
    expect(run(withAgent).urbs - withAgent.state.urbs).toBeGreaterThan(run(without).urbs - without.state.urbs);
  });
});

describe('what the shares come to over time', () => {
  it('collects part of the flow with no Tax agent and the whole flow with three', () => {
    const yieldOf = (agents: number) => Math.min(1, TAX.capHours * (TAX_OFFICE.baseShare + TAX_OFFICE.agentShare * agents));
    expect(yieldOf(0)).toBeLessThan(0.5);
    expect(yieldOf(1)).toBeGreaterThan(yieldOf(0));
    expect(yieldOf(3)).toBe(1);
  });
});

