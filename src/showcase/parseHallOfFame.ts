import { ShowcaseError, type FriendCity, type HallOfFameEntry, type Showcase, type ShowcaseStatus } from './types';

function record(value: unknown): Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) throw new ShowcaseError('unknown');
  return value as Record<string, unknown>;
}

function text(value: unknown): string {
  if (typeof value !== 'string') throw new ShowcaseError('unknown');
  return value;
}

function integer(value: unknown): number {
  if (typeof value !== 'number' || !Number.isInteger(value)) throw new ShowcaseError('unknown');
  return value;
}

export function parseHallOfFame(data: unknown): HallOfFameEntry[] {
  if (!Array.isArray(data)) throw new ShowcaseError('unknown');
  return data.map((row) => {
    const entry = record(row);
    return {
      rank: integer(entry.rank),
      userId: text(entry.userId),
      cityId: text(entry.cityId),
      cityName: text(entry.cityName),
      handle: text(entry.handle),
      avatar: entry.avatar === null ? null : text(entry.avatar),
      citizens: integer(entry.citizens),
      acceptsRequests: entry.acceptsRequests === true,
    };
  });
}

function instant(value: unknown): number {
  const milliseconds = Date.parse(text(value));
  if (Number.isNaN(milliseconds)) throw new ShowcaseError('unknown');
  return milliseconds;
}

export function parseFriendCities(data: unknown): FriendCity[] {
  if (!Array.isArray(data)) throw new ShowcaseError('unknown');
  return data.map((row) => {
    const city = record(row);
    return { cityId: text(city.cityId), cityName: text(city.cityName), citizens: integer(city.citizens), publishedAt: instant(city.publishedAt) };
  });
}

export function parseShowcase(data: unknown): Showcase {
  const row = record(data);
  return {
    handle: text(row.handle),
    cityName: text(row.cityName),
    avatar: row.avatar === null ? null : text(row.avatar),
    formatVersion: integer(row.formatVersion),
    envelope: JSON.stringify(row.envelope),
  };
}

export function parseStatus(data: unknown): ShowcaseStatus {
  const row = record(data);
  return { optedOut: row.optedOut === true, noticeSeen: row.noticeSeen === true };
}
