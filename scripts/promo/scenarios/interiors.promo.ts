import { readFileSync } from 'node:fs';
import type { Stage } from '../stage.ts';
import { command, idOf, prosper, road, shortScenario, type Chapter } from '../short.ts';

const TEXT = {
  en: {
    inside: 'Wait… it has an inside?',
    insideLine: 'Every workshop, factory and storehouse has a room to fit out.',
    fit: 'Build the machine',
    fitLine: 'Pipes, motors, gears, presses, lathes. Piece by piece.',
    run: 'Link it. It runs.',
    runLine: 'Everything linked, the machines run alone, and a restocker takes the goods.',
    bonus: 'Better set-up, bigger bonus',
    bonusLine: 'The cleaner the set-up, the faster it makes, and the more.',
    other: 'And that’s just the start',
    otherLine: 'Arcade, bakery, hospital, recycling, hotel: every building has its inside.',
    arcade: 'Arcade',
    bakery: 'Bakery',
    hospital: 'Hospital',
    recyclingPlant: 'Recycling',
    hotel: 'Hotel',
    bonusLabel: 'Production bonus',
  },
  fr: {
    inside: 'Attends… y a un intérieur ?',
    insideLine: 'Chaque atelier, usine et entrepôt a une pièce à aménager.',
    fit: 'Monte la machine',
    fitLine: 'Tuyaux, moteurs, engrenages, presses, tours. Pièce par pièce.',
    run: 'Relie. Ça tourne.',
    runLine: 'Tout est relié : les machines tournent seules, et un employé de réassort emporte les biens.',
    bonus: 'Mieux monté, plus de bonus',
    bonusLine: 'Plus l’installation est soignée, plus ça produit vite, et beaucoup.',
    other: 'Et ce n’est que le début',
    otherLine: 'Arcade, boulangerie, hôpital, recyclage, hôtel : chaque bâtiment a son intérieur.',
    arcade: 'Arcade',
    bakery: 'Boulangerie',
    hospital: 'Hôpital',
    recyclingPlant: 'Recyclage',
    hotel: 'Hôtel',
    bonusLabel: 'Bonus de production',
  },
} as const;

const SET: [string, number, number, number][] = [
  ['factoryTank', 1, 0, 0], ['factoryPump', 1, 1, 0], ['factoryMotor', 2, 1, 1], ['factoryPipe', 1, 2, 0], ['factoryPipeTee', 1, 3, 2], ['factoryMixingVat', 0, 3, 3], ['factoryMixingVat', 2, 3, 1],
  ['factoryMotor', 4, 0, 0], ['factoryShaft', 4, 1, 0], ['factoryBevelTee', 4, 2, 2], ['factoryPress', 3, 2, 3], ['factoryPress', 5, 2, 1],
  ['factoryMotor', 3, 4, 0], ['factoryBevel', 3, 5, 3], ['factoryPress', 4, 5, 1],
  ['factoryMotor', 6, 0, 0], ['factoryGear', 6, 1, 1], ['factoryLatheCw', 6, 2, 2],
  ['factoryMotor', 0, 5, 0], ['factoryGear', 0, 6, 1], ['factoryGear', 1, 6, 1], ['factoryLatheCcw', 1, 7, 2],
  ['factoryMotor', 7, 0, 0], ['factoryShaft', 7, 1, 0], ['factoryShaft', 7, 2, 0], ['factoryBoiler', 7, 3, 0], ['factoryPipe', 7, 4, 0], ['factoryPipe', 7, 5, 0], ['factoryPump', 7, 6, 2], ['factoryTank', 7, 7, 2], ['factoryMotor', 6, 6, 3],
];

// Five rooms fitted out in a player's city, shown in the tour that closes the film, in this order.
type ShowcaseRoom = { type: keyof typeof SPOTS; tier: number; rotation: number; slotCount: number; stacks: unknown[]; interior?: unknown; venue?: unknown };
const SHOWCASE = JSON.parse(readFileSync(new URL('../states/interiors-showcase.json', import.meta.url), 'utf8')) as ShowcaseRoom[];

// The empty parcel west of the city, with roads, holds them.
const SPOTS = { arcade: [36, 51], bakery: [44, 51], hospital: [36, 57], recyclingPlant: [44, 57], hotel: [37, 62] } as const;

async function buildShowcase(stage: Stage): Promise<void> {
  await prosper(stage);
  await road(stage, [33, 54], [49, 54]);
  await road(stage, [33, 61], [49, 61]);
  await road(stage, [40, 49], [40, 62]);
  // The hospital of the save has an empty room: the one of the tour takes its place, as the first hospital opened.
  const hospitals = await stage.page.evaluate(() => window.__gameStore!.getState().state.buildings.filter((building) => building.type === 'hospital').map((building) => building.id));
  await command(stage, 'the hospital of the save is sold', hospitals.map((id) => ({ type: 'SellBuilding', id })));
  for (const room of SHOWCASE) {
    const failure = await stage.page.evaluate(([showcase, [cx, cy]]) => {
      const store = window.__gameStore!;
      let id: number | null = null;
      for (let reach = 0; reach <= 6 && id === null; reach++) {
        for (let dx = -reach; dx <= reach && id === null; dx++) {
          for (let dy = -reach; dy <= reach && id === null; dy++) {
            const before = store.getState().state.buildings.length;
            store.getState().send({ type: 'PlaceBuilding', buildingType: showcase.type, x: cx + dx, y: cy + dy, rotation: showcase.rotation } as never);
            if (store.getState().state.buildings.length > before) id = store.getState().state.buildings.at(-1)!.id;
          }
        }
      }
      if (id === null) return `${showcase.type} found no room`;
      for (let tier = 1; tier < showcase.tier; tier++) store.getState().send({ type: 'UpgradeBuilding', buildingId: id } as never);
      const state = store.getState().state;
      const built = state.buildings.find((building) => building.id === id)!;
      if (built.tier !== showcase.tier) return `${showcase.type} stops at tier ${built.tier}`;
      const { interior, venue, stacks, slotCount } = showcase;
      store.getState().replaceState({ ...state, buildings: state.buildings.map((building) => building.id === id ? { ...building, stacks, slotCount, ...(interior ? { interior } : {}), ...(venue ? { venue } : {}) } as typeof building : building) });
      return null;
    }, [room, SPOTS[room.type]] as const);
    await stage.check(`the ${room.type} of the tour is fitted out: ${failure}`, async () => failure === null);
  }
}

// Glides the open room so that a cell lands at a point of the screen (in fractions of its size), clear of the side panel.
async function bringCell(stage: Stage, [x, y]: [number, number], to: { x: number; y: number }, steps = 12): Promise<void> {
  for (let step = steps; step > 0; step--) {
    const at = await stage.page.evaluate(([cx, cy]) => window.__promo!.tileToScreen(cx, cy), [x, y] as const);
    if (!at) return;
    const { width, height } = stage.page.viewportSize()!;
    await stage.shiftRoom((to.x * width - at.x) / step, (to.y * height - at.y) / step);
    await stage.wait(40);
  }
}

const chapters = (text: (typeof TEXT)['en']): Chapter[] => [
  {
    name: 'inside',
    title: text.inside,
    line: text.insideLine,
    ui: ['build'],
    play: async (stage) => {
      await stage.focusTile(55, 57, 30, 0.1);
      await stage.focusTile(55, 57, 70, 1.1);
      await stage.interior('factory');
      await stage.wait(1200);
      if (stage.portrait) await stage.shiftRoom(120, -170);
    },
  },
  {
    name: 'fit',
    title: text.fit,
    line: text.fitLine,
    ui: ['build'],
    play: async (stage) => {
      const id = await idOf(stage, 'factory');
      for (const [fixture, x, y, rotation] of SET) {
        await command(stage, `${fixture} in the factory`, [{ type: 'PlaceInteriorFixture', buildingId: id, fixture, x, y, rotation }]);
        await stage.wait(80);
      }
      await stage.wait(400);
    },
  },
  {
    name: 'run',
    title: text.run,
    line: text.runLine,
    ui: ['build'],
    play: async (stage) => {
      const id = await idOf(stage, 'factory');
      const vatId = await stage.page.evaluate((factory) => window.__gameStore!.getState().state.buildings.find((building) => building.id === factory)!.interior!.fixtures.find((fixture) => fixture.type === 'factoryMixingVat')!.id, id);
      await command(stage, 'the vat is set to Planks', [{ type: 'SetExitRestock', buildingId: id, fixtureId: vatId, good: 'planks' }]);
      await command(stage, 'a Restocker is hired and assigned', [{ type: 'HireInteriorRestocker', buildingId: id }, { type: 'AssignInteriorRestocker', buildingId: id, fixtureId: vatId }]);
      await stage.ui('hud', 'build', 'selection', 'panel');
      await stage.clickTile(0, 3);
      await Promise.all([stage.zoom(-300, 12), bringCell(stage, [0, 3], { x: 0.3, y: 0.45 })]);
      await stage.timelapse({ hours: 3, seconds: 3 });
    },
  },
  {
    name: 'bonus',
    title: text.bonus,
    line: text.bonusLine,
    ui: ['build'],
    play: async (stage) => {
      const bonus = await stage.page.evaluate(async () => {
        const bonusModule = '/src/core/factory/interiorBonus.ts';
        const { interiorBonusOfBuilding } = await import(/* @vite-ignore */ bonusModule) as typeof import('../../../src/core/factory/interiorBonus.ts');
        const result = interiorBonusOfBuilding(window.__gameStore!.getState().state.buildings.find((building) => building.type === 'factory')!);
        return result.speed + result.yield;
      });
      await stage.check(`the machines are linked: bonus ${bonus}`, async () => bonus > 0);
      await stage.cinematic(() => stage.stat(TEXT[stage.language].bonusLabel, Math.round(bonus * 100), { seconds: 1.1, suffix: ' %' }));
      await stage.wait(500);
    },
  },
  {
    name: 'other',
    title: text.other,
    line: text.otherLine,
    ui: ['build'],
    play: async (stage) => {
      await stage.ui('hud');
      for (const { type } of SHOWCASE) {
        await stage.interior(null);
        await stage.interior(type);
        if (stage.portrait) await stage.shiftRoom(120, -170);
        await stage.caption(text[type], undefined, 'viral', 200);
        await Promise.all([stage.timelapse({ hours: 1, seconds: 4 }), stage.zoom(-220, 50)]);
      }
      await stage.interior(null);
    },
  },
];

export default shortScenario('interiors', 'saves/evolved-city.json', TEXT, chapters, { continuous: true, hook: true, tempo: 1.1, setup: buildShowcase });
