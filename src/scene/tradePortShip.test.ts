import { describe, expect, it } from 'vitest';
import { createBuilding, newGame, type Building } from '../core';
import { renderItemsOf } from './renderItems';

const now = 1_700_000_000_000;
const SHIP = 'buildings/trade-port-ship';

function shipsOf(port: Building) {
  const state = { ...newGame({ seed: 'ship', now }), buildings: [port], lastSeen: now };
  return renderItemsOf(state).filter(item => item.model === SHIP);
}

describe('Trade port cargo ship', () => {
  const port = createBuilding(1, 'tradePort', 50, 50, 0);

  it('is moored on the water side of the quay while a ship is available', () => {
    const [ship] = shipsOf(port);
    expect(ship).toMatchObject({ x: 50 + 2 - 1.38, z: 50 + 1.5 + 1.8, buildingId: 1 });
  });

  it('turns with the port', () => {
    const [ship] = shipsOf({ ...port, rotation: 1 });
    expect(ship?.rotation).toBe(1);
  });

  it('is away until the next ship is due', () => {
    expect(shipsOf({ ...port, tradePort: { cargo: {}, nextShipAt: now + 1000 } })).toHaveLength(0);
    expect(shipsOf({ ...port, tradePort: { cargo: {}, nextShipAt: now } })).toHaveLength(1);
  });

  it('is absent while the port is under construction', () => {
    expect(shipsOf({ ...port, construction: { phase: 0, supplies: {} } as Building['construction'] })).toHaveLength(0);
  });
});
