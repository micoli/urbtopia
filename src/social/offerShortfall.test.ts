import { describe, expect, it } from 'vitest';
import { createBuilding, newGame, storageCapacity, type GameState } from '../core';
import { isShort, offerShortfall } from './offerShortfall';

const base: GameState = { ...newGame({ seed: 'shortfall', now: 0 }), buildings: [createBuilding(1, 'storehouse', 55, 55, 0)], nextId: 2 };
const withStock = (wood: number, urbs: number): GameState => ({ ...base, urbs, storage: { materials: { wood }, goods: {} } as GameState['storage'] });

describe('offerShortfall', () => {
  const room = storageCapacity(base).materials;

  it('is nothing when the Lot fits and the price is covered', () => {
    expect(isShort(offerShortfall(withStock(0, 100), [{ item: 'wood', quantity: 1 }], 100))).toBe(false);
  });

  it('says how much storage room is missing, per compartment', () => {
    expect(offerShortfall(withStock(room - 2, 0), [{ item: 'wood', quantity: 5 }], 0).storage).toEqual([{ compartment: 'materials', missing: 3 }]);
  });

  it('says how many Urbs are missing', () => {
    expect(offerShortfall(withStock(0, 40), [{ item: 'wood', quantity: 1 }], 100).urbs).toBe(60);
  });
});
