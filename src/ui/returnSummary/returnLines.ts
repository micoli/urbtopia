import { isCropReady, newJournalEntries, officeYieldMultiplierOf, totalCitizens, type Building, type Coord, type GameState } from '../../core';
import type { ReturnSummary } from '../../store/returnSummaryStore';
import { collectBadgeLabel } from '../collect/CollectBadge';

const HOUR_MS = 60 * 60 * 1000;

export type ReturnLine =
  | { kind: 'collect'; urbs: number; buildingId: number }
  | { kind: 'productions'; count: number; buildingId: number }
  | { kind: 'harvests'; count: number; tile: Coord }
  | { kind: 'citizens'; delta: number }
  | { kind: 'politics'; entries: number }
  | { kind: 'achievements'; ids: readonly string[] }
  | { kind: 'forfeited'; hours: number };

interface Largest {
  total: number;
  id: number;
  best: number;
}

function largestOf(state: GameState, amountOf: (building: Building) => number): Largest {
  return state.buildings.reduce<Largest>((largest, building) => {
    const amount = amountOf(building);
    if (amount <= 0) return largest;
    return { total: largest.total + amount, id: amount > largest.best ? building.id : largest.id, best: Math.max(amount, largest.best) };
  }, { total: 0, id: -1, best: 0 });
}

function collectLine(state: GameState): ReturnLine | null {
  const officeYield = officeYieldMultiplierOf(state);
  const urbs = largestOf(state, (building) => {
    const label = collectBadgeLabel(building, officeYield);
    return typeof label === 'number' ? label : 0;
  });
  return urbs.total > 0 ? { kind: 'collect', urbs: urbs.total, buildingId: urbs.id } : null;
}

function productionsLine(state: GameState): ReturnLine | null {
  const ready = largestOf(state, (building) => building.queue.filter((entry) => entry.done).length);
  return ready.total > 0 ? { kind: 'productions', count: ready.total, buildingId: ready.id } : null;
}

function harvestsLine(state: GameState): ReturnLine | null {
  const ready = state.fields.filter((field) => field.crop && isCropReady(field.crop, state.lastSeen));
  const [first] = ready;
  return first ? { kind: 'harvests', count: ready.length, tile: { x: first.x, y: first.y } } : null;
}

export function returnLines({ before, after, forfeitedMs, achievements }: ReturnSummary): ReturnLine[] {
  const citizens = totalCitizens(after) - totalCitizens(before);
  const entries = newJournalEntries(before, after).length;
  const hours = Math.floor(forfeitedMs / HOUR_MS);
  return [
    collectLine(after),
    productionsLine(after),
    harvestsLine(after),
    citizens === 0 ? null : { kind: 'citizens', delta: citizens },
    entries === 0 ? null : { kind: 'politics', entries },
    achievements.length === 0 ? null : { kind: 'achievements', ids: achievements },
    hours === 0 ? null : { kind: 'forfeited', hours },
  ].filter((line): line is ReturnLine => line !== null);
}

export function awayHours(awayMs: number): number {
  return Math.floor(awayMs / HOUR_MS);
}
