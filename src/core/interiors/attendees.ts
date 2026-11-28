import { citizensOf } from '../buildings/city';
import { isHomeType } from '../buildings/buildingDefinitions';
import { unpoweredBuildingIds } from '../environment/powered';
import { homeLevelOf } from '../architect/homeLevel';
import { facilityCapacity, type FacilityType } from '../services/facilities';
import { servingFacilitiesOf } from '../services/services';
import type { Building, GameState } from '../engine/state';
import { totalInteriorStaff } from './interiorStaff';

export const MAX_ATTENDEES = 12;

const servedCitizensOf = (state: GameState, facility: Building): number => {
  const servers = servingFacilitiesOf(state);
  return state.buildings
    .filter(home => isHomeType(home.type) && servers.get(home.id)?.get(facility.type as FacilityType)?.includes(facility.id))
    .reduce((total, home) => total + citizensOf(homeLevelOf(home)), 0);
};

// The Attendees a Library or a Hospital shows in its Service interior: the share of its Citizen capacity that its coverage fills, once it is powered and has Staff. A picture only, never saved.
export function attendeesOf(state: GameState, facility: Building): number {
  if (totalInteriorStaff(facility) === 0 || unpoweredBuildingIds(state).has(facility.id)) return 0;
  const served = servedCitizensOf(state, facility);
  if (served === 0) return 0;
  const capacity = facilityCapacity(facility.type as FacilityType, facility.tier) ?? Infinity;
  const share = Math.min(1, served / capacity);
  return Math.max(1, Math.round(share * MAX_ATTENDEES));
}
