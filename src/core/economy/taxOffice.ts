import economy from '../../../assets/defs/balance/economy.json' with { type: 'json' };
import { isAdapting } from '../environment/adaptation';
import { ECOLOGY, economicPower } from '../environment/ecology';
import { isHomeType } from '../buildings/buildingDefinitions';
import { energySavingOf, officeYieldMultiplierOf } from '../politics/ordinanceEffects';
import type { Building, GameState } from '../engine/state';
import { TAX } from './economy';
import { OFFICE, isOfficeType } from './offices';

const POWER_EPSILON = 1e-9;

export const TAX_OFFICE = { baseShare: economy.taxOffice.baseShare };

export const taxOfficeOf = (state: GameState): Building | undefined => state.buildings.find(building => building.type === 'taxOffice');

// The time of the next hour of the game clock, when the next pass falls.
export function nextTaxPassAt(state: GameState, now = state.lastSeen): number {
  const offset = state.timeOffset ?? 0;
  return (Math.floor((now + offset) / ECOLOGY.hourMs) + 1) * ECOLOGY.hourMs - offset;
}

export function isTaxOfficePowered(state: GameState, office: Building, supplied: ReadonlyMap<number, number>): boolean {
  if (isAdapting(state)) return true;
  return (supplied.get(office.id) ?? 0) >= economicPower(office, energySavingOf(state)) - POWER_EPSILON;
}

// The share of what the Homes and the Offices hold that a pass takes.
export const taxCollectionShare = (_state: GameState, _office: Building): number => TAX_OFFICE.baseShare;

// One pass of a Tax office: it takes a share of the Citizen-milliseconds of every Home and of the Jobs-milliseconds of every Office, and credits the Urbs they stand for.
// What it leaves stays in the building, under its cap, and is collected by hand.
export function runTaxPass(state: GameState, office: Building, now: number): GameState {
  const share = taxCollectionShare(state, office);
  const yieldMultiplier = officeYieldMultiplierOf(state);
  let taken = 0;
  const buildings = state.buildings.map(building => {
    if (building.taxCitizenMs <= 0) return building;
    const isHome = isHomeType(building.type);
    if (!isHome && !isOfficeType(building.type)) return building;
    const milliseconds = building.taxCitizenMs * share;
    taken += isHome ? milliseconds * TAX.urbsPerCitizenPerHour / TAX.hourMs : milliseconds * OFFICE.urbsPerJobPerHour * yieldMultiplier / OFFICE.hourMs;
    return { ...building, taxCitizenMs: building.taxCitizenMs - milliseconds };
  });
  return { ...state, urbs: state.urbs + taken, buildings: buildings.map(building => (building.id === office.id ? { ...building, taxPass: { at: now, amount: taken } } : building)) };
}

export function withTaxPass(state: GameState, now: number, supplied: ReadonlyMap<number, number>): GameState {
  const office = taxOfficeOf(state);
  if (!office || !isTaxOfficePowered(state, office, supplied)) return state;
  return runTaxPass(state, office, now);
}
