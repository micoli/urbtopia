import { describe, expect, it } from 'vitest';
import { advance, createBuilding, dispatch, newGame, footprintTiles, frontTiles, jobsOf, economicPower, saleIntervalOf, type Command, type GameState } from '../index';
import { parseEnvelope, serializeEnvelope } from '../../persistence/envelope';
import { modelOfBuilding } from '../../scene/renderItems';
import '../clubs/sports';
import { advanceChampionships, championshipBoundaries, CHAMPIONSHIP } from '../clubs/championship';
import { foundClub } from '../clubs/clubCommands';
import { sportVenuesReaching } from '../leisure/leisure';
import { artistOffer } from '../tourism/artists';
import { gatheringCapacityOf } from '../tourism/gatherings';
import { serviceCoverage } from '../services/services';
import { sellsTickets } from '../tourism/tourists';

const now = 1_700_000_000_000;
const placement = { type: 'PlaceBuilding', buildingType: 'marketHall', x: 56, y: 55, rotation: 0 } as const;
const secondPlacement = { ...placement, x: 60 };
const siteId = 100;

function city(): GameState {
  const initial = newGame({ seed: 'market-hall', now });
  return {
    ...initial,
    urbs: 10_000,
    nextId: siteId,
    buildings: Array.from({ length: 2 }, (_, i) => ({
      ...createBuilding(i + 1, 'home', 58 + 3 * i, 61, 0), tier: 8,
    })),
    roads: [placement, secondPlacement].flatMap(({ x, y, rotation }) =>
      frontTiles('marketHall', x, y, rotation).map(tile => ({ ...tile, kind: 'road' as const }))),
    storage: {
      materials: { wood: 24, textile: 12 },
      goods: { cement: 25, bricks: 24, planks: 20, steel: 12, tiles: 20, glass: 12, bread: 5, cheese: 5 },
    },
  };
}

function succeed(state: GameState, command: Command): GameState {
  const result = dispatch(state, command, now);
  if (!result.ok) throw new Error(result.error.key);
  return result.state;
}

function saveAndReload(state: GameState): GameState {
  const result = parseEnvelope(serializeEnvelope(state, now));
  if (!result.ok) throw new Error(result.detail ?? result.reason);
  return result.state;
}

const hall = (state: GameState) => state.buildings.find(building => building.id === siteId)!;
const supply = (phase: number, item: Extract<Command, { type: 'DeliverConstructionSupplies' }>['item'], quantity: number) =>
  ({ type: 'DeliverConstructionSupplies', buildingId: siteId, phase, item, quantity } as const);

describe('Market hall construction', () => {
  it('reserves one footprint and keeps its construction separate from operations until the final delivery', () => {
    const initial = city();
    expect(dispatch({ ...initial, buildings: initial.buildings.slice(0, 1) }, placement, now)).toMatchObject({ ok: false, error: { key: 'error.itemLocked' } });
    expect(dispatch({ ...initial, roads: [] }, placement, now)).toMatchObject({ ok: false, error: { key: 'error.needsAccess' } });

    let state = succeed(initial, placement);
    expect(state.urbs).toBe(initial.urbs - 1000);
    expect(footprintTiles(hall(state))).toHaveLength(6);
    expect(dispatch(state, secondPlacement, now)).toMatchObject({ ok: false, error: { key: 'error.buildingLimitReached' } });
    expect(dispatch(state, { type: 'StockShop', buildingId: siteId, good: 'bread' }, now)).toMatchObject({ ok: false, error: { key: 'error.siteUnderConstruction' } });
    expect(jobsOf(hall(state))).toBe(0);
    expect(economicPower(hall(state))).toBe(0);
    expect(modelOfBuilding(hall(state))).toBe('buildings/market-hall-site');

    state = saveAndReload(succeed(state, supply(0, 'cement', 7)));
    expect(state.storage.goods.cement).toBe(18);
    expect(hall(state).construction).toEqual({ phase: 0, delivered: { cement: 7 } });
    expect(dispatch(state, supply(0, 'cement', 14), now)).toMatchObject({ ok: false, error: { key: 'error.invalidQuantity' } });
    expect(dispatch(state, supply(0, 'wood', 1), now)).toMatchObject({ ok: false, error: { key: 'error.invalidQuantity' } });

    state = succeed(succeed(state, supply(0, 'bricks', 24)), supply(0, 'cement', 13));
    expect(modelOfBuilding(hall(state))).toBe('buildings/market-hall-foundations');
    expect(dispatch(state, supply(0, 'cement', 1), now)).toMatchObject({ ok: false, error: { key: 'error.notConstructionSite' } });
    expect(dispatch({ ...state, storage: { ...state.storage, materials: {} } }, supply(1, 'wood', 1), now)).toMatchObject({ ok: false, error: { key: 'error.missingMaterials' } });
    state = succeed(succeed(succeed(state, supply(1, 'wood', 24)), supply(1, 'planks', 20)), supply(1, 'steel', 12));
    expect(modelOfBuilding(hall(state))).toBe('buildings/market-hall-frame');
    expect(state.storage.materials.wood).toBe(0);
    expect(hall(state).stacks).toHaveLength(0);

    state = saveAndReload(succeed(succeed(succeed(state, supply(2, 'textile', 12)), supply(2, 'tiles', 20)), supply(2, 'glass', 12)));
    expect(modelOfBuilding(hall(state))).toBe('buildings/market-hall');
    expect(hall(state)).toMatchObject({ id: siteId, x: placement.x, y: placement.y, rotation: placement.rotation, tier: 1, slotCount: 12 });
    expect(hall(state).construction).toBeUndefined();
    expect(hall(state).stacks).toHaveLength(12);
    expect(jobsOf(hall(state))).toBeGreaterThan(0);
    expect(dispatch(state, { type: 'UpgradeBuilding', buildingId: siteId }, now).ok).toBe(false);

    state = succeed(succeed(state, { type: 'StockShop', buildingId: siteId, good: 'bread' }), { type: 'StockShop', buildingId: siteId, good: 'cheese' });
    const firstSale = now + saleIntervalOf(hall(state));
    expect(hall(state).stacks.slice(0, 2).map(stack => stack.nextSaleAt)).toEqual([firstSale, firstSale]);
    expect(hall(advance(state, firstSale).state).stacks.slice(0, 2).map(stack => stack.stock)).toEqual([4, 4]);
  });

  it('frees the footprint and build allowance on abandonment while keeping delivered stock spent', () => {
    const state = succeed(succeed(city(), placement), supply(0, 'cement', 7));
    const abandoned = succeed(state, { type: 'AbandonConstruction', buildingId: siteId });
    expect(abandoned.storage.goods.cement).toBe(18);
    expect(abandoned.urbs).toBe(state.urbs);
    expect(hall(abandoned)).toBeUndefined();
    expect(dispatch(abandoned, placement, now).ok).toBe(true);
  });
});

describe('Football stadium construction', () => {
  const stadiumPlacement = { ...placement, buildingType: 'footballStadium', x: 50, y: 50 } as const;
  const stadium = hall;

  function stadiumCity(): GameState {
    return {
      ...city(),
      buildings: Array.from({ length: 4 }, (_, i) => ({ ...createBuilding(i + 1, 'home', 51 + 3 * i, 62, 0), tier: 8 })),
      roads: frontTiles('footballStadium', stadiumPlacement.x, stadiumPlacement.y, stadiumPlacement.rotation).map(tile => ({ ...tile, kind: 'road' })),
      storage: { materials: {}, goods: { cement: 180, bricks: 80, steel: 160, glass: 60 } },
    };
  }

  it('opens the original stadium only after all three phases have been delivered', () => {
    let state = succeed(stadiumCity(), stadiumPlacement);
    expect(state.urbs).toBe(5000);
    expect(footprintTiles(stadium(state))).toHaveLength(108);
    expect(modelOfBuilding(stadium(state))).toBe('buildings/football-stadium-site');
    expect(sellsTickets(stadium(state))).toBe(false);
    expect(sportVenuesReaching(state, state.buildings[0]!)).toEqual([]);
    expect(foundClub(state, siteId)).toEqual({ key: 'error.siteUnderConstruction' });
    expect(championshipBoundaries(state, now)).toEqual([]);
    expect(advanceChampionships(state, now + 86_400_000)).toBe(state);

    state = saveAndReload(succeed(state, supply(0, 'cement', 30)));
    expect(stadium(state).construction?.delivered).toEqual({ cement: 30 });
    state = succeed(succeed(state, supply(0, 'cement', 70)), supply(0, 'bricks', 80));
    expect(modelOfBuilding(stadium(state))).toBe('buildings/football-stadium-foundations');
    state = succeed(succeed(state, supply(1, 'cement', 80)), supply(1, 'steel', 100));
    expect(modelOfBuilding(stadium(state))).toBe('buildings/football-stadium-stands');
    state = saveAndReload(succeed(succeed(state, supply(2, 'steel', 60)), supply(2, 'glass', 60)));
    expect(stadium(state)).toEqual(createBuilding(siteId, 'footballStadium', stadiumPlacement.x, stadiumPlacement.y, stadiumPlacement.rotation));
    expect(modelOfBuilding(stadium(state))).toBe('buildings/football-stadium-12x9-tone-a');
    expect(sellsTickets(stadium(state))).toBe(true);
    expect(sportVenuesReaching(state, state.buildings[0]!)).toEqual([stadium(state)]);
  });

  it('loads a previously completed stadium with its Club and scheduled Match', () => {
    const initial = stadiumCity();
    const built = {
      ...createBuilding(siteId, 'footballStadium', stadiumPlacement.x, stadiumPlacement.y, stadiumPlacement.rotation),
      attraction: { ticket: 2, takings: 123, cooldownUntil: 0 },
    };
    const withClub = succeed({ ...initial, nextId: siteId + 1, buildings: [...initial.buildings, built] }, { type: 'FoundClub', buildingId: siteId });
    const fixture = stadium(withClub).club!.championship!.fixtures[0]!;
    const withMatch = advanceChampionships(withClub, fixture.at - CHAMPIONSHIP.leadMs);
    const loaded = saveAndReload(withMatch);

    expect(stadium(loaded)).toEqual(stadium(withMatch));
    expect(stadium(loaded).construction).toBeUndefined();
    expect(stadium(loaded).attraction?.gathering).toMatchObject({ kind: 'match', startsAt: fixture.at });
    expect(sellsTickets(stadium(loaded))).toBe(true);
    expect(sportVenuesReaching(loaded, loaded.buildings[0]!)).toEqual([stadium(loaded)]);
  });
});

describe('Concert hall construction', () => {
  const concertPlacement = { ...placement, buildingType: 'concertHallProject' } as const;

  function concertCity(): GameState {
    return {
      ...city(),
      buildings: [
        ...Array.from({ length: 4 }, (_, i) => ({ ...createBuilding(i + 1, 'home', 51 + 3 * i, 62, 0), tier: 8 })),
        ...Array.from({ length: 4 }, (_, i) => ({ ...createBuilding(i + 5, 'waterTower', 51 + i, 65, 0), tier: 3 })),
      ],
      roads: frontTiles('concertHallProject', placement.x, placement.y, placement.rotation).map(tile => ({ ...tile, kind: 'road' })),
      storage: { materials: { textile: 12 }, goods: { cement: 44, bricks: 24, steel: 20, planks: 24 } },
    };
  }

  it('holds no concerts and serves no citizens until the final delivery', () => {
    let state = succeed(concertCity(), concertPlacement);
    expect(state.urbs).toBe(8000);
    expect(footprintTiles(hall(state))).toHaveLength(9);
    expect(modelOfBuilding(hall(state))).toBe('buildings/concert-bowl-site');
    expect(serviceCoverage(state).get(1)?.has('concertHallProject')).toBe(false);
    expect(sellsTickets(hall(state))).toBe(false);
    expect(dispatch(state, { type: 'ScheduleShow', buildingId: siteId, startsInHours: 0 }, now)).toMatchObject({ ok: false, error: { key: 'error.siteUnderConstruction' } });

    state = saveAndReload(succeed(succeed(state, supply(0, 'cement', 20)), supply(0, 'bricks', 24)));
    expect(modelOfBuilding(hall(state))).toBe('buildings/concert-bowl-foundations');
    state = succeed(succeed(state, supply(1, 'steel', 20)), supply(1, 'cement', 24));
    expect(modelOfBuilding(hall(state))).toBe('buildings/concert-bowl-shell');
    state = succeed(state, supply(2, 'planks', 24));
    expect(serviceCoverage(state).get(1)?.has('concertHallProject')).toBe(false);
    state = succeed(state, supply(2, 'textile', 12));
    expect(serviceCoverage(state).get(1)?.has('concertHallProject')).toBe(true);
    state = saveAndReload(state);
    expect(hall(state).construction).toBeUndefined();
    expect(modelOfBuilding(hall(state))).toBe('buildings/concert-bowl');
    expect(gatheringCapacityOf(hall(state))).toBe(2400);
    expect(dispatch(state, { type: 'UpgradeBuilding', buildingId: siteId }, now).ok).toBe(false);
    const [artist] = artistOffer(state, hall(state));
    state = succeed(state, { type: 'ScheduleShow', buildingId: siteId, startsInHours: 0, artistId: artist!.id });
    expect(hall(state).attraction?.gathering?.artist).toBe(artist!.id);
  });

  it('keeps the tier, show and upgrades of a hall saved before the change', () => {
    const initial = concertCity();
    const legacy = { ...createBuilding(siteId, 'concertHall', placement.x, placement.y, placement.rotation), tier: 4 };
    let state = { ...initial, buildings: [...initial.buildings, legacy], nextId: siteId + 1 };
    const [artist] = artistOffer(state, legacy);
    state = saveAndReload(succeed(state, { type: 'ScheduleShow', buildingId: siteId, startsInHours: 1, artistId: artist!.id }));
    expect(hall(state)).toMatchObject({ type: 'concertHall', tier: 4, attraction: { gathering: { artist: artist!.id } } });
    expect(modelOfBuilding(hall(state))).toBe('buildings/concert-bowl');
    expect(dispatch(state, { ...concertPlacement, buildingType: 'concertHall' }, now)).toMatchObject({ ok: false, error: { key: 'error.itemLocked' } });
    state = succeed({ ...state, urbs: 20_000 }, { type: 'UpgradeBuilding', buildingId: siteId });
    expect(hall(state).tier).toBe(5);
    expect(hall(state).attraction?.gathering?.artist).toBe(artist!.id);
  });
});
