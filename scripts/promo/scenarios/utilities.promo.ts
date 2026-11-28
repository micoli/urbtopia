import type { Stage } from '../stage.ts';
import { drift, eastDistrict, focusOn, placeNear, prosper, shortScenario, swoop, type Chapter } from '../short.ts';

const TEXT = {
  en: {
    energy: 'Plug in the sun',
    energyLine: 'Solar, geothermal, and a battery for the night. Pick your mix.',
    water: 'Taps on. Always.',
    waterLine: 'More citizens? More water towers.',
    waste: 'Where does the trash go?',
    wasteLine: 'A mound that stinks. An incinerator that pollutes.',
    recycle: 'Or recycle it',
    recycleLine: 'Recycling gives power back. Mind the collection range.',
    grid: 'Every watt, tracked',
    gridLine: 'Power, water, waste: what you make, and what the city needs.',
    solar: 'Solar',
    largeGeothermalPlant: 'Geothermal',
    battery: 'Battery',
    waterTower: 'Water tower',
    mound: 'Landfill',
    incinerator: 'Incinerator',
  },
  fr: {
    energy: 'Branche le soleil',
    energyLine: 'Solaire, géothermie, et une batterie pour la nuit. Choisis ton mix.',
    water: 'Robinets ouverts. Toujours.',
    waterLine: 'Plus d’habitants ? Plus de châteaux d’eau.',
    waste: 'Où vont les déchets ?',
    wasteLine: 'Une décharge qui sent. Un incinérateur qui pollue.',
    recycle: 'Ou on recycle',
    recycleLine: 'Le recyclage rend de l’électricité. Attention à la distance de collecte.',
    grid: 'Chaque watt, suivi',
    gridLine: 'Électricité, eau, déchets : ce que tu produis, et ce dont la ville a besoin.',
    solar: 'Solaire',
    largeGeothermalPlant: 'Géothermie',
    battery: 'Batterie',
    waterTower: 'Château d’eau',
    mound: 'Décharge',
    incinerator: 'Incinérateur',
  },
} as const;

type Text = (typeof TEXT)['en'];
type Showcased = 'solar' | 'largeGeothermalPlant' | 'battery' | 'waterTower' | 'mound' | 'incinerator';

// Above the camera's limit in landscape on purpose: a phone scales it down to a close shot too.
const CLOSE_UP = 150;

// Each building named on screen, the camera close on its spot as it goes up.
async function closeShot(stage: Stage, text: Text, type: Showcased, spot: [number, number], radius = 4): Promise<void> {
  await stage.caption(text[type], undefined, 'viral', 200);
  await stage.focusTile(spot[0], spot[1], CLOSE_UP, 0.6);
  await placeNear(stage, type, spot, radius);
  await stage.wait(700);
}

const chapters = (text: Text): Chapter[] => [
  {
    name: 'energy',
    title: text.energy,
    line: text.energyLine,
    play: async (stage) => {
      await prosper(stage);
      await eastDistrict(stage);
      await stage.focusTile(84, 59, CLOSE_UP, 0.1);
      await stage.wait(900);
      await closeShot(stage, text, 'solar', [84, 59]);
      await placeNear(stage, 'solar', [88, 59], 4);
      await closeShot(stage, text, 'largeGeothermalPlant', [86, 64]);
      await closeShot(stage, text, 'battery', [90, 59]);
      await drift(stage, stage.focusTile(86, 62, 28, 3.2), { hours: 12, seconds: 3.2 });
    },
  },
  {
    name: 'water',
    title: text.water,
    line: text.waterLine,
    play: async (stage) => {
      await swoop(stage, [86, 61], 46, 0.8, 1);
      await closeShot(stage, text, 'waterTower', [86, 60]);
      await drift(stage, stage.focusTile(86, 60, 34, 2.2), { hours: 2, seconds: 2.2 });
    },
  },
  {
    name: 'waste',
    title: text.waste,
    line: text.wasteLine,
    play: async (stage) => {
      await swoop(stage, [87, 66], 46, 0.9, -1);
      await closeShot(stage, text, 'mound', [84, 66]);
      await closeShot(stage, text, 'incinerator', [90, 66]);
      await drift(stage, stage.focusTile(87, 66, 44, 2.4), { hours: 3, seconds: 2.4 });
    },
  },
  {
    name: 'recycle',
    title: text.recycle,
    line: text.recycleLine,
    ui: ['analytics'],
    play: async (stage) => {
      await stage.rotateView(1);
      await focusOn(stage, 'recyclingPlant', CLOSE_UP, 1);
      await stage.wait(800);
      await stage.analytics('data.coverage');
      await focusOn(stage, 'recyclingPlant', 30, 2.4);
      await stage.analytics(null);
    },
  },
  {
    name: 'grid',
    title: text.grid,
    line: text.gridLine,
    management: true,
    play: async (stage) => {
      for (const section of ['eco-energy', 'eco-water', 'eco-waste'] as const) {
        await stage.management(section);
        await stage.wait(1800);
      }
      await stage.management(null);
      await drift(stage, swoop(stage, [70, 62], 16, 2.5, -1), { hours: 3, seconds: 2.5 });
    },
  },
];

export default shortScenario('utilities', 'saves/ideal-city.json', TEXT, chapters, { continuous: true, hook: true, tempo: 1.1 });
