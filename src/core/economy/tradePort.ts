import { isGood, isMaterial, itemValue, type ItemId } from './items';
import { marketQuote } from './market';
import type { GameState } from '../engine/state';

export type ExportCargo = Partial<Record<ItemId, number>>;

export interface TradePortData {
  cargo: ExportCargo;
  nextShipAt?: number;
}

export const CARGO_CAPACITY = 200;
export const SHIP_INTERVAL_MS = 3_600_000;

export function cargoLines(cargo: ExportCargo): [ItemId, number][] {
  return Object.entries(cargo) as [ItemId, number][];
}

export function cargoSize(cargo: ExportCargo): number {
  return cargoLines(cargo).reduce((total, [, quantity]) => total + quantity, 0);
}

export function isExportItem(item: string): item is ItemId {
  return isGood(item) || isMaterial(item);
}

export function cargoQuote(state: GameState, cargo: ExportCargo, now: number): number {
  const base = cargoLines(cargo).reduce((total, [item, quantity]) => total + (
    isGood(item) ? marketQuote(state, item, quantity, now).total : itemValue(item) * quantity
  ), 0);
  return Math.ceil(base * 1.25);
}
