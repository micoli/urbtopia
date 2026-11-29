import economy from '../../../assets/defs/balance/economy.json' with { type: 'json' };
import { isAdapting } from '../environment/adaptation';
import { interiorLinksOf } from '../factory/interiorLinks';
import { assignedFixturesOf } from '../interiors/interiorAssignments';
import { interiorFillRateFrom, interiorWagesPerHour } from '../interiors/interiorStaff';
import { congestionStats } from '../traffic/congestion';
import { jobsOf } from '../traffic/jobs';
import { ECOLOGY, economicPower } from '../environment/ecology';
import { isHomeType } from '../buildings/buildingDefinitions';
import { energySavingOf, officeYieldMultiplierOf } from '../politics/ordinanceEffects';
import type { Building, GameState } from '../engine/state';
import { TAX } from './economy';
import { OFFICE, isOfficeType } from './offices';

const POWER_EPSILON = 1e-9;

export const TAX_OFFICE = { baseShare: economy.taxOffice.baseShare, agentShare: economy.taxOffice.agentShare };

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

// The Tax agents of a Tax office that count: those whose Desk is linked (an Intake desk reaches it through Arrival tubes and it reaches an Archive through Return tubes),
// as long as the city can pay an hour of their wages. The Citizens that do not come to work leave their Jobs unfilled and lower what the others bring.
export function workingTaxAgents(state: GameState, office: Building): number {
  if (!office.interior || state.urbs < interiorWagesPerHour(office)) return 0;
  const { lined } = interiorLinksOf(office.interior.fixtures);
  const desks = assignedFixturesOf(office.interior, 'taxAgent').filter(desk => lined.has(desk.id));
  if (desks.length === 0) return 0;
  const filled = isAdapting(state) ? undefined : congestionStats(state).filledJobs;
  return desks.length * interiorFillRateFrom(office, filled, jobsOf(office));
}

// The share of what the Homes and the Offices hold that a pass takes: the base share, and the share of each Tax agent that works, up to everything.
export const taxCollectionShare = (state: GameState, office: Building): number => Math.min(1, TAX_OFFICE.baseShare + TAX_OFFICE.agentShare * workingTaxAgents(state, office));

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
