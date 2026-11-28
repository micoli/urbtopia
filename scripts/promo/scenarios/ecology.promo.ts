import type { Stage } from '../stage.ts';
import { burst, command, drift, prosper, shortScenario, swoop, type Chapter } from '../short.ts';

const TEXT = {
  en: {
    smog: 'Your city is choking',
    smogLine: 'A coal plant, an incinerator. Here is where the smoke lands.',
    green: 'Fight back: plant trees',
    greenLine: 'Trees and parks clean the air and cool the streets.',
    clean: 'Go clean',
    cleanLine: 'Bye coal, bye incinerator. Geothermal, recycling, solar: zero smoke.',
    geothermalPlant: 'Geothermal',
    recyclingPlant: 'Recycling',
    solar: 'Solar panels',
    nature: 'And nature comes back',
    natureLine: 'Leave it room, and the wildlife moves in.',
    climate: 'Cooler. Cleaner.',
    climateLine: 'Temperature down, emissions down. Every district, tracked.',
  },
  fr: {
    smog: 'Ta ville étouffe',
    smogLine: 'Une centrale à charbon, un incinérateur. Voilà où retombe la fumée.',
    green: 'Riposte : plante des arbres',
    greenLine: 'Arbres et parcs purifient l’air et rafraîchissent les rues.',
    clean: 'Passe au propre',
    cleanLine: 'Adieu charbon et incinérateur. Géothermie, recyclage, solaire : zéro fumée.',
    geothermalPlant: 'Géothermie',
    recyclingPlant: 'Recyclage',
    solar: 'Panneaux solaires',
    nature: 'Et la nature revient',
    natureLine: 'Laisse-lui de la place, et la faune s’installe.',
    climate: 'Plus frais. Plus propre.',
    climateLine: 'Température en baisse, émissions en baisse. Chaque quartier, suivi.',
  },
} as const;

// Only a burning coal plant and an incinerator fed with waste pollute: before the film starts, the clean plants of the save give way to them, and the chapter that cleans the air puts them back.
const CLEAN_PLANTS = [{ type: 'geothermalPlant', x: 57, y: 73, tier: 6 }, { type: 'recyclingPlant', x: 60, y: 69, tier: 4 }] as const;
// Above the camera's limit in landscape on purpose: a phone scales it down to a close shot too.
const CLOSE_UP = 150;
const SMOKESTACKS = [['coalPlant', 57, 73], ['incinerator', 60, 69]] as const;

const idsOf = (stage: Stage, types: readonly string[]) => stage.page.evaluate((wanted) => window.__gameStore!.getState().state.buildings.filter((building) => wanted.includes(building.type)).map((building) => building.id), [...types]);

const pollutionPeak = (stage: Stage) => stage.page.evaluate(async () => {
  const fieldModule = '/src/core/analytics/pollutionField.ts';
  const { pollutionField } = await import(/* @vite-ignore */ fieldModule) as typeof import('../../../src/core/analytics/pollutionField.ts');
  return Math.max(0, ...Array.from(pollutionField(window.__gameStore!.getState().state).values).filter((value) => !Number.isNaN(value)));
});

async function dirtyCity(stage: Stage): Promise<void> {
  await prosper(stage);
  await command(stage, 'the clean plants are sold', (await idsOf(stage, CLEAN_PLANTS.map(({ type }) => type))).map((id) => ({ type: 'SellBuilding', id })));
  await burst(stage, SMOKESTACKS.map(([type, x, y]) => [type, x, y]), 4, 0);
  const peak = await pollutionPeak(stage);
  await stage.check(`the smokestacks pollute: ${peak}`, async () => peak > 0);
}

type Text = (typeof TEXT)['en'];

// The middle of a building's footprint at a tier, in world units: the close-up is framed on it.
const centreOf = (stage: Stage, type: string, x: number, y: number, tier: number) => stage.page.evaluate(async ([buildingType, left, top, level]) => {
  const specsModule = '/src/core/buildings/buildingSpecs.ts';
  const { footprintOf } = await import(/* @vite-ignore */ specsModule) as typeof import('../../../src/core/buildings/buildingSpecs.ts');
  const { width, depth } = footprintOf(buildingType as Parameters<typeof footprintOf>[0], 0, level);
  return { x: left + width / 2, y: top + depth / 2 };
}, [type, x, y, tier] as const);

// Each counter-measure is named on screen as it goes up.
const countermeasure = (stage: Stage, name: string) => stage.caption(name, undefined, 'viral', 200);

// The clean plants go back up to the tier they had in the save.
async function cleanCity(stage: Stage, text: Text): Promise<void> {
  await command(stage, 'the smokestacks are sold', (await idsOf(stage, SMOKESTACKS.map(([type]) => type))).map((id) => ({ type: 'SellBuilding', id })));
  await stage.check('the air is clean again', async () => (await pollutionPeak(stage)) === 0);
  await stage.wait(900);
  for (const { type, x, y, tier } of CLEAN_PLANTS) {
    await countermeasure(stage, text[type]);
    const centre = await centreOf(stage, type, x, y, tier);
    await stage.flyTo(centre.x, centre.y, CLOSE_UP, 0.8);
    await command(stage, `${type} rebuilt`, [{ type: 'PlaceBuilding', buildingType: type, x, y, rotation: 0 }]);
    const [id] = await idsOf(stage, [type]);
    await command(stage, `${type} back to tier ${tier}`, Array.from({ length: tier - 1 }, () => ({ type: 'UpgradeBuilding', buildingId: id })));
    await stage.wait(800);
  }
}

const chapters = (text: Text): Chapter[] => [
  {
    name: 'smog',
    title: text.smog,
    line: text.smogLine,
    ui: ['analytics'],
    play: async (stage) => {
      await stage.analytics('data.pollution');
      await stage.focusTile(59, 71, 44, 0.1);
      await stage.wait(900);
      await stage.focusTile(63, 66, 20, 2.2);
      await stage.wait(500);
      await stage.analytics(null);
    },
  },
  {
    name: 'green',
    title: text.green,
    line: text.greenLine,
    play: async (stage) => {
      await stage.focusTile(62, 62, 34, 0.6);
      await burst(stage, [['tree', 55, 60], ['tree', 60, 60], ['tree', 66, 60], ['tree', 71, 64], ['tree', 56, 66], ['tree', 62, 66]], 2, 110);
      await burst(stage, [['park', 58, 64], ['park', 68, 66], ['park', 72, 60]], 3, 220);
      await drift(stage, swoop(stage, [63, 63], 44, 2.6, 1), { hours: 3, seconds: 2.6 });
    },
  },
  {
    name: 'clean',
    title: text.clean,
    line: text.cleanLine,
    ui: ['analytics'],
    play: async (stage) => {
      await stage.analytics('data.pollution');
      await swoop(stage, [60, 71], 38, 1, -1);
      await cleanCity(stage, text);
      await countermeasure(stage, text.solar);
      await stage.flyTo(64.5, 74.5, CLOSE_UP, 0.8);
      await burst(stage, [['solar', 63, 73], ['solar', 65, 74]], 3, 160);
      await stage.wait(900);
      await stage.analytics(null);
      await drift(stage, stage.focusTile(61, 71, 34, 2.2), { hours: 2, seconds: 2.2 });
    },
  },
  {
    name: 'nature',
    title: text.nature,
    line: text.natureLine,
    ui: ['analytics'],
    management: true,
    play: async (stage) => {
      await stage.analytics('data.biodiversity');
      await stage.focusTile(62, 62, 20, 2);
      await stage.analytics(null);
      await stage.management('eco-nature');
      await stage.wait(2200);
    },
  },
  {
    name: 'climate',
    title: text.climate,
    line: text.climateLine,
    play: async (stage) => {
      await stage.management('eco-temperature');
      await stage.wait(2200);
      await stage.management('eco-emissions');
      await stage.wait(2200);
      await stage.management(null);
      await drift(stage, swoop(stage, [62, 62], 16, 2.5, 1), { hours: 3, seconds: 2.5 });
    },
  },
];

export default shortScenario('ecology', 'saves/ideal-city.json', TEXT, chapters, { continuous: true, hook: true, tempo: 1.1, setup: dirtyCity });
