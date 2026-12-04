import { compartmentOf, isItemUnlocked, storageCapacity, storageUsed, type Compartment, type GameState, type TradeLine } from '../core';

export interface StorageShortfall {
  compartment: Compartment;
  missing: number;
}

export interface Shortfall {
  locked: boolean;
  storage: StorageShortfall[];
  urbs: number;
}

export function storageShortfall(state: GameState, lot: readonly TradeLine[]): StorageShortfall[] {
  const used = storageUsed(state.storage);
  const capacity = storageCapacity(state);
  const added = new Map<Compartment, number>();
  for (const line of lot) {
    const compartment = compartmentOf(line.item);
    added.set(compartment, (added.get(compartment) ?? 0) + line.quantity);
  }
  return [...added].map(([compartment, quantity]) => ({ compartment, missing: used[compartment] + quantity - capacity[compartment] })).filter((entry) => entry.missing > 0);
}

// What stops the open City from accepting a Lot at a price.
export function offerShortfall(state: GameState, lot: readonly TradeLine[], price: number): Shortfall {
  return {
    locked: lot.some((line) => !isItemUnlocked(state, line.item as Parameters<typeof isItemUnlocked>[1])),
    storage: storageShortfall(state, lot),
    urbs: Math.max(0, Math.ceil(price - state.urbs)),
  };
}

export function isShort(shortfall: Shortfall): boolean {
  return shortfall.locked || shortfall.storage.length > 0 || shortfall.urbs > 0;
}
