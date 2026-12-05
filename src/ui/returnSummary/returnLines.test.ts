import { describe, expect, it, vi } from 'vitest';
import { advance, isHomeType, totalCitizens } from '../../core';
import { buildIdealCity } from '../../saves/idealCity';
import type { ReturnSummary } from '../../store/returnSummaryStore';
import { uncollectedUrbsOf } from '../common/useUncollectedUrbs';
import { awayHours, returnLines } from './returnLines';

vi.hoisted(() => vi.stubGlobal('window', { location: { search: '' } }));

const HOUR_MS = 3_600_000;
const city = buildIdealCity();
const away = advance(city, city.lastSeen + 5 * HOUR_MS).state;
const summaryOf = (summary: Partial<ReturnSummary>): ReturnSummary => ({ before: city, after: away, awayMs: 5 * HOUR_MS, forfeitedMs: 0, achievements: [], ...summary });
const kinds = (summary: ReturnSummary) => returnLines(summary).map((line) => line.kind);

describe('returnLines', () => {
  it('gives the Urbs waiting to be collected and the building holding most of them', () => {
    const collect = returnLines(summaryOf({})).find((line) => line.kind === 'collect');
    expect(collect).toMatchObject({ urbs: uncollectedUrbsOf(away) });
    expect(away.buildings.some((building) => collect?.kind === 'collect' && building.id === collect.buildingId)).toBe(true);
  });

  it('gives the change in Citizens', () => {
    const home = away.buildings.find((building) => isHomeType(building.type));
    const before = { ...away, buildings: away.buildings.filter((building) => building !== home) };
    const citizens = returnLines(summaryOf({ before })).find((line) => line.kind === 'citizens');
    expect(citizens).toEqual({ kind: 'citizens', delta: totalCitizens(away) - totalCitizens(before) });
  });

  it('lists the Achievements earned and the whole hours not counted', () => {
    const lines = returnLines(summaryOf({ before: away, achievements: ['transport.bridge'], forfeitedMs: 3.5 * HOUR_MS }));
    expect(lines).toContainEqual({ kind: 'achievements', ids: ['transport.bridge'] });
    expect(lines).toContainEqual({ kind: 'forfeited', hours: 3 });
  });

  it('says nothing of what did not change', () => {
    expect(kinds(summaryOf({ before: away }))).not.toContain('citizens');
    expect(kinds(summaryOf({ before: away }))).not.toContain('politics');
    expect(kinds(summaryOf({ forfeitedMs: HOUR_MS - 1 }))).not.toContain('forfeited');
    expect(kinds(summaryOf({}))).not.toContain('achievements');
  });
});

describe('awayHours', () => {
  it('counts whole hours', () => {
    expect(awayHours(5.9 * HOUR_MS)).toBe(5);
  });
});
