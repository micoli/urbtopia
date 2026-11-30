import { describe, expect, it } from 'vitest';
import { createBuilding, dispatch, hasAdministrativeInterior, hasFloorEngine, hasProductionInterior, hasServiceInterior, interiorProfileOf, newGame, type GameState } from '../index';
import { interiorKindOf } from '../factory/interiorCommands';
import { interiorPostsOf } from './interiorStaff';

const office = (tier = 1) => ({ ...createBuilding(1, 'taxOffice', 55, 57, 0), tier });
const cityWith = (tier = 1): GameState => ({ ...newGame({ seed: 'administrative', now: 0 }), urbs: 100_000, buildings: [office(tier)] });

describe('the Administrative interior of a Tax office', () => {
  it('is a family of its own that runs on the floor engine of the Production interiors', () => {
    expect(interiorProfileOf('taxOffice')?.family).toBe('administrative');
    expect(hasAdministrativeInterior(office())).toBe(true);
    expect(hasFloorEngine(office())).toBe(true);
    expect(hasProductionInterior(office())).toBe(false);
    expect(hasServiceInterior(office())).toBe(false);
    expect(interiorKindOf(office())).toBe('taxOffice');
  });

  it('grows its room with the Tier', () => {
    const sizes = [1, 2, 3, 4, 5].map(tier => interiorProfileOf('taxOffice')!.gridSize(tier));
    expect(sizes).toEqual([...sizes].sort((a, b) => a - b));
    expect(sizes[4]).toBeGreaterThan(sizes[0]!);
  });

  it('gives two posts of Tax agent per Tier and a Technician from the third Tier', () => {
    expect([1, 2, 3, 4, 5].map(tier => interiorPostsOf('taxOffice', 'taxAgent', tier))).toEqual([2, 4, 6, 8, 10]);
    expect([1, 2, 3, 4, 5].map(tier => interiorProfileOf('taxOffice')!.technicianPosts(tier))).toEqual([0, 0, 1, 1, 2]);
  });

  it('hires and releases a Tax agent', () => {
    const hired = dispatch(cityWith(), { type: 'HireInteriorStaff', buildingId: 1, role: 'taxAgent' }, 0);
    expect(hired.ok && hired.state.buildings[0]!.interior?.staff?.taxAgent).toBe(1);
    if (!hired.ok) return;
    const released = dispatch(hired.state, { type: 'ReleaseInteriorStaff', buildingId: 1, role: 'taxAgent' }, 0);
    expect(released.ok && (released.state.buildings[0]!.interior?.staff?.taxAgent ?? 0)).toBe(0);
  });

  it('hires and releases a Technician from the third Tier', () => {
    const early = dispatch(cityWith(2), { type: 'HireInteriorTechnician', buildingId: 1 }, 0);
    expect(early.ok).toBe(false);
    const hired = dispatch(cityWith(3), { type: 'HireInteriorTechnician', buildingId: 1 }, 0);
    expect(hired.ok && hired.state.buildings[0]!.interior?.technicians).toBe(1);
    if (!hired.ok) return;
    const released = dispatch(hired.state, { type: 'ReleaseInteriorTechnician', buildingId: 1 }, 0);
    expect(released.ok && (released.state.buildings[0]!.interior?.technicians ?? 0)).toBe(0);
  });

  it('refuses a Tax agent past the posts of the Tier', () => {
    let state = cityWith();
    for (let index = 0; index < 2; index += 1) {
      const outcome = dispatch(state, { type: 'HireInteriorStaff', buildingId: 1, role: 'taxAgent' }, 0);
      if (outcome.ok) state = outcome.state;
    }
    const third = dispatch(state, { type: 'HireInteriorStaff', buildingId: 1, role: 'taxAgent' }, 0);
    expect(third.ok).toBe(false);
  });

  it('assigns a hired Tax agent to a Desk and frees him again', () => {
    const homes = Array.from({ length: 40 }, (_, index) => ({ ...createBuilding(10 + index, 'home', 10 + (index % 20), 20 + 3 * Math.floor(index / 20), 0), tier: 8 }));
    let state: GameState = { ...cityWith(), buildings: [office(), ...homes] };
    const play = (command: Parameters<typeof dispatch>[1]) => {
      const outcome = dispatch(state, command, 0);
      expect(outcome.ok ? 'ok' : outcome.error.key, command.type).toBe('ok');
      if (outcome.ok) state = outcome.state;
    };
    play({ type: 'PlaceInteriorFixture', buildingId: 1, fixture: 'taxOfficeDesk', x: 2, y: 2, rotation: 1 });
    play({ type: 'HireInteriorStaff', buildingId: 1, role: 'taxAgent' });
    const desk = state.buildings[0]!.interior!.fixtures[0]!;
    play({ type: 'AssignInteriorStaff', buildingId: 1, fixtureId: desk.id });
    expect(state.buildings[0]!.interior!.fixtures[0]!.assigned).toBe(true);
    const second = dispatch(state, { type: 'AssignInteriorStaff', buildingId: 1, fixtureId: desk.id }, 0);
    expect(second.ok).toBe(false);
    play({ type: 'ReleaseInteriorStaff', buildingId: 1, role: 'taxAgent' });
    expect(state.buildings[0]!.interior!.fixtures[0]!.assigned).toBeUndefined();
  });
});
