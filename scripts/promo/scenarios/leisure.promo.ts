import type { Locator } from '@playwright/test';
import type { Stage } from '../stage.ts';
import { burst, buyParcels, command, eastDistrict, finishConstruction, gain, prosper, road, shortScenario, swoop, urbsOf, type Chapter } from '../short.ts';

const TEXT = {
  en: {
    tourism: 'Tourists = cash',
    tourismLine: 'A hotel, a museum, a ferris wheel. Here come the tourists, and their money.',
    shows: 'Sold-out concert',
    showsLine: 'Book a show, start it now, and the crowd shows up.',
    cove: 'Pirates on the lake',
    coveLine: 'A pirate cove: a round lake, stands all around, an island, and two ships facing off in a show.',
    casino: 'Feeling lucky?',
    casinoLine: 'And for the brave, the casino: one spin of the slot machine.',
    urbs: 'Urbs from the tourists',
  },
  fr: {
    tourism: 'Touristes = cash',
    tourismLine: 'Un hôtel, un musée, une grande roue. Voilà les touristes, et leur argent.',
    shows: 'Concert complet',
    showsLine: 'Programme un spectacle, lance-le maintenant, et la foule débarque.',
    cove: 'Pirates sur le lac',
    coveLine: 'Une crique des pirates : un lac rond, des gradins tout autour, une île, et deux navires qui s’affrontent en plein spectacle.',
    casino: 'Tu te sens chanceux ?',
    casinoLine: 'Et pour les audacieux, le casino : un tour de machine à sous.',
    urbs: 'Urbs des touristes',
  },
} as const;

// The pirate lake, east of the east district: a disc of water, the cove on its north shore by the road.
const LAKE = { x: 103, y: 64, radius: 4.6 };
// The rotation that turns the front of a building to a side (`FRONT_BY_ROTATION`: N, W, S, E).
const FACING = { north: 0, west: 1, south: 2, east: 3 } as const;

const buildingAt = (stage: Stage, type: string) =>
  stage.page.evaluate((wanted) => window.__gameStore!.getState().state.buildings.find((building) => building.type === wanted)!, type);

// Tries a building on a list of spots and rotations: the first that the game accepts is kept.
async function placeFirst(stage: Stage, type: string, spots: [number, number][], rotations: (number | undefined)[] = [undefined, 0, 1, 2, 3]): Promise<number> {
  const placed = await stage.page.evaluate(([wanted, candidates, turns]) => {
    const store = window.__gameStore!;
    for (const [x, y] of candidates) {
      for (const rotation of turns) {
        const before = store.getState().state.buildings.length;
        store.getState().send({ type: 'PlaceBuilding', buildingType: wanted, x, y, ...(rotation === null ? {} : { rotation }) } as never);
        const after = store.getState().state.buildings;
        if (after.length > before) return after[after.length - 1]!.id;
      }
    }
    return -1;
  }, [type, spots, rotations.map((rotation) => rotation ?? null)] as const);
  await stage.check(`${type} placed`, async () => placed >= 0);
  return placed;
}

// Everything the film visits is built before it starts: the leisure buildings of the east district, and the pirate lake.
async function leisureDistrict(stage: Stage): Promise<void> {
  await prosper(stage);
  await eastDistrict(stage);
  await burst(stage, [['bilbaoMuseum', 85, 58], ['ferris-wheel', 90, 60], ['concertHallProject', 86, 66], ['casino', 80, 66]], 5, 0);
  await finishConstruction(stage, 'concertHallProject');
  await buyParcels(stage, [[6, 3], [6, 4]]);
  await road(stage, [94, 56], [110, 56]);
  const water: { x: number; y: number }[] = [];
  for (let y = LAKE.y - 5; y <= LAKE.y + 5; y++) for (let x = LAKE.x - 5; x <= LAKE.x + 5; x++) if (Math.hypot(x - LAKE.x, y - LAKE.y) <= LAKE.radius) water.push({ x, y });
  await command(stage, 'the lake', [{ type: 'LayWater', tiles: water }]);
  const top = Math.min(...water.map(({ y }) => y));
  const coveId = await placeFirst(stage, 'pirateCove', [[LAKE.x - 1, top - 3], [LAKE.x - 2, top - 3], [LAKE.x, top - 3], [LAKE.x - 1, top - 2]]);
  await placeFirst(stage, 'desertIsland', [[LAKE.x - 1, LAKE.y - 1], [LAKE.x, LAKE.y - 1], [LAKE.x - 1, LAKE.y]], [undefined]);
  // Stands on the three other shores, each turned to face the lake.
  const bottom = Math.max(...water.map(({ y }) => y));
  const left = Math.min(...water.map(({ x }) => x));
  const right = Math.max(...water.map(({ x }) => x));
  await placeFirst(stage, 'standsLarge', [[LAKE.x - 2, bottom + 1], [LAKE.x - 3, bottom + 1], [LAKE.x - 2, bottom]], [FACING.north]);
  await placeFirst(stage, 'standsMedium', [[left - 1, LAKE.y - 1], [left - 1, LAKE.y], [left, LAKE.y - 1]], [FACING.east]);
  await placeFirst(stage, 'standsMedium', [[right + 1, LAKE.y - 1], [right + 1, LAKE.y], [right, LAKE.y - 1]], [FACING.west]);
  // Two ships facing each other, either side of the island.
  await command(stage, 'two pirate ships', [
    { type: 'BuyBoat', family: 'pirate', marinaId: coveId, x: LAKE.x - 3, y: LAKE.y },
    { type: 'BuyBoat', family: 'pirate', marinaId: coveId, x: LAKE.x + 3, y: LAKE.y },
  ]);
}

// A control of a panel or a dialog, scrolled into view first: in portrait they are shorter than their content.
async function press(stage: Stage, locator: Locator): Promise<void> {
  await locator.evaluate((element) => element.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await stage.page.waitForTimeout(250);
  await stage.click(locator);
}

const panel = (stage: Stage) => stage.page.locator('.side-panel');

// A building opened with a click: its side panel.
async function open(stage: Stage, type: string, zoom: number): Promise<void> {
  const building = await buildingAt(stage, type);
  await stage.focusTile(building.x, building.y, zoom, 1.4);
  await stage.clickTile(building.x, building.y);
  await stage.wait(700);
  await stage.check(`the panel of the ${type} is open`, async () => (await panel(stage).count()) > 0);
}

// Schedule a Show, starting now, from the side panel of an arena.
async function showNow(stage: Stage): Promise<void> {
  await press(stage, panel(stage).getByRole('button').filter({ hasText: await stage.label('show.schedule') }).first());
  await stage.wait(800);
  const dialog = stage.page.locator('.show-dialog');
  await press(stage, dialog.getByRole('radio', { name: await stage.label('show.startNow'), exact: true }));
  await stage.wait(500);
  await press(stage, dialog.getByRole('button').filter({ hasText: await stage.label('show.schedule') }).last());
  await stage.wait(800);
}

const chapters = (text: (typeof TEXT)['en']): Chapter[] => [
  {
    name: 'tourism',
    title: text.tourism,
    line: text.tourismLine,
    ui: ['build'],
    play: async (stage) => {
      await stage.focusTile(84, 60, 46, 0.1);
      await stage.cursor(true);
      // The hotel goes up live, from the Build menu: its section is opened, its row picked, and a free tile beside the road taken.
      await stage.click(stage.page.getByRole('button', { name: await stage.label('dock.build'), exact: true }));
      await stage.wait(600);
      // A folded section shows no rows: the Leisure section is opened by its title.
      const toggle = stage.page.locator('.build-section-toggle').filter({ hasText: await stage.label('build.leisure') }).first();
      if ((await toggle.getAttribute('aria-expanded')) !== 'true') await press(stage, toggle);
      await press(stage, stage.page.locator('[data-choice="hotel"] .flyout-info').first());
      await stage.wait(400);
      const before = (await stage.page.evaluate(() => window.__gameStore!.getState().state.buildings.length));
      for (const [x, y] of [[80, 58], [81, 58], [80, 59], [79, 58], [80, 57]] as const) {
        await stage.clickTile(x, y);
        await stage.wait(300);
        if ((await stage.page.evaluate(() => window.__gameStore!.getState().state.buildings.length)) > before) break;
      }
      await stage.check('the hotel stands', async () => (await stage.page.evaluate(() => window.__gameStore!.getState().state.buildings.some((building) => building.type === 'hotel'))));
      await stage.page.keyboard.press('Escape');
      // The Build menu folds away; the side panels of the next chapters stay possible.
      await stage.ui('hud', 'panel');
      const urbs = await urbsOf(stage);
      await stage.cursor(false);
      await Promise.all([stage.focusTile(86, 61, 30, 3), stage.timelapse({ hours: 3, seconds: 3 })]);
      await gain(stage, text.urbs, urbs, await urbsOf(stage), ' U');
      await stage.cursor(true);
    },
  },
  {
    name: 'shows',
    title: text.shows,
    line: text.showsLine,
    ui: ['panel'],
    play: async (stage) => {
      await open(stage, 'concertHallProject', 60);
      await showNow(stage);
      await stage.click(panel(stage).locator('.panel-close').first());
      await stage.timelapse({ hours: 1, seconds: 2.5 });
    },
  },
  {
    name: 'cove',
    title: text.cove,
    line: text.coveLine,
    ui: ['panel'],
    play: async (stage) => {
      await open(stage, 'pirateCove', 50);
      await showNow(stage);
      await stage.click(panel(stage).locator('.panel-close').first());
      await stage.cursor(false);
      await stage.check('a show runs in the cove', async () => (await buildingAt(stage, 'pirateCove')).attraction?.gathering !== undefined);
      await Promise.all([swoop(stage, [LAKE.x, LAKE.y], 62, 3.5, 1), stage.timelapse({ hours: 0.5, seconds: 3.5 })]);
      await stage.wait(1500);
      await swoop(stage, [LAKE.x, LAKE.y], 52, 2.5, -1);
      await stage.cursor(true);
    },
  },
  {
    name: 'casino',
    title: text.casino,
    line: text.casinoLine,
    ui: ['panel'],
    play: async (stage) => {
      await open(stage, 'casino', 60);
      await press(stage, panel(stage).getByRole('button').filter({ hasText: await stage.label('casino.slotMachine') }).first());
      await stage.wait(1200);
      for (let spin = 0; spin < 2; spin++) {
        await press(stage, stage.page.getByRole('button', { name: await stage.label('casino.spin'), exact: true }));
        await stage.wait(2600);
      }
      // The slot machine closes with the close button of its window; the panel of the casino goes with it, or is closed after.
      await stage.click(stage.page.getByRole('button', { name: await stage.label('casino.close'), exact: true }).first());
      await stage.wait(600);
      const close = panel(stage).locator('.panel-close').first();
      if (await close.isVisible()) await stage.click(close);
      await stage.check('the slot machine is closed', async () => (await stage.page.locator('.dialog-backdrop--top').count()) === 0);
      await stage.cursor(false);
      await swoop(stage, [92, 62], 22, 3, 1);
    },
  },
];

export default shortScenario('leisure', 'saves/ideal-city.json', TEXT, chapters, { continuous: true, hook: true, tempo: 1.1, setup: leisureDistrict });
