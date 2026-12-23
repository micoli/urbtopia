import { describe, expect, it } from 'vitest';
import { validateGameState } from '../../persistence/validate';
import { dispatch } from '../engine/dispatch';
import { newGame } from '../engine/newGame';
import type { BuildingType, GameState } from '../engine/state';
import { BUILDING_ENTRIES } from './buildingDefinitions';
import { buildingNameRoll, canBeNamed, generatedNameSection } from './buildingNames';
import { createBuilding } from './buildingSpecs';

const cityWith = (type: BuildingType): GameState => ({ ...newGame({ seed: 'names', now: 0 }), buildings: [createBuilding(1, type, 50, 50, 0)], nextId: 2 });
const rename = (state: GameState, name: string) => {
  const result = dispatch(state, { type: 'RenameBuilding', buildingId: 1, name }, 0);
  if (!result.ok) throw new Error(result.error.key);
  return result.state;
};

describe('typed building names', () => {
  it.each(['home', 'office', 'busStop'] as const)('names a %s, trimming and capping the length', (type) => {
    expect(rename(cityWith(type), '  Central  ').buildings[0]!.name).toBe('Central');
    expect(rename(cityWith(type), 'x'.repeat(60)).buildings[0]!.name).toHaveLength(40);
  });

  it('goes back to the default name on an empty one', () => {
    expect('name' in rename(rename(cityWith('home'), 'Central'), '   ').buildings[0]!).toBe(false);
  });

  it.each(['tree', 'park', 'hedge', 'desertIsland', 'winterSnowman'] as const)('refuses to name a %s', (type) => {
    expect(dispatch(cityWith(type), { type: 'RenameBuilding', buildingId: 1, name: 'Bob' }, 0)).toMatchObject({ ok: false, error: { key: 'error.cannotBeNamed' } });
  });

  it('survives a save round trip, except on a decoration', () => {
    const named = rename(cityWith('home'), 'Central');
    expect(validateGameState(JSON.parse(JSON.stringify(named)))).toBeTruthy();
    expect(validateGameState({ ...named, buildings: [{ ...named.buildings[0]!, type: 'tree' }] })).toBeNull();
  });
});

describe('generated building names', () => {
  it('draws the same number for the same building of the same City, and spreads the others', () => {
    expect(buildingNameRoll('city', 7)).toBe(buildingNameRoll('city', 7));
    const rolls = Array.from({ length: 200 }, (_, id) => Math.floor(buildingNameRoll('city', id) * 10));
    expect(new Set(rolls).size).toBe(10);
  });

  it('gives a section to every building that can be named, but the stops', () => {
    const missing = BUILDING_ENTRIES.filter(({ id, kind }) => canBeNamed(id) && kind !== 'transitStop' && !generatedNameSection(id));
    expect(missing.map(({ id }) => id)).toEqual([]);
    expect(generatedNameSection('busStop')).toBeNull();
  });
});
