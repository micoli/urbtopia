import { DAY_CYCLE, cycleHourOf, cycleTimeOf, isDaytime } from './dayCycle';
import { isVenueType } from '../venues/profiles';
import { transitServices } from '../transit/transitService';
import { ECOLOGY, distance, economicPower, homePower } from './ecology';
import { UTILITY_CAPACITY } from '../economy/economy';
import { coalCapacityOf } from './coalCapacity';
import { interiorBonusOfBuilding } from '../factory/interiorBonus';
import type { Building, GameState } from '../engine/state';
import { isHomeType } from '../buildings/buildingDefinitions';
import { flowFactor } from '../water/flow';
import { PLANT_TYPES, generatedSourceOf, isGeneratingPlant, type EnergySourceId } from './generators';
import { solarPanelsCapacity } from './solarPanels';
import { gameHourOf, sameFieldsExcept, sameStepInputs } from '../engine/stateReuse';
import { energySavingOf } from '../politics/ordinanceEffects';

// `now` is the game clock, which sets the wind; `cycleTime` is the Day cycle clock, which sets solar and hydro.
export function productionFactors(now: number, cycleTime = now) {
  const hour = Math.floor(now / ECOLOGY.hourMs);
  const cycleHour = Math.floor(cycleHourOf(cycleTime));
  const daytimeHours = DAY_CYCLE.daytimeEnd - DAY_CYCLE.daytimeStart;
  return {
    solar: isDaytime(cycleTime) ? Math.sin(Math.PI * (cycleHour + 0.5 - DAY_CYCLE.daytimeStart) / daytimeHours) : 0,
    wind: [0.7, 0.9, 1, 0.8, 0.6, 0.75][((hour % 6) + 6) % 6]!,
    hydro: 1 - (1 - ECOLOGY.hydroMinFactor) * (1 - Math.sin(2 * Math.PI * cycleHour / DAY_CYCLE.cycleHours)) / 2,
    geothermal: 1
  };
}

export function factorsAt(state: Pick<GameState, 'timeOffset' | 'dayCycleOffset'>, now: number, hoursAhead = 0) {
  const ahead = hoursAhead * ECOLOGY.hourMs;
  return productionFactors(now + (state.timeOffset ?? 0) + ahead, cycleTimeOf(state, now) + ahead);
}

export function generatorCapacity(b: Building): number {
  if (isGeneratingPlant(b.type)) return (UTILITY_CAPACITY[b.type][b.tier - 1] ?? 0) * (1 + (interiorBonusOfBuilding(b).generation ?? 0));
  return b.type === 'solar' ? ECOLOGY.solarOutput : solarPanelsCapacity(b);
}

export function generatorFactor(state: GameState, b: Building, factors = factorsAt(state, state.lastSeen)): number {
  switch (generatedSourceOf(b)) {
    case 'wind': return factors.wind;
    case 'hydro': return flowFactor(state, b) * factors.hydro;
    case 'geothermal': return factors.geothermal;
    default: return factors.solar;
  }
}

export function generatorOutput(state: GameState, b: Building, factors = factorsAt(state, state.lastSeen)): number {
  return generatorCapacity(b) * generatorFactor(state, b, factors);
}

// Proportional sharing can sum to 0.9999999999999997 of a covered demand: that is not a shortage.
const RATIO_EPSILON = 1e-9;
const satisfactionRatio = (ratio: number) => ratio > 1 - RATIO_EPSILON ? 1 : ratio;

type EnergyStats = ReturnType<typeof computeEnergyStats>;

const energyCache = new WeakMap<GameState, { now: number; stats: EnergyStats }>();
const RECENT_KEPT = 2;
const recent: { state: GameState; now: number; stats: EnergyStats }[] = [];

// Fields a Building can change at every replay step without changing what it draws or supplies.
const POWER_IRRELEVANT = ['taxCitizenMs', 'stacks', 'queue', 'venue'];
// The Carry and the breakdown Seed of a floor move at every step; what the floor draws does not.
const INTERIOR_IRRELEVANT = ['carry', 'rng'];

function samePowerInputs(a: Building, b: Building): boolean {
  if (a === b) return true;
  const { interior: interiorA, ...restA } = a, { interior: interiorB, ...restB } = b;
  if (!sameFieldsExcept(restA, restB, POWER_IRRELEVANT)) return false;
  if (interiorA === interiorB) return true;
  return interiorA !== undefined && interiorB !== undefined && sameFieldsExcept(interiorA, interiorB, INTERIOR_IRRELEVANT);
}

function sameEnergyInputs(previous: GameState, previousNow: number, next: GameState, now: number): boolean {
  if (!sameStepInputs(previous, next) || gameHourOf(previous, previousNow, ECOLOGY.hourMs) !== gameHourOf(next, now, ECOLOGY.hourMs)) return false;
  const before = factorsAt(previous, previousNow), after = factorsAt(next, now);
  if (before.solar !== after.solar || before.wind !== after.wind || before.hydro !== after.hydro || before.geothermal !== after.geothermal) return false;
  return previous.buildings.length === next.buildings.length && previous.buildings.every((building, index) => building.id === next.buildings[index]!.id && samePowerInputs(building, next.buildings[index]!));
}

export function energyStats(state: GameState, now = state.lastSeen): EnergyStats {
  const cached = energyCache.get(state);
  if (cached?.now === now) return cached.stats;
  const similar = recent.find(entry => sameEnergyInputs(entry.state, entry.now, state, now));
  const stats = similar?.stats ?? computeEnergyStats(state, now);
  energyCache.set(state, { now, stats });
  if (!similar) {
    recent.push({ state, now, stats });
    if (recent.length > RECENT_KEPT) recent.shift();
  }
  return stats;
}

function computeEnergyStats(state: GameState, now: number) {
  const transitDemand = transitServices(state, now).reduce((n, line) => n + line.powerDemand, 0);
  const buildings = [...state.buildings].sort((a, b) => a.id - b.id);
  const factors = factorsAt(state, now);
  const saving = energySavingOf(state);
  const homes: Building[] = [];
  const casinos: Building[] = [];
  const arcades: Building[] = [];
  const economic: Building[] = [];
  let homeDemand = 0;
  let casinoDemand = 0;
  let arcadeDemand = 0;
  let economicDemand = 0;
  const need = new Map<number, number>();
  const supplied = new Map<number, number>();
  for (const building of buildings) {
    supplied.set(building.id, 0);
    if (isHomeType(building.type)) {
      const demand = homePower(building, saving);
      need.set(building.id, demand);
      homes.push(building);
      homeDemand += demand;
      continue;
    }
    const baseDemand = economicPower(building);
    const demand = baseDemand * (1 - saving);
    need.set(building.id, demand);
    if (building.type === 'casino') {
      casinos.push(building);
      casinoDemand += demand;
    } else if (isVenueType(building.type)) {
      arcades.push(building);
      arcadeDemand += demand;
    } else if (baseDemand > 0) {
      economic.push(building);
      economicDemand += demand;
    }
  }
  const generation = buildings.filter(b => generatedSourceOf(b) !== null);
  const output = (b: Building) => generatorOutput(state, b, factors);
  const outputOf = (source: EnergySourceId) => generation.filter(b => generatedSourceOf(b) === source).reduce((n, b) => n + output(b), 0);
  const surplus = new Map(generation.map(b => [b.id, output(b)]));
  const transfers: { from: number; to: number; amount: number; }[] = [];
  const allocate = (b: Building, amount: number) => {
    const used = Math.max(0, Math.min(need.get(b.id) ?? 0, amount));
    need.set(b.id, (need.get(b.id) ?? 0) - used); supplied.set(b.id, (supplied.get(b.id) ?? 0) + used); return used;
  };
  for (const source of buildings.filter(b => b.solar)) {
    const available = surplus.get(source.id) ?? 0;
    surplus.set(source.id, available - allocate(source, available));
  }
  for (const source of homes.filter(b => b.solar)) {
    let available = surplus.get(source.id) ?? 0;
    for (const home of homes) {
      if (home.id === source.id || distance(source, home) > ECOLOGY.sharingRadius) continue;
      const used = allocate(home, available); available -= used;
      if (used > 0) transfers.push({ from: source.id, to: home.id, amount: used });
    }
    surplus.set(source.id, available);
  }
  const distribute = (targets: Building[], capacity: number) => {
    if (capacity === 0) return 0;
    const demand = targets.reduce((sum, b) => sum + (need.get(b.id) ?? 0), 0);
    const used = Math.min(demand, capacity);
    if (demand > 0) for (const b of targets) allocate(b, used * (need.get(b.id) ?? 0) / demand);
    return used;
  };
  let grid = [...surplus.values()].reduce((n, x) => n + x, 0);
  grid -= distribute(homes, grid); grid -= distribute(economic, grid);
  let transitSupplied = Math.min(grid, transitDemand); grid -= transitSupplied;
  grid -= distribute(arcades, grid); grid -= distribute(casinos, grid);
  const beforeGrid = [...surplus.values()].reduce((n, x) => n + x, 0);
  for (const source of generation) surplus.set(source.id, beforeGrid > 0 ? (surplus.get(source.id) ?? 0) * grid / beforeGrid : 0);
  const coalPlants = buildings.filter(b => b.type === PLANT_TYPES.coal);
  const coalCapacity = coalPlants.reduce((sum, b) => sum + (b.coalEnabled !== false ? coalCapacityOf(b) : 0), 0);
  const remainingDemand = [...need.values()].reduce((sum, demand) => sum + demand, 0) + transitDemand - transitSupplied;
  const coal = state.urbs > 1e-9 ? Math.min(remainingDemand, coalCapacity) : 0;
  let coalSupplied = distribute(homes, coal);
  coalSupplied += distribute(economic, coal - coalSupplied);
  const transitCoal = Math.min(coal - coalSupplied, transitDemand - transitSupplied);
  transitSupplied += transitCoal;
  coalSupplied += transitCoal;
  coalSupplied += distribute(arcades, coal - coalSupplied); coalSupplied += distribute(casinos, coal - coalSupplied);
  const coalRates = new Map(coalPlants.map(b => [b.id,
    b.coalEnabled !== false && coalCapacity > 0 ? coalSupplied * coalCapacityOf(b) / coalCapacity : 0]));
  const batteries = buildings.filter(b => b.type === 'battery');
  const batteryRates = new Map<number, number>();
  for (const battery of batteries) {
    const nearby = [...homes, ...economic].filter(b => distance(b, battery) <= ECOLOGY.batteryRadius);
    const missing = nearby.reduce((n, b) => n + (need.get(b.id) ?? 0), 0);
    const discharge = (battery.storedEnergy ?? 0) > 1e-9 ? Math.min(ECOLOGY.batteryRate, missing) : 0;
    let used = distribute(nearby.filter(b => isHomeType(b.type)), discharge);
    used += distribute(nearby.filter(b => !isHomeType(b.type)), discharge - used);
    const transitDischarge = (battery.storedEnergy ?? 0) > 1e-9 ? Math.min(ECOLOGY.batteryRate - used, transitDemand - transitSupplied) : 0;
    transitSupplied += transitDischarge; used += transitDischarge;
    batteryRates.set(battery.id, -used);
    if (used > 0 || grid <= 0 || (battery.storedEnergy ?? 0) >= ECOLOGY.batteryCapacity - 1e-9) continue;
    let charge = 0;
    for (const source of generation.filter(b => distance(b, battery) <= ECOLOGY.batteryRadius)) {
      const amount = Math.min(surplus.get(source.id) ?? 0, ECOLOGY.batteryRate - charge);
      charge += amount; surplus.set(source.id, (surplus.get(source.id) ?? 0) - amount);
    }
    batteryRates.set(battery.id, charge); grid -= charge;
  }
  const missing = [...need.values()].reduce((n, x) => n + x, 0) + transitDemand - transitSupplied;
  const backup = state.urbs > 1e-9 ? Math.min(missing, buildings.filter(b => b.type === 'backup').length * ECOLOGY.backupCapacity) : 0;
  let backed = distribute(homes, backup); backed += distribute(economic, backup - backed);
  const transitBackup = Math.min(backup - backed, transitDemand - transitSupplied);
  transitSupplied += transitBackup; backed += transitBackup;
  backed += distribute(arcades, backup - backed); backed += distribute(casinos, backup - backed);
  const demand = homeDemand + economicDemand + arcadeDemand + casinoDemand + transitDemand;
  const economicSupplied = economic.reduce((n, b) => n + (supplied.get(b.id) ?? 0), 0);
  const wind = outputOf('wind'), hydro = outputOf('hydro'), geothermal = outputOf('geothermal'), solar = outputOf('solar');
  return {
    demand, transitDemand, transitSupplied, transitRatio: transitDemand > 0 ? transitSupplied / transitDemand : 1, solar, wind, hydro, geothermal, coal: coalSupplied, coalCapacity, coalRates, backup: backed, supplied, transfers, batteryRates, surplus: grid,
    unmet: [...need.values()].reduce((n, x) => n + x, 0) + transitDemand - transitSupplied, economicRatio: economicDemand > 0 ? satisfactionRatio(economicSupplied / economicDemand) : 1,
    costPerHour: backed * ECOLOGY.backupCost + coalSupplied * ECOLOGY.coalCost,
    coalCostPerHour: coalSupplied * ECOLOGY.coalCost, coalEmissions: coalSupplied * ECOLOGY.coalEmissions,
    backupEmissions: backed * 2, emissions: backed * 2 + coalSupplied * ECOLOGY.coalEmissions,
    stored: batteries.reduce((n, b) => n + (b.storedEnergy ?? 0), 0), storageCapacity: batteries.length * ECOLOGY.batteryCapacity
  };
}
