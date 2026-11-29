import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { advance, createBuilding, newGame, type Building, type FixtureId, type GameState, type VenueFixture } from '../core';
import { parseEnvelope, serializeEnvelope } from './envelope';
import { exportEnvelope } from './transfer';
import { checkGameState } from './validate';

const put = (id: number, type: string, x: number, y: number, rotation: 0 | 1 | 2 | 3 = 0, extra: Partial<VenueFixture> = {}): VenueFixture => ({ id, type: type as FixtureId, x, y, rotation, ...extra });

function officeWithAgent(): Building {
  const fixtures = [put(1, 'taxOfficeIntakeDesk', 2, 0), put(2, 'taxOfficeArrivalTube', 2, 1), put(3, 'taxOfficeDesk', 2, 2, 1, { assigned: true }), put(4, 'taxOfficeReturnTube', 2, 3), put(5, 'taxOfficeArchive', 2, 4, 2)];
  return { ...createBuilding(1, 'taxOffice', 55, 57, 0), tier: 3, taxPass: { at: 3_600_000, amount: 123.5 }, interior: { fixtures, nextFixtureId: 6, staff: { taxAgent: 1 }, technicians: 1 } };
}

const cityWith = (...buildings: Building[]): GameState => ({ ...newGame({ seed: 'tax-office-save', now: 0 }), nextId: 100, buildings });

describe('the save of a Tax office', () => {
  it('keeps its interior, its Tax agent assigned to a Desk and its last pass', () => {
    const state = cityWith(officeWithAgent());
    const loaded = parseEnvelope(serializeEnvelope(state, 0));
    expect(loaded.ok).toBe(true);
    if (!loaded.ok) return;
    const office = loaded.state.buildings[0]!;
    expect(office.taxPass).toEqual({ at: 3_600_000, amount: 123.5 });
    expect(office.interior?.staff).toEqual({ taxAgent: 1 });
    expect(office.interior?.fixtures.find(fixture => fixture.type === 'taxOfficeDesk')?.assigned).toBe(true);
  });

  it('refuses a last pass on a building that is not a Tax office', () => {
    const home = { ...createBuilding(1, 'home', 55, 57, 0), taxPass: { at: 0, amount: 1 } };
    expect(checkGameState(cityWith(home)).ok).toBe(false);
  });

  it('refuses more Tax agents assigned than hired', () => {
    const office = officeWithAgent();
    const twoDesks = { ...office, interior: { ...office.interior!, fixtures: [...office.interior!.fixtures, put(6, 'taxOfficeDesk', 3, 2, 1, { assigned: true })], nextFixtureId: 7 } };
    expect(checkGameState(cityWith(twoDesks)).ok).toBe(false);
  });

  it('refuses a second Tax office, naming why', () => {
    const second = { ...createBuilding(2, 'taxOffice', 60, 57, 0) };
    expect(checkGameState(cityWith(officeWithAgent(), second))).toEqual({ ok: false, reason: 'buildings: more than one Tax office' });
  });

  it('refuses a Fixture of another building in the interior of a Tax office', () => {
    const office = officeWithAgent();
    const wrong = { ...office, interior: { ...office.interior!, fixtures: [put(1, 'packhousePacker', 2, 0)], nextFixtureId: 2, staff: undefined } };
    expect(checkGameState(cityWith(wrong)).ok).toBe(false);
  });

  it('survives an export and an import of the city', () => {
    const state = cityWith(officeWithAgent());
    const imported = parseEnvelope(exportEnvelope(state, 1_000, 'Taxville', {}));
    expect(imported.ok).toBe(true);
    if (!imported.ok) return;
    expect(imported.state.buildings[0]).toEqual(state.buildings[0]);
  });
});

describe('a save written before the Tax office', () => {
  const latest = readFileSync(new URL('./fixtures/save-v22.json', import.meta.url), 'utf8');

  it('loads, has no Tax office and takes no pass while time goes by', () => {
    const loaded = parseEnvelope(latest);
    expect(loaded.ok).toBe(true);
    if (!loaded.ok) return;
    expect(loaded.state.buildings.some(building => building.type === 'taxOffice')).toBe(false);
    const later = advance(loaded.state, loaded.state.lastSeen + 5 * 3_600_000).state;
    expect(later.buildings.every(building => building.taxPass === undefined)).toBe(true);
  });
});

