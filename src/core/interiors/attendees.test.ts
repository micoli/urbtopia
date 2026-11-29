import { describe, expect, it } from 'vitest';
import { createBuilding, dispatch, newGame, type Building, type Command, type GameState } from '../index';
import { MAX_ATTENDEES, attendeesOf } from './attendees';

// No power plant: an Adaptation period keeps every building lit.
const city = (type: 'library' | 'hospital', tier = 3, adaptationUntil = Number.MAX_SAFE_INTEGER): GameState => ({
  ...newGame({ seed: 'attendees', now: 0 }),
  nextId: 100,
  urbs: 100_000,
  tutorial: null,
  adaptationUntil,
  buildings: [{ ...createBuilding(1, type, 55, 50, 0), tier }, { ...createBuilding(10, 'home', 58, 50, 0), tier: 6 },
    ...[11, 12, 13, 14, 15].map(id => ({ ...createBuilding(id, 'home', 20 + id, 20, 0), tier: 6 }))],
});
const send = (state: GameState, command: Command): GameState => {
  const result = dispatch(state, command, 0);
  if (!result.ok) throw new Error(result.error.key);
  return result.state;
};
const facility = (state: GameState): Building => state.buildings.find(candidate => candidate.id === 1)!;
const staffed = (type: 'library' | 'hospital', adaptationUntil?: number): GameState => {
  const furnished = send(city(type, 3, adaptationUntil), type === 'library' ? { type: 'PlaceInteriorFixture', buildingId: 1, fixture: 'libraryBookshelf', x: 0, y: 0, rotation: 0 } : { type: 'PlaceInteriorFixture', buildingId: 1, fixture: 'hospitalBed', x: 0, y: 0, rotation: 0 });
  return send(furnished, { type: 'HireInteriorStaff', buildingId: 1, role: type === 'library' ? 'librarian' : 'nurse' });
};

describe('Attendees of a Service interior', () => {
  it.each(['library', 'hospital'] as const)('shows none in a %s without Staff', type => {
    expect(attendeesOf(city(type), facility(city(type)))).toBe(0);
  });

  it.each(['library', 'hospital'] as const)('shows some in a staffed %s that serves Homes, never more than the maximum', type => {
    const state = staffed(type);
    const count = attendeesOf(state, facility(state));
    expect(count).toBeGreaterThan(0);
    expect(count).toBeLessThanOrEqual(MAX_ATTENDEES);
  });

  it('shows none when the facility has no power', () => {
    const state = staffed('library', 0);
    expect(attendeesOf(state, facility(state))).toBe(0);
  });

  it('shows none when no Home is served', () => {
    const state = staffed('library');
    const alone = { ...state, buildings: state.buildings.filter(building => building.type === 'library') };
    expect(attendeesOf(alone, facility(alone))).toBe(0);
  });
});
