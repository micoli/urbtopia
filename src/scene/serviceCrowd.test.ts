import { describe, expect, it } from 'vitest';
import type { VenueFixture } from '../core';
import { planAttendees } from './serviceCrowd';

const fixture = (id: number, type: VenueFixture['type'], x: number, y: number, rotation: VenueFixture['rotation'] = 0): VenueFixture => ({ id, type, x, y, rotation });
const library = [fixture(1, 'libraryBookshelf', 0, 0), fixture(2, 'libraryChair', 2, 3), fixture(3, 'libraryChair', 4, 3)];
const room = (count: number, fixtures: readonly VenueFixture[] = library) => planAttendees({ size: 6, entrance: { x: 3, y: 0 }, fixtures, count });

describe('Attendees crowd', () => {
  it('shows nobody for a count of zero', () => {
    expect(room(0)).toEqual([]);
  });

  it('seats the Attendees on seats first, then stands them at the other Fixtures', () => {
    const figures = room(3);
    expect(figures.filter(figure => figure.kind === 'diner').map(figure => `${figure.x}:${figure.y}`).sort()).toEqual(['2:3', '4:3']);
    expect(figures.filter(figure => figure.kind === 'gamer')).toHaveLength(1);
  });

  it('falls back on free cells near the entrance when no Fixture is left', () => {
    const figures = room(5, []);
    expect(figures).toHaveLength(5);
    expect(figures.every(figure => figure.kind === 'queue')).toBe(true);
  });

  it('never stacks two figures on a cell or a Fixture, and never shows more than asked', () => {
    const figures = room(12);
    const used = figures.map(figure => `${figure.x}:${figure.y}`);
    expect(new Set(used).size).toBe(used.length);
    expect(figures.length).toBeLessThanOrEqual(12);
    expect(used).not.toContain('3:0');
    expect(used).not.toContain('0:0');
  });
});
