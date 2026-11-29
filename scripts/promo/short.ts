import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { MUSIC_CREDIT } from './credits.ts';
import type { Stage } from './stage.ts';
import { scenario, scene, type Language, type Scene, type SceneOptions } from './types.ts';

// A YouTube Short: a title card or a hook, three to five chapters of 15 to 30 seconds (one scene each) and a closing card, all under two and a half minutes.
export const TAGLINE = {
  en: 'Build it. Grow it. Make it breathe.',
  fr: 'Construis-la. Fais-la grandir. Fais-la respirer.',
} as const;

export interface Chapter {
  name: string;
  // The viral words on screen and the first line of the voice over, which the action then plays under.
  title: string;
  line: string;
  // The parts of the interface the chapter shows, on top of the Hud.
  ui?: SceneOptions['ui'];
  // City management is loaded behind the scenes before the chapter starts.
  management?: boolean;
  play: (stage: Stage) => Promise<void>;
}

export interface ShortOptions {
  flags?: SceneOptions['flags'];
  // The chapters are played in one scene, so that a window opened by one stays open for the next: a scene starts from the city view again.
  continuous?: boolean;
  // The film opens straight on the first chapter, its words as the hook: the title card only closes it.
  hook?: boolean;
  // The pace of the voice and of the viral words: above 1, faster.
  tempo?: number;
  pedestrianDensity?: SceneOptions['pedestrianDensity'];
  // Sets the city up before the film starts, cut from it.
  setup?: (stage: Stage) => Promise<void>;
}

export interface ShortFilm extends ShortOptions {
  name: string;
  language: Language;
  state: string;
  chapters: Chapter[];
}

export async function command(stage: Stage, what: string, commands: Record<string, unknown>[]): Promise<void> {
  const failure = await stage.page.evaluate((list) => {
    const store = window.__gameStore!.getState();
    for (const entry of list) {
      store.send(entry as never);
      const error = window.__gameStore!.getState().lastError;
      if (error) return `${JSON.stringify(entry)} ${JSON.stringify(error)}`;
    }
    return null;
  }, commands);
  await stage.check(`${what}: ${failure}`, async () => !failure);
}

export const build = (stage: Stage, buildingType: string, x: number, y: number, rotation?: number) =>
  command(stage, `${buildingType} at ${x},${y}`, [{ type: 'PlaceBuilding', buildingType, x, y, ...(rotation === undefined ? {} : { rotation }) }]);

export const road = (stage: Stage, from: [number, number], to: [number, number]) =>
  command(stage, `road ${from} to ${to}`, [{ type: 'BuildRoad', from: { x: from[0], y: from[1] }, to: { x: to[0], y: to[1] } }]);

export type Item = [type: string, x: number, y: number, rotation?: number];

// Buildings go up one after the other, a short beat between two.
export async function place(stage: Stage, items: Item[], beat = 220): Promise<void> {
  for (const [type, x, y, rotation] of items) {
    await build(stage, type, x, y, rotation);
    await stage.wait(beat);
  }
}

// Puts a building on the free tile nearest to a point, trying the four rotations: for a stop or a decoration that only needs a road beside it, whatever the save holds.
export async function placeNear(stage: Stage, buildingType: string, around: [number, number], radius = 6): Promise<number> {
  const placed = await stage.page.evaluate(([type, cx, cy, reach]) => {
    const store = window.__gameStore!;
    const tiles: [number, number][] = [];
    for (let dx = -reach; dx <= reach; dx++) for (let dy = -reach; dy <= reach; dy++) tiles.push([cx + dx, cy + dy]);
    tiles.sort((a, b) => Math.hypot(a[0] - cx, a[1] - cy) - Math.hypot(b[0] - cx, b[1] - cy));
    for (const [x, y] of tiles) {
      for (const rotation of [0, 1, 2, 3]) {
        const before = store.getState().state.buildings.length;
        store.getState().send({ type: 'PlaceBuilding', buildingType: type, x, y, rotation } as never);
        const after = store.getState().state.buildings;
        if (after.length > before) return after[after.length - 1]!.id;
      }
    }
    return -1;
  }, [buildingType, around[0], around[1], radius] as const);
  await stage.check(`${buildingType} placed near ${around}`, async () => placed >= 0);
  return placed;
}

// Two parcels bought east of the city and a grid of roads on them: room for large buildings, whatever the save holds.
export async function eastDistrict(stage: Stage): Promise<void> {
  await buyParcels(stage, [[5, 3], [5, 4]]);
  for (const y of [56, 68]) await road(stage, [78, y], [94, y]);
  for (const x of [82, 92]) await road(stage, [x, 56], [x, 68]);
}

// Plenty of Urbs and Goods: a promo shows the effect of a build, never the budget.
export async function prosper(stage: Stage): Promise<void> {
  await stage.page.evaluate(() => {
    const store = window.__gameStore!;
    const state = store.getState().state;
    store.getState().replaceState({ ...state, urbs: 5_000_000, storage: { ...state.storage, materials: { ...state.storage.materials, wood: 900, stone: 600, coal: 600 }, goods: { ...state.storage.goods, planks: 2000, bricks: 2000, tiles: 1500, tools: 500 } } });
  });
}

export async function buyParcels(stage: Stage, parcels: [number, number][]): Promise<void> {
  await command(stage, 'parcels bought', parcels.map(([x, y]) => ({ type: 'BuyParcel', x, y })));
}

// The camera goes to the nth building of a type: no coordinates to keep in step with a save.
export async function focusOn(stage: Stage, buildingType: string, zoom: number, seconds = 1.8, index = 0): Promise<void> {
  const at = await stage.page.evaluate(([type, nth]) => {
    const found = window.__gameStore!.getState().state.buildings.filter((building) => building.type === type)[nth];
    return found ? { x: found.x, y: found.y } : null;
  }, [buildingType, index] as const);
  await stage.check(`a ${buildingType} to show`, async () => at !== null);
  await stage.focusTile(at!.x, at!.y, zoom, seconds);
}

// Time runs while the camera moves: a time-lapse never holds a still shot.
export async function drift(stage: Stage, move: Promise<void>, lapse: { hours: number; seconds: number }): Promise<void> {
  await Promise.all([move, stage.timelapse(lapse)]);
}

// A quarter turn of the view during the flight: one swoop instead of a cut. Turn it back the other way in a later swoop.
export async function swoop(stage: Stage, [x, y]: [number, number], zoom: number, seconds: number, turn: 1 | -1): Promise<void> {
  await stage.rotateView(turn);
  await stage.focusTile(x, y, zoom, seconds);
}

// Buildings go up in a quick burst, each on the free tile nearest its spot.
export async function burst(stage: Stage, items: [type: string, x: number, y: number][], radius: number, beat = 150): Promise<number[]> {
  const ids: number[] = [];
  for (const [type, x, y] of items) {
    ids.push(await placeNear(stage, type, [x, y], radius));
    await stage.wait(beat);
  }
  return ids;
}

export async function finishConstruction(stage: Stage, buildingType: string): Promise<void> {
  const completed = await stage.page.evaluate(async (type) => {
    const constructionModule = '/src/core/buildings/construction.ts';
    const { constructionPhasesOf, phaseSupplies, stockKindOf } = await import(/* @vite-ignore */ constructionModule) as typeof import('../../src/core/buildings/construction.ts');
    const store = window.__gameStore!;
    const state = store.getState().state;
    const site = state.buildings.find(building => building.type === type && building.construction);
    if (!site) return false;

    const phases = constructionPhasesOf(site.type)!;
    const storage = { materials: { ...state.storage.materials }, goods: { ...state.storage.goods } };
    for (const phase of phases) {
      for (const [item, quantity] of phaseSupplies(phase.supplies)) {
        const stock = storage[stockKindOf(item)!] as Partial<Record<typeof item, number>>;
        stock[item] = (stock[item] ?? 0) + quantity;
      }
    }
    store.getState().replaceState({ ...state, storage });
    for (const [phase, { supplies }] of phases.entries()) {
      for (const [item, quantity] of phaseSupplies(supplies)) {
        store.getState().send({ type: 'DeliverConstructionSupplies', buildingId: site.id, phase, item, quantity });
        if (store.getState().lastError) return false;
      }
    }
    return !store.getState().state.buildings.find(building => building.id === site.id)?.construction;
  }, buildingType);
  await stage.check(`${buildingType} construction completed`, async () => completed);
}

export const urbsOf = (stage: Stage) => stage.page.evaluate(() => window.__gameStore!.getState().state.urbs);

export const stockOf = (stage: Stage, good: string) =>
  stage.page.evaluate((id) => (window.__gameStore!.getState().state.storage.goods as Record<string, number | undefined>)[id] ?? 0, good);

// A gain lands as a big figure counting up; with no gain nothing is shown, whatever the save holds.
export async function gain(stage: Stage, label: string, before: number, after: number, suffix = ''): Promise<void> {
  if (after <= before) return;
  await stage.cinematic(() => stage.stat(label, Math.round(after - before), { seconds: 1.1, suffix }));
}

export const idOf = (stage: Stage, buildingType: string, index = 0) =>
  stage.page.evaluate(([type, nth]) => window.__gameStore!.getState().state.buildings.filter((building) => building.type === type)[nth]!.id, [buildingType, index] as const);

export async function chapterIn(stage: Stage, chapter: Chapter, tempo = 1): Promise<void> {
  await stage.caption(chapter.title, undefined, 'viral', Math.round(260 / tempo));
  await stage.say(chapter.line, { wait: false, speed: tempo });
}

export async function chapterOut(stage: Stage): Promise<void> {
  await stage.endOfSpeech();
  await stage.hideCaption();
}

// Loads City management behind the scenes, cut from the film, so that it opens at once.
export async function preloadManagement(stage: Stage): Promise<void> {
  await stage.management('eco-needs', true);
  await stage.page.waitForSelector('#eco-needs', { state: 'attached', timeout: 30_000 });
  await stage.management(null);
}

async function playChapters(stage: Stage, { language, chapters, hook = false, tempo = 1 }: ShortFilm, from: number, to: number): Promise<void> {
  for (const [index, chapter] of chapters.entries()) {
    if (index < from || index >= to) continue;
    if (index === 0 && !hook) await stage.title('Urbtopia', { subtitle: TAGLINE[language] });
    await chapterIn(stage, chapter, tempo);
    await chapter.play(stage);
    await chapterOut(stage);
  }
  if (to < chapters.length) return;
  await stage.say(TAGLINE[language], { wait: false, speed: 0.9 });
  await stage.cinematic(() => stage.title('Urbtopia', { subtitle: TAGLINE[language], note: MUSIC_CREDIT[language], seconds: 3.5 }));
  await stage.endOfSpeech();
}

export function shortFilm(film: ShortFilm): Scene[] {
  const { name, state, flags, chapters, continuous = false, pedestrianDensity, setup } = film;
  // The scenes of a Short share one generic `play`: the cache reads the scenario file instead, so an edit of a chapter films it again.
  const sources = [readFileSync(join(import.meta.dirname, 'scenarios', `${name}.promo.ts`), 'utf8')];
  const options = (chapter: Chapter[], first: boolean): SceneOptions => ({
    ...(first ? { state } : { from: 'previous' as const }),
    ui: ['hud', ...new Set(chapter.flatMap((entry) => entry.ui ?? []))],
    hideTaxBadges: true,
    ...(flags ? { flags } : {}),
    ...(pedestrianDensity ? { pedestrianDensity } : {}),
    sources,
  });
  const begin = async (stage: Stage, management: boolean, first: boolean) => {
    await stage.cursor(false);
    if (first) await setup?.(stage);
    if (management) await preloadManagement(stage);
    stage.begin();
  };
  if (continuous) {
    return [scene('film', options(chapters, true), async (stage) => {
      await begin(stage, chapters.some((chapter) => chapter.management), true);
      await playChapters(stage, film, 0, chapters.length);
    })];
  }
  return chapters.map((chapter, index) => scene(chapter.name, options([chapter], index === 0), async (stage) => {
    await begin(stage, !!chapter.management, index === 0);
    await playChapters(stage, film, index, index + 1);
  }));
}

// The scenario of a Short: one text table per language, one list of chapters built from it.
export function shortScenario<T>(name: string, state: string, texts: { en: T; fr: { [K in keyof T]: string } }, chapters: (text: T, language: Language) => Chapter[], options: ShortOptions = {}) {
  return scenario(name, (language) => shortFilm({ ...options, name, language, state, chapters: chapters(texts[language] as T, language) }), { transition: 'fade' });
}
