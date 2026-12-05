import { describe, expect, it } from 'vitest';
import { cohortAttributes, dayOffset, isoWeek, LEGACY_COHORT, parisDay } from './betaCohort';

describe('parisDay', () => {
  it('follows the Paris calendar, not UTC', () => {
    expect(parisDay(Date.UTC(2026, 11, 5, 22, 30))).toBe('2026-12-05');
    expect(parisDay(Date.UTC(2026, 11, 5, 23, 30))).toBe('2026-12-06');
  });
});

describe('isoWeek', () => {
  it('gives the ISO week, across a year boundary', () => {
    expect(isoWeek('2026-12-05')).toBe('2026-W49');
    expect(isoWeek('2027-01-01')).toBe('2026-W53');
    expect(isoWeek('2027-01-04')).toBe('2027-W01');
  });
});

describe('dayOffset', () => {
  it('counts days since the cohort day, capped at 90', () => {
    expect(dayOffset('2026-12-05', '2026-12-05')).toBe('0');
    expect(dayOffset('2026-12-05', '2026-12-12')).toBe('7');
    expect(dayOffset('2026-03-28', '2026-03-30')).toBe('2');
    expect(dayOffset('2026-01-01', '2026-12-05')).toBe('90+');
  });

  it('stays legacy for a device without a known cohort', () => {
    expect(cohortAttributes({ cohortDay: LEGACY_COHORT, lastActiveDay: null, milestones: [] }, '2026-12-05')).toEqual({ cohort_day: 'legacy', cohort_week: 'legacy', day_offset: 'legacy' });
  });
});
