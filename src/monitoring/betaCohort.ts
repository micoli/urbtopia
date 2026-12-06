export const BETA_METRICS_STORAGE_KEY = 'urbtopia:beta-metrics';
export const LEGACY_COHORT = 'legacy';
const MAX_DAY_OFFSET = 90;
const DAY_MS = 86_400_000;

const parisFormat = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' });

export interface BetaRecord {
  cohortDay: string;
  lastActiveDay: string | null;
  milestones: string[];
}

export function parisDay(now: number): string {
  return parisFormat.format(now);
}

const utcOf = (day: string) => Date.parse(`${day}T00:00:00Z`);

export function isoWeek(day: string): string {
  const date = new Date(utcOf(day));
  const weekday = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() + 4 - weekday);
  const yearStart = Date.UTC(date.getUTCFullYear(), 0, 1);
  const week = Math.ceil(((date.getTime() - yearStart) / DAY_MS + 1) / 7);
  return `${date.getUTCFullYear()}-W${String(week).padStart(2, '0')}`;
}

export function dayOffset(cohortDay: string, day: string): string {
  if (cohortDay === LEGACY_COHORT) return LEGACY_COHORT;
  const offset = Math.round((utcOf(day) - utcOf(cohortDay)) / DAY_MS);
  return offset > MAX_DAY_OFFSET ? `${MAX_DAY_OFFSET}+` : String(offset);
}

export function cohortAttributes(record: BetaRecord, day: string): Record<string, string> {
  return {
    cohort_day: record.cohortDay,
    cohort_week: record.cohortDay === LEGACY_COHORT ? LEGACY_COHORT : isoWeek(record.cohortDay),
    day_offset: dayOffset(record.cohortDay, day),
  };
}

export function readBetaRecord(storage: Storage = localStorage): BetaRecord | null {
  try {
    const raw = storage.getItem(BETA_METRICS_STORAGE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as Partial<BetaRecord>;
    if (typeof data.cohortDay !== 'string' || !Array.isArray(data.milestones)) return null;
    return {
      cohortDay: data.cohortDay,
      lastActiveDay: typeof data.lastActiveDay === 'string' ? data.lastActiveDay : null,
      milestones: data.milestones.filter((milestone): milestone is string => typeof milestone === 'string'),
    };
  } catch {
    return null;
  }
}

export function writeBetaRecord(record: BetaRecord, storage: Storage = localStorage): void {
  try {
    storage.setItem(BETA_METRICS_STORAGE_KEY, JSON.stringify(record));
  } catch {
    // Without storage the device is counted again at the next session.
  }
}
