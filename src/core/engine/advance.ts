import { isShopType } from '../economy/shops';
import { ECOLOGY } from '../environment/ecology';
import { homeTaxMultiplier } from '../environment/sanction';
import { congestionStats } from '../traffic/congestion';
import { energyStats } from '../environment/energy';
import { poweredCasinoIds } from '../leisure/poweredCasinos';
import { serviceCoverage } from '../services/services';
import { hasBrtOnlyAccess } from '../map/placement';
import { transportStats } from '../traffic/cityTransport';
import { waterStats } from '../water/boats';
import { wasteCostPerHour } from '../waste/waste';
import { nextCycleHourAfter } from '../environment/dayCycle';
import { generatedSourceOf } from '../environment/generators';
import { GAME_CONFIG } from './config';
import type { GameEvent } from './events';
import { advanceProduction, shiftRunningTimers } from '../economy/production';
import type { Building, GameState } from './state';
import { advanceVenues, venueBoundaries } from '../venues/venues';
import { advanceInteriors } from '../factory/interiorWear';
import { payInteriorStaff } from '../interiors/interiorStaffCommands';
import { advanceRestockers } from '../factory/restock';
import { advanceAssistants } from '../factory/assistants';
import { advanceFarmhands } from '../factory/farmhands';
import { advanceAttractions } from '../tourism/takings';
import { advanceClubs } from '../clubs/clubCommands';
import { advanceChampionships, championshipBoundaries } from '../clubs/championship';
import { advanceGatherings, gatheringBoundaries } from '../tourism/gatherings';
import { progressTutorial } from '../progression/tutorial';
import { progressVenueTutorials } from '../progression/venueTutorial';
import { isHomeType } from '../buildings/buildingDefinitions';
import { isIndustryType } from '../economy/productionTypes';
import { knowledgeEffect } from '../services/knowledge';
import { newJournalEntries } from '../politics/journal';
import { advancePolitics, forfeitPoliticsDays, withPolitics } from '../politics/politics';
import { withTaxPass } from '../economy/taxOffice';

export interface AdvanceResult {
  state: GameState;
  events: GameEvent[];
}

export function advance(state: GameState, now: number): AdvanceResult {
  const result = advanceCity(state, now);
  const entries = newJournalEntries(state, result.state).length;
  return entries === 0 ? result : { ...result, events: [...result.events, { type: 'PoliticsDigest', entries }] };
}

// A Replan stands still: the game clock stays where it was and every running timer waits, so nothing is caught up when it ends, however long it took.
export function standStill(state: GameState, now: number): AdvanceResult {
  const gap = Math.max(now, state.lastSeen) - state.lastSeen;
  if (gap === 0) return { state, events: [] };
  return { state: { ...shiftRunningTimers(state, gap), lastSeen: state.lastSeen + gap, timeOffset: (state.timeOffset ?? 0) - gap }, events: [] };
}

// A save written by a device whose clock runs ahead of this one: the game clock comes back to `now` and every running timer comes back with it, so nothing stalls and nothing is replayed twice.
export function rebaseClock(state: GameState, now: number): GameState {
  const ahead = state.lastSeen - now;
  if (ahead <= 0) return state;
  return { ...shiftRunningTimers(state, -ahead), lastSeen: now, timeOffset: (state.timeOffset ?? 0) + ahead };
}

function advanceCity(state: GameState, now: number): AdvanceResult {
  if (state.replan) return standStill(state, now);
  const effectiveNow = Math.max(now, state.lastSeen);
  const gap = effectiveNow - state.lastSeen;
  if (gap <= GAME_CONFIG.offlineCapMs) return replay(state, effectiveNow);

  const replayed = replay(state, state.lastSeen + GAME_CONFIG.offlineCapMs);
  const forfeited = forfeitOfflineTime(replayed.state, effectiveNow);
  return { state: forfeited.state, events: [...replayed.events, ...forfeited.events] };
}

// The part of an absence beyond the offline cap is not replayed: the clock jumps over it and every running timer waits.
export function forfeitOfflineTime(state: GameState, now: number): AdvanceResult {
  const forfeitedMs = now - state.lastSeen;
  if (forfeitedMs <= 0) return { state, events: [] };
  return {
    state: forfeitPoliticsDays({ ...shiftRunningTimers(state, forfeitedMs), lastSeen: now }),
    events: [{ type: 'OfflineTimeCapped', forfeitedMs }],
  };
}

function withRestockers(produced: AdvanceResult, now: number): AdvanceResult {
  const restocked = advanceRestockers(produced.state, now);
  const assisted = advanceAssistants(restocked.state, now);
  return { state: assisted.state, events: [...produced.events, ...restocked.events, ...assisted.events] };
}

export function isShopWithoutTransit(state: GameState, shop: Building, now: number): boolean {
  return !shop.construction && isShopType(shop.type) && hasBrtOnlyAccess(state, shop) && !transportStats(state, now).coveredActivities.has(shop.id);
}

function idleShopIds(state: GameState, now: number): ReadonlySet<number> {
  const brtOnlyShops = state.buildings.filter(b => !b.construction && isShopType(b.type) && hasBrtOnlyAccess(state, b));
  if (brtOnlyShops.length === 0) return new Set();
  const { coveredActivities } = transportStats(state, now);
  return new Set(brtOnlyShops.filter(b => !coveredActivities.has(b.id)).map(b => b.id));
}

function replay(state: GameState, until: number): AdvanceResult {
  let current = state;
  const events: GameEvent[] = [];
  while (current.lastSeen < until) {
    current = advancePolitics(current);
    const now = current.lastSeen;
    const idleShops = idleShopIds(current, now);
    const overdue = current.buildings.some(b => b.queue.some(q => !q.done && q.startedAt !== null && q.startedAt + q.duration <= now) || (!idleShops.has(b.id) && b.stacks.some(stack => stack.stock > 0 && stack.nextSaleAt !== null && stack.nextSaleAt <= now)));
    if (overdue) {
      const caught = withRestockers(advanceProduction(current, now, 0, 1, new Map(), idleShops), now);
      current = caught.state;
      events.push(...caught.events);
    }
    const energy = energyStats(current, now), transport = transportStats(current, now);
    let end = Math.min(until, (Math.floor((now + (current.timeOffset ?? 0)) / ECOLOGY.hourMs) + 1) * ECOLOGY.hourMs - (current.timeOffset ?? 0), followsDayCycle(current) ? nextCycleHourAfter(current, now) : Infinity);
    if ((current.adaptationUntil ?? 0) > now) end = Math.min(end, current.adaptationUntil!);
    const solidarityEnd = (current.solidarityMs ?? 0) > 0 ? now + current.solidarityMs! : Infinity;
    end = Math.min(end, solidarityEnd);
    const batteryEnds = new Map<number, number>();
    for (const battery of current.buildings.filter(b => b.type === 'battery')) {
      const rate = energy.batteryRates.get(battery.id) ?? 0;
      if (Math.abs(rate) < 1e-9) continue;
      const remaining = rate > 0 ? ECOLOGY.batteryCapacity - (battery.storedEnergy ?? 0) : battery.storedEnergy ?? 0;
      const boundary = now + remaining / Math.abs(rate) * ECOLOGY.hourMs;
      batteryEnds.set(battery.id, boundary);
      end = Math.min(end, boundary);
    }
    const adapting = now < (current.adaptationUntil ?? 0);
    const ratio = adapting ? 1 : energy.economicRatio;
    const industrySpeed = 1 + knowledgeEffect(current, 'production');
    if (ratio > 0) for (const b of current.buildings) {
      for (const running of b.queue) if (!running.done && running.startedAt !== null) end = Math.min(end, now + Math.max(0, running.duration - (now - running.startedAt)) / (isIndustryType(b.type) ? ratio * industrySpeed : ratio));
      if (!idleShops.has(b.id)) for (const stack of b.stacks) if (stack.nextSaleAt !== null && stack.stock > 0) end = Math.min(end, now + Math.max(0, stack.nextSaleAt - now) / ratio);
    }
    for (const boundary of venueBoundaries(current, now, energy.supplied)) end = Math.min(end, boundary);
    for (const boundary of gatheringBoundaries(current, now)) end = Math.min(end, boundary);
    for (const boundary of championshipBoundaries(current, now)) end = Math.min(end, boundary);
    const cost = energy.costPerHour + transport.costPerHour + waterStats(current).costPerHour + wasteCostPerHour(current);
    const budgetEnd = cost > 0 ? now + current.urbs / cost * ECOLOGY.hourMs : Infinity;
    end = Math.min(end, budgetEnd);
    const coalEnd = transport.coalPerHour > 0 ? now + (current.storage.materials.coal ?? 0) / transport.coalPerHour * ECOLOGY.hourMs : Infinity;
    end = Math.min(end, coalEnd);
    const elapsed = end - now;
    if (elapsed <= 0) {
      current = {
        ...current, storage: coalEnd <= now ? { ...current.storage, materials: { ...current.storage.materials, coal: 0 } } : current.storage, urbs: budgetEnd <= now ? 0 : current.urbs,
        ...(solidarityEnd <= now ? { solidarityMs: 0 } : {}),
        buildings: current.buildings.map(b => updateBattery(b, energy.batteryRates.get(b.id) ?? 0, batteryEnds.get(b.id), now, 0))
      };
      continue;
    }
    const poweredCasinos = poweredCasinoIds(current, energy.supplied);
    const coverage = serviceCoverage(current);
    const congestion = congestionStats(current, now);
    const homeRatios = new Map(current.buildings.filter(b => isHomeType(b.type)).map(b => [b.id, homeTaxMultiplier(current, b, { energy, coverage, poweredCasinos, congestion })]));
    const baked = withRestockers(advanceProduction(current, end, elapsed, adapting ? 1 : energy.economicRatio, homeRatios, idleShops, congestion.filledJobs, industrySpeed), end);
    const farmed = advanceFarmhands(baked.state, now, end);
    const produced = { state: farmed.state, events: [...baked.events, ...farmed.events] };
    events.push(...produced.events);
    const gathered = advanceGatherings(advanceAttractions(payInteriorStaff(advanceInteriors(advanceVenues(produced.state, now, end, energy.supplied), now, end, energy.supplied), now, end), now, end), now, end);
    events.push(...gathered.events);
    const withVenues = { ...gathered.state, buildings: advanceClubs(advanceChampionships(gathered.state, end), now, end).buildings };
    current = {
      ...produced.state, storage: transport.coalPerHour > 0 ? { ...withVenues.storage, materials: { ...withVenues.storage.materials, coal: end === coalEnd ? 0 : remainingCoal(current, transport.coalPerHour, elapsed) } } : withVenues.storage, lastSeen: end, urbs: end === budgetEnd ? 0 : Math.max(0, produced.state.urbs + (gathered.state.urbs - produced.state.urbs) - cost * elapsed / ECOLOGY.hourMs),
      ...(current.solidarityMs === undefined ? {} : { solidarityMs: Math.max(0, current.solidarityMs - elapsed) }),
      buildings: withVenues.buildings.map(b => updateBattery(b, energy.batteryRates.get(b.id) ?? 0, batteryEnds.get(b.id), end, elapsed))
    };
    if (isHourBoundary(end, current.timeOffset ?? 0)) current = withTaxPass(current, end, energy.supplied);
  }
  return { state: advancePolitics(withPolitics(progressVenueTutorials(progressTutorial(current)))), events };
}

// A Tax office passes on the hours of the game clock, the ones the replay steps on.
function isHourBoundary(time: number, offset: number): boolean {
  const rest = ((time + offset) % ECOLOGY.hourMs + ECOLOGY.hourMs) % ECOLOGY.hourMs;
  return rest < 1e-3 || ECOLOGY.hourMs - rest < 1e-3;
}

// Only solar and hydro output change with the Day cycle; without them an hour step is enough.
function followsDayCycle(state: GameState): boolean {
  return state.buildings.some(b => {
    const source = generatedSourceOf(b);
    return source === 'solar' || source === 'hydro';
  });
}

function updateBattery(building: Building, rate: number, boundary: number | undefined, now: number, elapsedMs: number): Building {
  if (building.type !== 'battery') return building;
  const atBoundary = boundary !== undefined && boundary <= now;
  const storedEnergy = atBoundary
    ? rate > 0 ? ECOLOGY.batteryCapacity : 0
    : Math.max(0, Math.min(ECOLOGY.batteryCapacity, (building.storedEnergy ?? 0) + rate * elapsedMs / ECOLOGY.hourMs));
  return storedEnergy === building.storedEnergy ? building : { ...building, storedEnergy };
}

function remainingCoal(state: GameState, rate: number, elapsed: number): number {
  const remaining = (state.storage.materials.coal ?? 0) - rate * elapsed / ECOLOGY.hourMs;
  return remaining < 1e-9 ? 0 : remaining;
}
