import type { GoodId } from '../../core';
import { gameStore } from '../../store/gameStore';
import { readOnlyStore } from '../../store/readOnlyStore';

export function sellMarketGood(good: GoodId, quantity: number): boolean {
  if (readOnlyStore.getState().readOnly) return false;
  const { state, send } = gameStore.getState();
  send({ type: 'SellToMarket', good, quantity });
  return gameStore.getState().state !== state && !gameStore.getState().lastError;
}
