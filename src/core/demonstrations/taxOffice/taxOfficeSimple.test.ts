import { expect, it } from 'vitest';
import { assignedFixturesOf, interiorLinksOf } from '../../index';
import { roomOf } from '../lineInterior';
import { compileDemonstration } from '../scenario';
import { taxOfficeSimple } from './taxOfficeSimple';

it('ends with a Desk linked to an Archive and a Tax agent assigned to it', () => {
  const steps = compileDemonstration(taxOfficeSimple);
  expect(steps).toHaveLength(9);
  const room = roomOf(steps.at(-1)!.state);
  const fixtures = room.interior?.fixtures ?? [];
  const desk = fixtures.find(fixture => fixture.type === 'taxOfficeDesk')!;
  expect(interiorLinksOf(fixtures).lined.has(desk.id)).toBe(true);
  expect(assignedFixturesOf(room.interior, 'taxAgent').map(fixture => fixture.id)).toEqual([desk.id]);
  expect(room.interior?.staff?.taxAgent).toBe(1);
});
