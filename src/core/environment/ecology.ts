import { industryWeightOf, isIndustryType } from '../economy/productionTypes';
import { isShopType } from '../economy/shops';
import { isOfficeType, officeTierOf } from '../economy/offices';
import { NATURE_FAMILIES, greenProfileOf, natureModelOf } from './nature';
import { BUILDING_ENTRIES, definitionOf, tiersOf } from '../buildings/buildingDefinitions';
import { footprintOf } from '../buildings/buildingSpecs';
import { FACILITIES, isFacilityType } from '../services/facilities';
import { HOME_TIERS } from '../economy/economy';
import { casinoPower } from '../leisure/casino';
import { isVenueType, venuePower } from '../venues/profiles';
import { interiorBonusOfBuilding, interiorPowerOfBuilding } from '../factory/interiorBonus';
import type { Building, BuildingType, GameState } from '../engine/state';
import { isHomeType } from '../buildings/buildingDefinitions';
import { homeLevelOf } from '../architect/homeLevel';

const battery = definitionOf('battery'), backup = definitionOf('backup');

export const ECOLOGY = {
  optimalTemperature: 26, maxTemperature: 40, temperaturePerEmission: 0.1,
  hourMs: 3_600_000, solarCost: 180, solarUnlockCitizens: 15, insulationCost: 80, repaintCost: 20, sharingRadius: 6,
  // From the Neighborhood battery, Backup Power plant and Solar installation definitions.
  batteryCapacity: battery.storage!, batteryRate: battery.rate!, batteryRadius: battery.radius!, backupCapacity: backup.capacity!,
  backupCost: backup.costPerUnit!, solarOutput: definitionOf('solar').output!, busCost: 2, stopRadius: 6, lineCapacity: 120,
  carEmissionsPerDriver: 0.1, hydroFullFlowTiles: 8, hydroMinFactor: 0.8, coalCost: 0.05, coalEmissions: 2, coalPollutionRadius: 6, coalWellbeingPenalty: 10, coalWellbeingCap: 20,
};

export const ECOLOGY_UNLOCKS: Partial<Record<BuildingType, number>> = Object.fromEntries(
  BUILDING_ENTRIES.map(({ id, family, unlockCitizens }) => [id, family ? NATURE_FAMILIES[family].unlock : unlockCitizens ?? 0]),
);

export function citizenCount(state: GameState): number {
  // The Homes lifted by a Replan still count: it must not close the Levels and the items the City has unlocked.
  const buildings = state.replan ? [...state.buildings, ...state.replan.stash.buildings] : state.buildings;
  return buildings.reduce((sum, b) => sum + (isHomeType(b.type) ? HOME_TIERS[homeLevelOf(b) - 1]?.citizens ?? 0 : 0), 0);
}

const centers = new WeakMap<Building, { readonly x: number; readonly y: number }>();

export function centerOf(b: Building): { readonly x: number; readonly y: number } {
  const known = centers.get(b);
  if (known) return known;
  const f = footprintOf(b.type, b.rotation, b.tier);
  const center = { x: b.x + f.width / 2, y: b.y + f.depth / 2 };
  centers.set(b, center);
  return center;
}

export function distance(a: Building, b: Building): number {
  const p = centerOf(a), q = centerOf(b);
  return Math.abs(p.x - q.x) + Math.abs(p.y - q.y);
}

// `saving` is the share of its Demand a building saves, from an Ordinance.
export function homePower(b: Building, saving = 0): number {
  return (HOME_TIERS[homeLevelOf(b) - 1]?.power ?? 0) * (b.insulated ? 0.7 : 1) * (1 - saving);
}

export function economicPower(b: Building, saving = 0): number {
  return basePower(b) * (1 - saving);
}

function basePower(b: Building): number {
  if (b.construction) return 0;
  if (b.type === 'packhouse') return interiorPowerOfBuilding(b);
  if (b.type === 'farm') return interiorPowerOfBuilding(b);
  if (isIndustryType(b.type)) return industryWeightOf(b.type) * b.tier + interiorBonusOfBuilding(b).power;
  if (isShopType(b.type)) return 0.5;
  if (isOfficeType(b.type)) return officeTierOf(b).power;
  if (isFacilityType(b.type)) return (tiersOf(b.type)[b.tier - 1]?.power ?? FACILITIES[b.type].power) + (b.type === 'recyclingPlant' ? interiorBonusOfBuilding(b).power : 0);
  if (b.type === 'taxOffice') return tiersOf('taxOffice')[b.tier - 1]?.power ?? 0;
  if (b.type === 'casino') return casinoPower(b.tier);
  if (isVenueType(b.type)) return b.breakerOff ? 0 : venuePower(b);
  return 0;
}

function greenSpacesTouch(a: Building, b: Building): boolean {
  const p = centerOf(a), q = centerOf(b);
  const f = footprintOf(a.type, a.rotation), g = footprintOf(b.type, b.rotation);
  const dx = Math.abs(p.x - q.x), dy = Math.abs(p.y - q.y);
  return (dx === (f.width + g.width) / 2 && dy < (f.depth + g.depth) / 2) ||
    (dy === (f.depth + g.depth) / 2 && dx < (f.width + g.width) / 2);
}

function isVegetation(type: BuildingType): boolean {
  const family = natureModelOf(type)?.[2];
  return Boolean(greenProfileOf(type)) && family !== 'habitat' && family !== 'decoration';
}

export function greenSpaceCoverage(state: GameState, space: Building): number {
  const profile = greenProfileOf(space.type, space.tier);
  if (!profile) return 0;
  const habitat = natureModelOf(space.type)?.[2] === 'habitat';
  if (habitat && !state.buildings.some(b => isVegetation(b.type) && distance(space, b) <= 2)) return 0;
  return state.buildings.reduce((count, b) => {
    if (!isHomeType(b.type) || distance(space, b) > profile.radius) return count;
    return count + (HOME_TIERS[homeLevelOf(b) - 1]?.citizens ?? 0);
  }, 0);
}

interface GreenContext {
  signature: string;
  spaces: { building: Building; connected: boolean; habitatWithoutVegetation: boolean }[];
  benefits: Map<string, GreenBenefits>;
}

type GreenBenefits = { cooling: number; biodiversity: number; wellbeing: number };

const greenContextCache = new WeakMap<readonly Building[], GreenContext>();
let lastGreenContext: GreenContext | null = null;

function greenContextOf(state: GameState): GreenContext {
  const cached = greenContextCache.get(state.buildings);
  if (cached) return cached;
  const spaces = state.buildings.filter(b => greenProfileOf(b.type));
  const signature = spaces.map(b => `${b.id}:${b.type}:${b.x}:${b.y}:${b.rotation}:${b.tier}`).join('|');
  if (lastGreenContext?.signature === signature) {
    greenContextCache.set(state.buildings, lastGreenContext);
    return lastGreenContext;
  }
  const vegetation = spaces.filter(b => isVegetation(b.type));
  const context: GreenContext = {
    signature,
    benefits: new Map(),
    spaces: spaces.map(building => ({
      building,
      connected: isVegetation(building.type) && vegetation.some(other => other.id !== building.id && greenSpacesTouch(building, other)),
      habitatWithoutVegetation: natureModelOf(building.type)?.[2] === 'habitat' && !vegetation.some(other => distance(building, other) <= 2),
    })),
  };
  greenContextCache.set(state.buildings, context);
  lastGreenContext = context;
  return context;
}

export function greenBenefits(state: GameState, home: Building): GreenBenefits {
  const context = greenContextOf(state);
  const key = `${home.type}:${home.x}:${home.y}:${home.rotation}:${home.tier}`;
  const cached = context.benefits.get(key);
  if (cached) return cached;
  const weight = { cooling: 0, biodiversity: 0, wellbeing: 0 };
  for (const { building, connected, habitatWithoutVegetation } of context.spaces) {
    const profile = greenProfileOf(building.type, building.tier)!;
    if (distance(building, home) > profile.radius || habitatWithoutVegetation) continue;
    const bonus = connected ? 1.2 : 1;
    weight.cooling += profile.cooling * bonus;
    weight.biodiversity += profile.biodiversity * bonus;
    weight.wellbeing += profile.wellbeing * bonus;
  }
  const benefits = {
    cooling: 100 * weight.cooling / (weight.cooling + 4),
    biodiversity: 100 * weight.biodiversity / (weight.biodiversity + 6),
    wellbeing: 100 * weight.wellbeing / (weight.wellbeing + 5),
  };
  context.benefits.set(key, benefits);
  return benefits;
}

export function cityGreenBenefits(state: GameState) {
  const total = citizenCount(state);
  const result = { cooling: 0, biodiversity: 0, wellbeing: 0, covered: 0 };
  if (!total) return result;
  for (const home of state.buildings.filter(b => isHomeType(b.type))) {
    const citizens = HOME_TIERS[homeLevelOf(home) - 1]?.citizens ?? 0, benefit = greenBenefits(state, home);
    result.cooling += benefit.cooling * citizens / total;
    result.biodiversity += benefit.biodiversity * citizens / total;
    result.wellbeing += benefit.wellbeing * citizens / total;
    if (benefit.wellbeing > 0) result.covered += citizens;
  }
  return result;
}
