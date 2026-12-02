import { describe, expect, it } from 'vitest';
import { parseEnvelope, serializeEnvelope } from '../../persistence/envelope';
import { createBuilding, dispatch, newGame, type Command, type GameState } from '../index';
import { itemValue } from './items';
import { marketQuote } from './market';
import { SHIP_INTERVAL_MS } from './tradePort';

const now = 1_700_000_000_000;
const buildingId = 65;
const port = createBuilding(buildingId, 'tradePort', 50, 50, 0);
const depart = { type: 'DepartExportCargo', buildingId } as const;
const clear = { type: 'ClearExportCargo', buildingId } as const;
const setQuantity = (item: 'planks' | 'wood', quantity: number) => ({ type: 'SetExportCargoQuantity', buildingId, item, quantity } as const);

function city(): GameState {
  return {
    ...newGame({ seed: 'trade-port-exports', now }),
    nextId: buildingId + 1,
    buildings: [port],
    storage: { goods: { planks: 300 }, materials: { wood: 25 } },
    market: { planks: { points: 65, updatedAt: now } },
  };
}

function apply(state: GameState, command: Command, at = now): GameState {
  const result = dispatch(state, command, at);
  if (!result.ok) throw new Error(result.error.key);
  return result.state;
}

describe('Trade port exports', () => {
  it('saves a mixed draft and sells it at the current market quote with a premium', () => {
    const initial = city();
    const draft = apply(apply(initial, setQuantity('planks', 15)), setQuantity('wood', 10));
    expect(draft.storage).toEqual(initial.storage);
    const loaded = parseEnvelope(serializeEnvelope(draft, now));
    if (!loaded.ok) throw new Error(loaded.reason);
    const departureTime = now + 60_000;
    const expected = Math.ceil(1.25 * (marketQuote(draft, 'planks', 15, departureTime).total + itemValue('wood') * 10));
    const after = apply(loaded.state, depart, departureTime);
    expect(after.urbs - loaded.state.urbs).toBe(expected);
    expect(after.storage).toEqual({ goods: { planks: 285 }, materials: { wood: 15 } });
    expect(after.market).toEqual(draft.market);
    expect(after.buildings[0]?.tradePort).toEqual({ cargo: {}, nextShipAt: departureTime + SHIP_INTERVAL_MS });
    const nextDraft = apply(after, setQuantity('wood', 1), departureTime);
    expect(dispatch(nextDraft, depart, departureTime + SHIP_INTERVAL_MS - 1)).toMatchObject({ ok: false, error: { key: 'error.exportShipUnavailable' } });
    expect(dispatch(nextDraft, depart, departureTime + SHIP_INTERVAL_MS).ok).toBe(true);
  });

  it('enforces total capacity and keeps a draft editable when the stock drops', () => {
    const initial = city();
    const draft = apply(initial, setQuantity('planks', 195));
    expect(dispatch(draft, setQuantity('wood', 6), now)).toMatchObject({ ok: false, error: { key: 'error.exportCargoFull' } });
    const mixed = apply(draft, setQuantity('wood', 5));
    const short = { ...mixed, storage: { ...mixed.storage, goods: { planks: 180 } } };
    expect(dispatch(short, depart, now)).toMatchObject({ ok: false, state: short, error: { key: 'error.exportCargoStock' } });
    const edited = apply(short, setQuantity('planks', 194));
    expect(edited.buildings[0]?.tradePort?.cargo).toEqual({ planks: 194, wood: 5 });
    expect(apply(edited, clear).buildings[0]?.tradePort?.cargo).toEqual({});
  });

  it('refuses cargo operations on an unfinished port', () => {
    const state = { ...city(), buildings: [{ ...port, construction: { phase: 0, delivered: {} } }] };
    expect(dispatch(state, setQuantity('wood', 1), now)).toMatchObject({ ok: false, error: { key: 'error.siteUnderConstruction' } });
  });
});
