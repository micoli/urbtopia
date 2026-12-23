import { isHomeType } from '../core/buildings/buildingDefinitions';
import { citizensOf } from '../core/buildings/city';
import { provenAchievements } from '../core/achievements/latch';
import type { GameState } from '../core';
import { workplaceTypes } from '../core/traffic/jobs';
import { WASTE } from '../core/waste/wasteBalance';

export type MigrationStep = (state: unknown) => unknown;

function toPerBuildingTier(state: unknown): unknown {
  const { storehouseLevel, buildings, ...rest } = state as { storehouseLevel: number; buildings: { type: string; tier: number }[] };
  return {
    ...rest,
    buildings: buildings.map((building) => {
      if (building.type === 'home') return building;
      return { ...building, tier: building.type === 'storehouse' ? storehouseLevel + 1 : 1 };
    }),
  };
}

function addQueueQuantity(state: unknown): unknown {
  const { buildings, ...rest } = state as { buildings: { queue: object[] }[] };
  return { ...rest, buildings: buildings.map((building) => ({ ...building, queue: building.queue.map((entry) => ({ ...entry, quantity: 1 })) })) };
}

function addEcology(state: unknown): unknown {
  const value = state as { lastSeen: number; buildings: { type: string; tier: number }[] };
  return { ...value, busLines: [], adaptationUntil: value.lastSeen + 24 * 3_600_000,
    buildings: value.buildings.map(b => b.type === 'home' && b.tier === 4 ? { ...b, solar: true } : b) };
}

function startServiceAdaptation(state: unknown): unknown {
  const value = state as { lastSeen: number; adaptationUntil?: number };
  return { ...value, adaptationUntil: Math.max(value.adaptationUntil ?? 0, value.lastSeen + 24 * 3_600_000) };
}

function renameSiloToMaterialDepot(state: unknown): unknown {
  const { buildings, ...rest } = state as { buildings: { type: string }[] };
  return { ...rest, buildings: buildings.map((building) => (building.type === 'silo' ? { ...building, type: 'materialDepot' } : building)) };
}

// A Venue already placed was never guided: its Venue tutorial counts as finished.
function finishTutorialsOfPlacedVenues(state: unknown): unknown {
  const value = state as { buildings: { type: string }[] };
  const placed = ['arcade', 'supermarket'].filter(type => value.buildings.some(building => building.type === type));
  return placed.length === 0 ? state : { ...value, venueTutorials: Object.fromEntries(placed.map(type => [type, null])) };
}

// A city already past the Citizen threshold gets an Adaptation period when Waste arrives.
function startWasteAdaptation(state: unknown): unknown {
  const value = state as { lastSeen: number; adaptationUntil?: number; buildings: { type: string; tier: number }[] };
  const citizens = value.buildings.reduce((total, building) => total + (isHomeType(building.type) ? citizensOf(building.tier) : 0), 0);
  if (citizens <= WASTE.adaptationCitizens) return state;
  return { ...value, adaptationUntil: Math.max(value.adaptationUntil ?? 0, value.lastSeen + 24 * 3_600_000) };
}

// A Hard city did not have to know anything: Knowledge is sanctioned from now on, after an Adaptation period.
function startKnowledgeAdaptation(state: unknown): unknown {
  const value = state as { lastSeen: number; adaptationUntil?: number; difficulty?: string };
  if (value.difficulty !== 'hard') return state;
  return { ...value, adaptationUntil: Math.max(value.adaptationUntil ?? 0, value.lastSeen + 24 * 3_600_000) };
}

// Every Citizen now looks for a Job and picks the mode by travel time: the mix of modes of a saved city can change a lot, so its Congestion costs nothing for an Adaptation period.
function startJobSearchAdaptation(state: unknown): unknown {
  const value = state as { lastSeen: number; adaptationUntil?: number; buildings: { type: string }[] };
  const commutes = value.buildings.some((building) => isHomeType(building.type)) && value.buildings.some((building) => (workplaceTypes as readonly string[]).includes(building.type));
  if (!commutes) return state;
  return { ...value, adaptationUntil: Math.max(value.adaptationUntil ?? 0, value.lastSeen + 24 * 3_600_000) };
}

// The interior of a Factory, a Packhouse or a Home was saved as `floor`: it is now `interior`.
function renameFloorToInterior(state: unknown): unknown {
  const { buildings, ...rest } = state as { buildings: ({ floor?: unknown } & Record<string, unknown>)[] };
  return {
    ...rest,
    buildings: buildings.map(({ floor, ...building }) => (floor === undefined ? building : { ...building, interior: floor })),
  };
}

// A City saved before Achievements existed gets the ones its state proves; the others stay to do.
function seedAchievements(state: unknown): unknown {
  const value = state as GameState;
  if (value.achievements !== undefined) return state;
  return { ...value, achievements: provenAchievements(value) };
}

// 19 to 20: the games of a Planning office are new optional data on a building, so nothing moves. 20 to 21: the house plans of the city are new optional data, so nothing moves either. 21 to 22: the Achievements the state proves are written down. 22 to 23: any building but a decoration can bear a typed name, which older versions refuse, so nothing moves.
export const MIGRATIONS: Record<number, MigrationStep> = { 1: toPerBuildingTier, 2: addQueueQuantity, 3: addEcology, 4: state => ({ ...(state as object), brtRoads: [], rails: [], transitLines: [], transitFleet: [] }), 5: state => state, 6: state => state, 7: startServiceAdaptation, 8: state => ({ ...(state as object), seedStock: {}, fields: [] }), 9: state => state, 10: startServiceAdaptation, 11: state => state, 12: renameSiloToMaterialDepot, 13: state => ({ ...(state as object), tradeLedger: [] }), 14: finishTutorialsOfPlacedVenues, 15: startWasteAdaptation, 16: startKnowledgeAdaptation, 17: startJobSearchAdaptation, 18: renameFloorToInterior, 19: state => state, 20: state => state, 21: seedAchievements, 22: state => state };

export function migrate(state: unknown, fromVersion: number, toVersion: number, steps: Record<number, MigrationStep> = MIGRATIONS): unknown {
  let current = state;
  for (let version = fromVersion; version < toVersion; version++) {
    const step = steps[version];
    if (!step) throw new Error(`Missing migration from version ${version}`);
    current = step(current);
  }
  return current;
}
