import { describe, expect, it } from 'vitest';
import { createBuilding, dispatch, newGame, type Command, type GameState } from '../index';
import { modelOfBuilding } from '../../scene/renderItems';

const now = 1_700_000_000_000;
const portId = 100;
const placement = { type: 'PlaceBuilding', buildingType: 'tradePort', x: 50, y: 48 } as const;

function city(): GameState {
  return {
    ...newGame({ seed: 'trade-port', now }),
    urbs: 10_000,
    nextId: portId,
    buildings: Array.from({ length: 4 }, (_, i) => ({
      ...createBuilding(i + 1, 'home', 45 + 3 * i, 58, 0), tier: 8,
    })),
    roads: [{ x: 50, y: 47, kind: 'road' }],
    waterTiles: [{ x: 50, y: 51 }],
    storage: { materials: {}, goods: { cement: 40, bricks: 32, planks: 32, steel: 56, tiles: 24, glass: 16 } },
  };
}

function succeed(state: GameState, command: Command): GameState {
  const result = dispatch(state, command, now);
  if (!result.ok) throw new Error(result.error.key);
  return result.state;
}

describe('Trade port', () => {
  it('requires a road in front and water behind, including for automatic rotation', () => {
    const state = city();
    expect(dispatch({ ...state, roads: [] }, placement, now)).toMatchObject({ ok: false, error: { key: 'error.needsRoad' } });
    expect(dispatch({ ...state, waterTiles: [{ x: 49, y: 48 }] }, placement, now)).toMatchObject({ ok: false, error: { key: 'error.needsWaterBehind' } });

    const rotated = { ...state, roads: [...state.roads, { x: 49, y: 48, kind: 'road' as const }], waterTiles: [{ x: 53, y: 48 }] };
    expect(succeed(rotated, placement).buildings.at(-1)).toMatchObject({ id: portId, rotation: 1 });
  });

  it('reveals the quay, warehouses and cranes as the three deliveries are completed', () => {
    const initial = city();
    let state = succeed(initial, placement);
    const port = () => state.buildings.find(building => building.id === portId)!;
    expect(state.urbs).toBe(initial.urbs - 2_500);
    expect(modelOfBuilding(port())).toBe('buildings/trade-port-site');

    const deliver = (phase: number, item: Extract<Command, { type: 'DeliverConstructionSupplies' }>['item'], quantity: number) => {
      state = succeed(state, { type: 'DeliverConstructionSupplies', buildingId: portId, phase, item, quantity });
    };
    deliver(0, 'cement', 40);
    deliver(0, 'bricks', 32);
    expect(modelOfBuilding(port())).toBe('buildings/trade-port-quay');
    deliver(1, 'planks', 32);
    deliver(1, 'steel', 24);
    deliver(1, 'tiles', 24);
    expect(modelOfBuilding(port())).toBe('buildings/trade-port-warehouses');
    deliver(2, 'steel', 32);
    deliver(2, 'glass', 16);
    expect(modelOfBuilding(port())).toBe('buildings/trade-port');
    expect(port().construction).toBeUndefined();
    expect(port().tier).toBe(1);
    expect(dispatch(state, { type: 'UpgradeBuilding', buildingId: portId }, now).ok).toBe(false);
  });
});
