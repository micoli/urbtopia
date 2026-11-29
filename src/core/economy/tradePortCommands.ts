import { constructionStockOf } from '../buildings/construction';
import type { CommandOutcome } from '../engine/commands';
import type { GameState } from '../engine/state';
import { isGood, type ItemId } from './items';
import { CARGO_CAPACITY, SHIP_INTERVAL_MS, cargoLines, cargoQuote, cargoSize, isExportItem, type TradePortData } from './tradePort';

export type TradePortCommand =
  | { readonly type: 'SetExportCargoQuantity'; readonly buildingId: number; readonly item: ItemId; readonly quantity: number }
  | { readonly type: 'ClearExportCargo'; readonly buildingId: number }
  | { readonly type: 'DepartExportCargo'; readonly buildingId: number };

export function handleTradePortCommand(state: GameState, command: TradePortCommand, now: number): CommandOutcome {
  const building = state.buildings.find(candidate => candidate.id === command.buildingId);
  if (building?.type !== 'tradePort') return { key: 'error.noTradePort' };
  if (building.construction) return { key: 'error.siteUnderConstruction' };

  const port: TradePortData = building.tradePort ?? { cargo: {} };
  const updatePort = (tradePort: TradePortData, nextState = state): CommandOutcome => ({
    state: { ...nextState, buildings: state.buildings.map(candidate => candidate === building ? { ...building, tradePort } : candidate) },
    events: [],
  });

  if (command.type === 'ClearExportCargo') return updatePort({ ...port, cargo: {} });
  if (command.type === 'SetExportCargoQuantity') {
    const { item, quantity } = command;
    if (!isExportItem(item) || !Number.isSafeInteger(quantity) || quantity < 0) return { key: 'error.invalidQuantity' };
    const current = port.cargo[item] ?? 0;
    if (cargoSize(port.cargo) - current + quantity > CARGO_CAPACITY) return { key: 'error.exportCargoFull' };
    if (quantity > current && quantity > constructionStockOf(state.storage, item)) return { key: 'error.exportCargoStock' };
    const cargo = { ...port.cargo };
    if (quantity === 0) delete cargo[item];
    else cargo[item] = quantity;
    return updatePort({ ...port, cargo });
  }

  if ((port.nextShipAt ?? 0) > now) return { key: 'error.exportShipUnavailable' };
  const lines = cargoLines(port.cargo);
  if (!lines.length) return { key: 'error.exportCargoEmpty' };
  if (lines.some(([item, quantity]) => quantity > constructionStockOf(state.storage, item))) return { key: 'error.exportCargoStock' };

  const goods = { ...state.storage.goods };
  const materials = { ...state.storage.materials };
  for (const [item, quantity] of lines) {
    if (isGood(item)) goods[item] = (goods[item] ?? 0) - quantity;
    else materials[item] = (materials[item] ?? 0) - quantity;
  }
  return updatePort({ cargo: {}, nextShipAt: now + SHIP_INTERVAL_MS }, {
    ...state,
    urbs: state.urbs + cargoQuote(state, port.cargo, now),
    storage: { ...state.storage, goods, materials },
  });
}
