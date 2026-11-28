import type { Stage } from '../stage.ts';
import { burst, buyParcels, command, drift, prosper, road, shortScenario, swoop, type Chapter } from '../short.ts';

const TEXT = {
  en: {
    jams: 'Traffic? Not in my city.',
    jamsLine: 'Red everywhere: the city is stuck.',
    widen: 'Widen the avenues',
    widenLine: 'Two lanes, then three: the red melts away.',
    transit: 'Then take everyone along',
    transitLine: 'Bus, rapid bus, train, and a metro underground.',
    bus: 'Bus',
    brt: 'Rapid bus',
    rail: 'Train',
    metro: 'Metro',
  },
  fr: {
    jams: 'Des bouchons ? Pas chez moi.',
    jamsLine: 'Rouge partout : la ville est bloquée.',
    widen: 'Élargis les avenues',
    widenLine: 'Deux voies, puis trois : le rouge fond.',
    transit: 'Puis embarque tout le monde',
    transitLine: 'Bus, BHNS, train, et un métro sous terre.',
    bus: 'Bus',
    brt: 'BHNS',
    rail: 'Train',
    metro: 'Métro',
  },
} as const;

type Text = (typeof TEXT)['en'];

const congestionPeak = (stage: Stage) => stage.page.evaluate(async () => {
  const fieldModule = '/src/core/analytics/roadFields.ts';
  const { congestionField } = await import(/* @vite-ignore */ fieldModule) as typeof import('../../../src/core/analytics/roadFields.ts');
  return Math.max(0, ...Array.from(congestionField(window.__gameStore!.getState().state).values).filter((value) => !Number.isNaN(value)));
});

// The avenues of the save are three lanes wide: before the film starts they shrink to one, and the city jams.
async function jammedCity(stage: Stage): Promise<void> {
  await prosper(stage);
  await buyParcels(stage, [[5, 3], [5, 4]]);
  // The streets east of the city that the metro stations stand on.
  await command(stage, 'a roundabout', [{ type: 'PlaceRoundabout', x: 88, y: 62 }]);
  for (const [from, to] of [[[78, 62], [86, 62]], [[90, 62], [94, 62]], [[88, 52], [88, 60]], [[88, 64], [88, 74]]] as const) await road(stage, [...from], [...to]);
  await stage.page.evaluate(() => {
    const store = window.__gameStore!;
    const state = store.getState().state;
    store.getState().replaceState({ ...state, roads: state.roads.map((road) => ({ ...road, tier: 1 })) });
  });
  const peak = await congestionPeak(stage);
  await stage.check(`the city is jammed: ${peak}`, async () => peak > 100);
}

// The roads widen in waves from the centre outwards, each wave up two tiers.
async function widenRoads(stage: Stage, waves = 4): Promise<void> {
  const tiles = await stage.page.evaluate(() => window.__gameStore!.getState().state.roads.map(({ x, y }) => ({ x, y })).sort((a, b) => Math.hypot(a.x - 62, a.y - 62) - Math.hypot(b.x - 62, b.y - 62)));
  const size = Math.ceil(tiles.length / waves);
  for (let wave = 0; wave < waves; wave++) {
    const part = tiles.slice(wave * size, (wave + 1) * size);
    await command(stage, `roads widened, wave ${wave + 1}`, [{ type: 'UpgradeRoads', tiles: part }, { type: 'UpgradeRoads', tiles: part }]);
    await stage.wait(450);
  }
  const peak = await congestionPeak(stage);
  await stage.check(`the jams are gone: ${peak}`, async () => peak < 100);
}

// A mode named on screen, its line built in a close shot, and time running over it.
async function ride(stage: Stage, name: string, view: [number, number, number], build: () => Promise<void>): Promise<void> {
  await stage.caption(name, undefined, 'viral', 200);
  await stage.focusTile(view[0], view[1], view[2], 0.8);
  await build();
  await drift(stage, stage.focusTile(view[0], view[1] + 2, view[2] * 0.8, 2.4), { hours: 1, seconds: 2.4 });
}

const SETS = {
  brt: { stop: 'brtStation', vehicle: 'brtElectric', peak: 6, offPeak: 12 },
  rail: { stop: 'railStation', vehicle: 'trainElectric', peak: 8, offPeak: 15 },
  metro: { stop: 'metroStation', vehicle: 'metroTrain', peak: 8, offPeak: 15 },
} as const;

// The tracks, three stations, a line between them and a vehicle on it.
async function transitLine(stage: Stage, mode: keyof typeof SETS, network: [[number, number], [number, number]], stations: [number, number, number][]): Promise<void> {
  const set = SETS[mode];
  await command(stage, `${mode} network`, [{ type: 'BuildTransit', mode, from: { x: network[0][0], y: network[0][1] }, to: { x: network[1][0], y: network[1][1] } }]);
  await command(stage, `${mode} stations`, stations.map(([x, y, rotation]) => ({ type: 'PlaceBuilding', buildingType: set.stop, x, y, rotation })));
  const failure = await stage.page.evaluate(([stop, kind, transitMode, peak, offPeak]) => {
    const game = window.__gameStore!.getState();
    const stops = game.state.buildings.filter((building) => building.type === stop).map((building) => building.id);
    game.send({ type: 'SetTransitLine', mode: transitMode, stops, peakHeadway: peak, offPeakHeadway: offPeak } as never);
    game.send({ type: 'BuyTransitVehicle', kind } as never);
    const after = window.__gameStore!.getState();
    const lineId = after.state.transitLines?.find((line) => line.mode === transitMode)?.id;
    const vehicleId = after.state.transitFleet?.at(-1)?.id;
    after.send({ type: 'AssignTransitVehicle', id: vehicleId, lineId } as never);
    return JSON.stringify(window.__gameStore!.getState().lastError);
  }, [set.stop, set.vehicle, mode, set.peak, set.offPeak] as const);
  await stage.check(`the ${mode} line runs: ${failure}`, async () => failure === 'null');
}

const chapters = (text: Text): Chapter[] => [
  {
    name: 'jams',
    title: text.jams,
    line: text.jamsLine,
    ui: ['analytics'],
    play: async (stage) => {
      await stage.analytics('data.congestion');
      await stage.focusTile(62, 62, 40, 0.1);
      await stage.focusTile(63, 63, 20, 2.6);
    },
  },
  {
    name: 'widen',
    title: text.widen,
    line: text.widenLine,
    ui: ['analytics'],
    play: async (stage) => {
      await stage.focusTile(62, 62, 26, 0.8);
      await widenRoads(stage);
      // The layer drawn keeps its first picture: it is opened again to show the widened roads.
      await stage.analytics(null);
      await stage.analytics('data.congestion');
      await stage.wait(1800);
      await stage.analytics(null);
    },
  },
  {
    name: 'transit',
    title: text.transit,
    line: text.transitLine,
    play: async (stage) => {
      await ride(stage, text.bus, [62, 62, 50], async () => {
        const stops = await burst(stage, [['busStop', 53, 62], ['busStop', 62, 62], ['busStop', 72, 62]], 3, 150);
        await command(stage, 'a bus line', [{ type: 'SetBusLine', stops, loop: true }]);
      });
      await ride(stage, text.brt, [49, 62, 48], () => transitLine(stage, 'brt', [[48, 50], [48, 78]], [[49, 51, 1], [49, 71, 1], [49, 76, 1]]));
      await ride(stage, text.rail, [78, 62, 48], () => transitLine(stage, 'rail', [[79, 50], [79, 78]], [[78, 52, 3], [78, 59, 3], [78, 72, 3]]));
      await stage.caption(text.metro, undefined, 'viral', 200);
      await stage.focusTile(88, 62, 40, 0.8);
      await transitLine(stage, 'metro', [[89, 50], [89, 78]], [[89, 54, 1], [89, 58, 1], [89, 70, 1]]);
      await stage.level(-2);
      await drift(stage, swoop(stage, [89, 62], 34, 2.4, 1), { hours: 1, seconds: 2.4 });
      await stage.level(0);
      await drift(stage, swoop(stage, [70, 63], 18, 2.4, -1), { hours: 2, seconds: 2.4 });
    },
  },
];

export default shortScenario('transit', 'saves/ideal-city.json', TEXT, chapters, { continuous: true, hook: true, tempo: 1.1, setup: jammedCity });
