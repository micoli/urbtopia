import { fixtureTiles, type Coord, type FixtureId, type VenueFixture } from '../core';
import { reachableCells, worldOf } from './venueAgents';
import { AROUND, FRONT, facingTo, gap, keyOf, type Figure } from './venueCrowd';

export interface AttendeeInput {
  size: number;
  entrance: Coord;
  fixtures: readonly VenueFixture[];
  count: number;
}

// Where Readers and Patients sit, and where they stand to read a shelf or wait at a counter or a cabinet.
const SEATS: readonly FixtureId[] = ['libraryChair', 'libraryArmchair', 'hospitalWaitingChair', 'hospitalBed'];
const STANDS: readonly FixtureId[] = ['libraryBookshelf', 'libraryCardCatalog', 'libraryLendingDesk', 'hospitalMedicineCabinet'];

// The Attendees of a Service interior: seated first, then standing at a Fixture, then on free cells near the entrance. A picture of the aggregate, never saved.
export function planAttendees({ size, entrance, fixtures, count }: AttendeeInput): Figure[] {
  if (count <= 0) return [];
  const taken = new Set<string>([keyOf(entrance), ...fixtures.flatMap(fixtureTiles).map(keyOf)]);
  const reachable = reachableCells(worldOf(size, entrance, fixtures));
  const free = (cell: Coord) => cell.x >= 0 && cell.y >= 0 && cell.x < size && cell.y < size && !taken.has(keyOf(cell)) && reachable.has(keyOf(cell));
  const figures: Figure[] = [];
  const add = (kind: Figure['kind'], cell: Coord, target: Coord): void => {
    taken.add(keyOf(cell));
    figures.push({ kind, x: cell.x, y: cell.y, facing: facingTo(cell, target) });
  };
  const hasRoom = () => figures.length < count;
  const byId = (a: VenueFixture, b: VenueFixture) => a.id - b.id;

  for (const seat of fixtures.filter(fixture => SEATS.includes(fixture.type)).sort(byId)) {
    if (!hasRoom()) break;
    if (!AROUND.some(offset => reachable.has(keyOf({ x: seat.x + offset.x, y: seat.y + offset.y })))) continue;
    const front = FRONT[seat.rotation % 4]!;
    figures.push({ kind: 'diner', x: seat.x, y: seat.y, facing: facingTo(seat, { x: seat.x + front.x, y: seat.y + front.y }) });
  }
  for (const stand of fixtures.filter(fixture => STANDS.includes(fixture.type)).sort(byId)) {
    if (!hasRoom()) break;
    const front = FRONT[stand.rotation % 4]!;
    const spot = fixtureTiles(stand).flatMap(tile => [front, ...AROUND].map(offset => ({ cell: { x: tile.x + offset.x, y: tile.y + offset.y }, tile }))).find(candidate => free(candidate.cell));
    if (spot) add('gamer', spot.cell, spot.tile);
  }

  const around: Coord[] = [];
  for (let x = 0; x < size; x++) for (let y = 0; y < size; y++) if (free({ x, y })) around.push({ x, y });
  for (const cell of around.sort((a, b) => gap(a, entrance) - gap(b, entrance) || a.y - b.y || a.x - b.x)) {
    if (!hasRoom()) break;
    add('queue', cell, entrance);
  }
  return figures;
}
