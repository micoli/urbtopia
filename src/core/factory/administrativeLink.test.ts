import { describe, expect, it } from 'vitest';
import type { FixtureId, Rotation, VenueFixture } from '../index';
import { interiorLinksOf } from './interiorLinks';
import { linePathsOf } from './interiorLine';

let nextId = 1;
const put = (type: FixtureId, x: number, y: number, rotation: Rotation = 0, broken = false): VenueFixture => ({ id: nextId++, type, x, y, rotation, ...(broken ? { broken: true as const } : {}) });

// A Shaft and a Motor bring the Drive in from the right of a Fixture at (x, y).
const driven = (x: number, y: number): VenueFixture[] => [put('taxOfficeShaft' as FixtureId, x + 1, y, 1), put('taxOfficeMotor' as FixtureId, x + 2, y, 1)];

// An Intake desk on the back wall, its Arrival tube, a Desk turned so that it takes the Files in from above and gives them out below, its Return tube and an Archive.
const chain = (): VenueFixture[] => [
  put('taxOfficeIntakeDesk' as FixtureId, 2, 0), ...driven(2, 0), put('taxOfficeArrivalTube' as FixtureId, 2, 1),
  put('taxOfficeDesk' as FixtureId, 2, 2, 1), ...driven(2, 2), put('taxOfficeReturnTube' as FixtureId, 2, 3), put('taxOfficeArchive' as FixtureId, 2, 4, 2),
];

const lined = (fixtures: VenueFixture[]): string[] => fixtures.filter(fixture => interiorLinksOf(fixtures).lined.has(fixture.id)).map(fixture => fixture.type).sort();

describe('the Link of an Administrative interior', () => {
  it('links the Desk when the Arrival tubes bring Files to it and the Return tubes take them to an Archive', () => {
    expect(lined(chain())).toEqual(['taxOfficeArchive', 'taxOfficeArrivalTube', 'taxOfficeDesk', 'taxOfficeIntakeDesk', 'taxOfficeReturnTube'].sort());
  });

  it('draws the Files along the tubes, from the Intake desk to the Archive', () => {
    expect(linePathsOf(chain())).toHaveLength(1);
  });

  it('never joins an Arrival tube to an Archive or a Return tube to a Desk', () => {
    const skipped = [put('taxOfficeIntakeDesk' as FixtureId, 2, 0), ...driven(2, 0), put('taxOfficeArrivalTube' as FixtureId, 2, 1), put('taxOfficeArchive' as FixtureId, 2, 2, 2)];
    expect(interiorLinksOf(skipped).lined.size).toBe(0);
    const intoDesk = [put('taxOfficeIntakeDesk' as FixtureId, 2, 0), ...driven(2, 0), put('taxOfficeReturnTube' as FixtureId, 2, 1), put('taxOfficeDesk' as FixtureId, 2, 2, 1), ...driven(2, 2), put('taxOfficeReturnTube' as FixtureId, 2, 3), put('taxOfficeArchive' as FixtureId, 2, 4, 2)];
    expect(interiorLinksOf(intoDesk).lined.size).toBe(0);
  });

  it('stops at a Desk that has no Drive, at a broken tube and at a gap', () => {
    const undriven = chain().filter(fixture => !(fixture.x >= 3 && fixture.y === 2));
    expect(interiorLinksOf(undriven).lined.size).toBe(0);
    const broken = chain().map(fixture => (fixture.type === 'taxOfficeReturnTube' ? { ...fixture, broken: true as const } : fixture));
    expect(interiorLinksOf(broken).lined.size).toBe(0);
    const gap = chain().filter(fixture => fixture.type !== 'taxOfficeArrivalTube');
    expect(interiorLinksOf(gap).lined.size).toBe(0);
  });

  it('counts the Desk among the Machines that have their Drive', () => {
    const fixtures = chain();
    const desk = fixtures.find(fixture => fixture.type === 'taxOfficeDesk')!;
    expect(interiorLinksOf(fixtures).linked.has(desk.id)).toBe(true);
  });
});
