import type { FixtureSide, FixtureMedium, PortDirection } from './venueVocabulary';
import type { FixtureSpec } from './fixtures';

const sidesOn = (spec: Pick<FixtureSpec, 'ports'>, media: readonly FixtureMedium[], direction?: PortDirection): readonly FixtureSide[] =>
  (spec.ports ?? []).filter(port => media.includes(port.medium) && (direction === undefined || port.direction === direction)).map(port => port.side);

// The sides through which Drive passes or enters: those of a Gear's rim among them.
export const driveSidesOf = (spec: Pick<FixtureSpec, 'ports'>): readonly FixtureSide[] => sidesOn(spec, ['drive', 'gear']);

// The sides of a Gear that are its rim: they mesh with the rim of the next Gear.
export const rimSidesOf = (spec: Pick<FixtureSpec, 'ports'>): readonly FixtureSide[] => sidesOn(spec, ['gear']);

export const flowSidesOf = (spec: Pick<FixtureSpec, 'ports'>): readonly FixtureSide[] => sidesOn(spec, ['flow']);

// The media a Line travels: Packets, and the Files of an Administrative interior on the Arrival tubes and on the Return tubes.
const LINE_MEDIA: readonly FixtureMedium[] = ['line', 'arrival', 'return'];

// The sides through which Packets come into a Line Fixture, and those through which they leave it.
export const lineInSidesOf = (spec: Pick<FixtureSpec, 'ports'>): readonly FixtureSide[] => sidesOn(spec, LINE_MEDIA, 'in');

export const lineOutSidesOf = (spec: Pick<FixtureSpec, 'ports'>): readonly FixtureSide[] => sidesOn(spec, LINE_MEDIA, 'out');

// The medium of the Line port on a side of a Fixture: Fixtures only link through ports of the same medium, so the Arrival tubes and the Return tubes never join.
export const lineMediumAt = (spec: Pick<FixtureSpec, 'ports'>, side: FixtureSide, direction: 'in' | 'out'): FixtureMedium | undefined =>
  (spec.ports ?? []).find(port => LINE_MEDIA.includes(port.medium) && port.side === side && port.direction === direction)?.medium;
