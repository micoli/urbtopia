import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Locator } from '@playwright/test';
import type { Stage } from '../stage.ts';
import { command, eastDistrict, idOf, placeNear, prosper, shortScenario, type Chapter } from '../short.ts';

const TEXT = {
  en: {
    office: 'Open an architect office',
    officeLine: 'Build an architect office, and open its studio: here, you design the houses of your city.',
    shape: 'Start from a shape, draw the plan',
    shapeLine: 'Start from the first template, then cut its footprint, cell by cell, into a cross.',
    facade: 'Dress the facades',
    facadeLine: 'Garage doors, bay windows, arched windows: dress every facade, one slot at a time, floor by floor.',
    roof: 'Raise the roof, pick the colours',
    roofLine: 'Give each wing its roof, then choose the colours of the walls and of the roof.',
    built: 'Name it, build it in your city',
    builtLine: 'Turn around your house, name the plan, and save it. Then pick it in the Build menu, under Housing, and place it in the city: citizens move in, and pay their taxes.',
    planName: 'Norman house',
  },
  fr: {
    office: 'Ouvrez un cabinet d’architecture',
    officeLine: 'Construisez un cabinet d’architecture, et ouvrez son atelier : ici, vous dessinez les maisons de votre ville.',
    shape: 'Partez d’une forme, dessinez le plan',
    shapeLine: 'Partez du premier modèle, puis découpez son emprise, case par case, en croix.',
    facade: 'Habillez les façades',
    facadeLine: 'Portes de garage, baies vitrées, fenêtres cintrées : habillez chaque façade, un emplacement à la fois, étage par étage.',
    roof: 'Montez le toit, choisissez les couleurs',
    roofLine: 'Donnez son toit à chaque aile, puis choisissez la couleur des murs et celle du toit.',
    built: 'Nommez-la, construisez-la dans votre ville',
    builtLine: 'Faites le tour de votre maison, nommez le plan, et enregistrez-le. Puis choisissez-le dans le menu Construire, sous Logements, et posez-le dans la ville : les habitants emménagent, et paient leurs impôts.',
    planName: 'Maison normande',
  },
} as const;

const GRID = 6;
// Offsets from the centre of the gizmo of the axes to click, in turn: first the X axis, then the one that comes forward.
const GIZMO_STEPS: [number, number][] = [[24, 9], [-22, 11]];
const shot = async (stage: Stage, name: string) => { if (process.env.PROMO_SHOTS) await stage.page.screenshot({ path: `tmp/promo/architect-${name}.png` }); };

// The house the video ends on: the plan exported from the studio, drawn from the first template.
const TARGET = JSON.parse(readFileSync(join(import.meta.dirname, 'architect-target.json'), 'utf8')) as {
  floors: boolean[][][];
  roofStyles: Record<string, { type: string; high: number }>;
  wallColor: string;
  roofColor: string;
  bricks: Record<string, string>;
};

const GROUP_OF: Record<string, 'windows' | 'doors' | 'balconies'> = { window: 'windows', windowArched: 'windows', windowShutters: 'windows', windowRound: 'windows', bay: 'windows', door: 'doors', doorArched: 'doors', doorDouble: 'doors', doorGlazed: 'doors', doorGarage: 'doors', balcony: 'balconies', balconyDoor: 'balconies' };

// The plan being edited, read where the studio reports it.
const editedPlan = (stage: Stage) => stage.page.evaluate(() => window.__promo!.architect.plan()!);

const exteriorEdgesOf = (stage: Stage) => stage.page.evaluate(async () => {
  const planModule = '/src/core/architect/housePlan.ts';
  const { exteriorEdges } = await import(/* @vite-ignore */ planModule) as typeof import('../../../src/core/architect/housePlan.ts');
  return exteriorEdges(window.__promo!.architect.plan()!);
});

const cell = (stage: Stage, c: number, r: number): Locator => stage.page.locator('#studio-editor .studio-cell').nth(r * GRID + c);

// A click in a series: the cursor does not dawdle between two slots.
async function quick(stage: Stage, locator: Locator): Promise<void> {
  const box = await locator.boundingBox();
  if (!box) throw new Error(`Nothing to click on: ${locator}`);
  await stage.move(box.x + box.width / 2, box.y + box.height / 2, 280);
  await stage.page.mouse.down();
  await stage.wait(60);
  await stage.page.mouse.up();
  await stage.wait(120);
}

const tab = async (stage: Stage, mode: 'footprint' | 'facade' | 'roof' | 'colors') => {
  const trigger = stage.page.locator(`#studio-mode-${mode}`);
  await trigger.scrollIntoViewIfNeeded();
  await stage.page.waitForTimeout(500);
  await stage.click(trigger);
};
// The chips of the levels read from the roof down to the ground floor.
const level = (stage: Stage, floor: number, floorCount: number) => stage.click(stage.page.locator('.studio-levels button').nth(floorCount - floor));

// The slot of an exterior edge: the grid area of the button says which edge it is (see `edgePlacement`).
function slot(stage: Stage, c: number, r: number, dir: number): Locator {
  const column = 2 * c + 2 + (dir === 1 ? 1 : dir === 3 ? -1 : 0);
  const row = 2 * r + 2 + (dir === 2 ? 1 : dir === 0 ? -1 : 0);
  return stage.page.locator(`.studio-slot:not(.outside)[data-dir="${dir}"][style*="grid-area: ${row} / ${column};"]`);
}

// Picks a brick in the dropdown of the facade tool: its group is opened first when it has one.
async function pickBrick(stage: Stage, brick: string): Promise<void> {
  await stage.click(stage.page.getByRole('button', { name: await stage.label('architect.bricks'), exact: true }));
  const group = GROUP_OF[brick];
  if (group) {
    const toggle = stage.page.locator('.studio-accordion__toggle').filter({ hasText: await stage.label(`architect.group.${group}`) });
    if ((await toggle.getAttribute('aria-expanded')) !== 'true') await stage.click(toggle);
  }
  const name = await stage.label(`architect.brick.${brick}`);
  await stage.click(stage.page.getByRole('treeitem').filter({ hasText: new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} ·`) }).first());
}

// Footprint: the cells that differ from the target are toggled, the upper floor first (a cell cannot go while another stands on it).
async function drawFootprint(stage: Stage): Promise<void> {
  const plan = await editedPlan(stage);
  for (const floor of [1, 0]) {
    const wrong: [number, number][] = [];
    for (let r = 0; r < GRID; r++) for (let c = 0; c < GRID; c++) if (plan.floors[floor]![r]![c] !== TARGET.floors[floor]![r]![c]) wrong.push([c, r]);
    if (wrong.length === 0) continue;
    await level(stage, floor, plan.floors.length);
    for (const [c, r] of wrong) await quick(stage, cell(stage, c, r));
  }
}

// Facades: the edges whose brick differs from the target, grouped by brick, one floor at a time.
async function dressFacades(stage: Stage, floor: number, floorCount: number): Promise<void> {
  await level(stage, floor, floorCount);
  const plan = await editedPlan(stage);
  const edges = (await exteriorEdgesOf(stage)).filter((edge) => edge.floor === floor);
  const wanted = (edge: { floor: number; c: number; r: number; dir: number }) => TARGET.bricks[`${edge.floor}:${edge.c}:${edge.r}:${edge.dir}`] ?? 'wall';
  const current = (edge: { floor: number; c: number; r: number; dir: number }) => (plan.bricks as Record<string, string>)[`${edge.floor}:${edge.c}:${edge.r}:${edge.dir}`] ?? 'wall';
  const wrong = edges.filter((edge) => wanted(edge) !== current(edge));
  for (const brick of [...new Set(wrong.map(wanted))]) {
    await pickBrick(stage, brick);
    for (const edge of wrong.filter((candidate) => wanted(candidate) === brick)) await quick(stage, slot(stage, edge.c, edge.r, edge.dir));
  }
}

// A control of the side panel, scrolled into view first: in portrait the panel is shorter than its content.
async function clickInPanel(stage: Stage, locator: Locator): Promise<void> {
  // Centred, not just in view: the sticky bar of the tabs would cover a control left at the top edge.
  await locator.evaluate((element) => element.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await stage.page.waitForTimeout(300);
  await stage.click(locator);
}

// Roofs: each wing is picked on the roof map, then given its type and, for a shed, its high face.
async function shapeRoofs(stage: Stage): Promise<void> {
  const plan = await editedPlan(stage);
  const rects = await stage.page.evaluate(async (current) => {
    const planModule = '/src/core/architect/housePlan.ts';
    const { roofRects } = await import(/* @vite-ignore */ planModule) as typeof import('../../../src/core/architect/housePlan.ts');
    return roofRects(current);
  }, plan);
  for (const rect of rects) {
    const style = TARGET.roofStyles[rect.key];
    if (!style) continue;
    await clickInPanel(stage, cell(stage, rect.c0, rect.r0));
    await stage.wait(300);
    await clickInPanel(stage, stage.page.getByRole('radio', { name: await stage.label(`architect.roof.${style.type}`), exact: true }));
    if (style.type === 'shed') await clickInPanel(stage, stage.page.getByRole('radio', { name: await stage.label(`architect.dir.${style.high}`), exact: true }));
    await stage.wait(400);
    if (process.env.PROMO_SHOTS) console.log('ROOF', rect.key, '->', style.type, style.high, JSON.stringify((await editedPlan(stage)).roofStyles));
  }
}

// One of the two colour dropdowns (facade, roof): picks the swatch of a colour.
async function pickColour(stage: Stage, dropdown: number, hex: string): Promise<void> {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16));
  await stage.click(stage.page.locator('.studio-colour .dropdown-trigger').nth(dropdown));
  const option = stage.page.locator('.studio-colour .dropdown-list [role="option"]').filter({ has: stage.page.locator(`i[style*="rgb(${red}, ${green}, ${blue})"]`) }).first();
  await option.scrollIntoViewIfNeeded();
  await stage.page.waitForTimeout(500);
  await stage.click(option);
}

// The orientation gizmo, bottom right of the 3D view: a click on one of its axes turns the view along it.
async function turnAround(stage: Stage): Promise<void> {
  const view = await stage.page.locator('.studio-canvas').boundingBox();
  if (!view) throw new Error('No 3D view to turn around');
  const centre = { x: view.x + view.width - 64, y: view.y + view.height - 64 };
  for (const [dx, dy] of GIZMO_STEPS) {
    await stage.clickAt(centre.x + dx, centre.y + dy);
    await stage.wait(1600);
    await shot(stage, `gizmo-${dx}-${dy}`);
  }
}

// A free tile beside the east road where the house goes: found by trying it, then taking it back.
async function freeSpot(stage: Stage): Promise<{ x: number; y: number }> {
  const spot = await stage.page.evaluate(async () => {
    const planModule = '/src/core/architect/houseDesign.ts';
    const { housePlanTypeOf } = await import(/* @vite-ignore */ planModule) as typeof import('../../../src/core/architect/houseDesign.ts');
    const store = window.__gameStore!;
    const saved = store.getState().state.housePlans![0]!;
    const type = housePlanTypeOf(saved.plan);
    for (let x = 80; x < 94; x++) {
      for (const y of [54, 57, 58, 64, 65, 66, 69, 70]) {
        const before = store.getState().state.buildings.length;
        store.getState().send({ type: 'PlaceBuilding', buildingType: type, x, y, rotation: 0, design: { name: saved.name, plan: saved.plan, planId: saved.id } } as never);
        const after = store.getState().state.buildings;
        if (after.length <= before) continue;
        store.getState().send({ type: 'SellBuilding', id: after[after.length - 1]!.id } as never);
        return { x, y };
      }
    }
    return null;
  });
  await stage.check('a free tile for the house', async () => spot !== null);
  return spot!;
}

const openStudio = (stage: Stage) => stage.page.evaluate(() => window.__promo!.architect.open());

const closeStudio = async (stage: Stage) => stage.click(stage.page.getByRole('button', { name: await stage.label('architect.close'), exact: true }).first());

const chapters = (text: (typeof TEXT)['en']): Chapter[] => [
  {
    name: 'office',
    title: text.office,
    line: text.officeLine,
    play: async (stage) => {
      await prosper(stage);
      await eastDistrict(stage);
      await stage.focusTile(86, 62, 50, 0.1);
      const office = await placeNear(stage, 'architectOffice', [86, 62], 6);
      await command(stage, 'the office goes up four tiers', Array.from({ length: 4 }, () => ({ type: 'UpgradeBuilding', buildingId: office })));
      await stage.timelapse({ hours: 1, seconds: 2 });
      await stage.cursor(true);
      await openStudio(stage);
      await stage.wait(1500);
      await stage.click(stage.page.getByRole('button', { name: await stage.label('architect.new'), exact: true }));
      await stage.wait(800);
      await shot(stage, '1-templates');
    },
  },
  {
    name: 'shape',
    title: text.shape,
    line: text.shapeLine,
    play: async (stage) => {
      await stage.click(stage.page.locator('.studio-template:not([disabled])').first());
      await stage.wait(1500);
      await tab(stage, 'footprint');
      await drawFootprint(stage);
      await stage.wait(1000);
      await shot(stage, '2-footprint');
    },
  },
  {
    name: 'facade',
    title: text.facade,
    line: text.facadeLine,
    play: async (stage) => {
      await tab(stage, 'facade');
      const floorCount = (await editedPlan(stage)).floors.length;
      await dressFacades(stage, 0, floorCount);
      await shot(stage, '3-ground');
      await dressFacades(stage, 1, floorCount);
      await shot(stage, '4-first');
      await stage.wait(1000);
    },
  },
  {
    name: 'roof',
    title: text.roof,
    line: text.roofLine,
    play: async (stage) => {
      await tab(stage, 'roof');
      await stage.wait(600);
      await shapeRoofs(stage);
      await shot(stage, '5-roof');
      await tab(stage, 'colors');
      await pickColour(stage, 0, TARGET.wallColor);
      await stage.wait(600);
      await pickColour(stage, 1, TARGET.roofColor);
      await stage.wait(1500);
      await shot(stage, '6-colours');
      const plan = await editedPlan(stage);
      const edges = await exteriorEdgesOf(stage);
      const bricks = plan.bricks as Record<string, string>;
      const keyOf = (edge: { floor: number; c: number; r: number; dir: number }) => `${edge.floor}:${edge.c}:${edge.r}:${edge.dir}`;
      const problems = [
        ...(JSON.stringify(plan.floors) === JSON.stringify(TARGET.floors) ? [] : ['floors']),
        ...(plan.wallColor === TARGET.wallColor ? [] : [`wall colour ${plan.wallColor}`]),
        ...(plan.roofColor === TARGET.roofColor ? [] : [`roof colour ${plan.roofColor}`]),
        ...edges.filter((edge) => (bricks[keyOf(edge)] ?? 'wall') !== (TARGET.bricks[keyOf(edge)] ?? 'wall')).map((edge) => `brick ${keyOf(edge)} is ${bricks[keyOf(edge)] ?? 'wall'}, not ${TARGET.bricks[keyOf(edge)] ?? 'wall'}`),
        ...Object.entries(TARGET.roofStyles).filter(([key]) => key !== '1:1:1').flatMap(([key, style]) => {
          const given = (plan.roofStyles as Record<string, { type: string; high?: number } | undefined>)[key];
          return given && given.type === style.type && (style.type !== 'shed' || given.high === style.high) ? [] : [`roof ${key} is ${JSON.stringify(given)}`];
        }),
      ];
      await stage.check(`the plan is the house of the export: ${problems.join('; ')}`, async () => problems.length === 0);
    },
  },
  {
    name: 'built',
    title: text.built,
    line: text.builtLine,
    play: async (stage) => {
      await turnAround(stage);
      await stage.click(stage.page.getByRole('button', { name: await stage.label('architect.nav.plans'), exact: true }));
      await stage.wait(800);
      await stage.click(stage.page.locator('.text-field-with-editor input').first());
      await stage.wait(500);
      await stage.page.keyboard.press('ControlOrMeta+A');
      await stage.type(text.planName);
      await stage.click(stage.page.getByRole('button', { name: await stage.label('field.ok'), exact: true }));
      await stage.click(stage.page.getByRole('button', { name: await stage.label('architect.save'), exact: true }));
      await stage.wait(1200);
      await shot(stage, '7-saved');
      await closeStudio(stage);
      await stage.wait(800);
      // The plan is in the Build menu, under Housing, like any home.
      const spot = await freeSpot(stage);
      await stage.focusTile(spot.x, spot.y, 60, 1.8);
      await stage.ui('hud', 'build');
      await stage.click(stage.page.getByRole('button', { name: await stage.label('dock.build'), exact: true }));
      await stage.wait(600);
      const housing = stage.page.locator('.build-section-toggle').filter({ hasText: await stage.label('build.housing') });
      if ((await housing.getAttribute('aria-expanded')) !== 'true') await stage.click(housing);
      await stage.click(stage.page.locator('.flyout-item').filter({ hasText: text.planName }).first());
      await stage.wait(500);
      await stage.clickTile(spot.x, spot.y);
      await stage.wait(1200);
      await shot(stage, '8-placed');
      await stage.check('the house stands in the city', () => stage.page.evaluate(() => window.__gameStore!.getState().state.buildings.some((building) => building.design !== undefined)));
      await stage.ui('hud');
      await stage.cursor(false);
      await stage.focusTile(spot.x, spot.y, 80, 2);
      await stage.timelapse({ hours: 4, seconds: 4 });
    },
  },
];

void idOf;
export default shortScenario('architect', 'saves/ideal-city.json', TEXT, chapters, { flags: ['architect'], continuous: true });
