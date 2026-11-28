import type { Stage } from '../stage.ts';
import { shortScenario, type Chapter } from '../short.ts';

const TEXT = {
  en: {
    drop: 'Drop in the street',
    dropLine: 'Open Networks, pick Street view, and tap the map: you drop right into the street, at the eye level of a citizen.',
    walk: 'Walk your city',
    walkLine: 'Tap a ring to walk to it, or hold the key and stroll down the avenue, past the shops and the places of worship.',
    look: 'Look around',
    lookLine: 'Drag to look around: up at the buildings, down the next street.',
    night: 'Night falls',
    nightLine: 'The citizens go home, and as night falls, the windows light up.',
    back: 'Back to the city',
    backLine: 'One tap, and you are back above your city.',
  },
  fr: {
    drop: 'Plongez dans la rue',
    dropLine: 'Ouvrez Réseaux, choisissez Vue rue, et touchez la carte : vous voilà dans la rue, à hauteur d’habitant.',
    walk: 'Marchez dans votre ville',
    walkLine: 'Touchez un anneau pour y aller, ou maintenez la touche et descendez l’avenue, devant les commerces et les lieux de culte.',
    look: 'Regardez autour de vous',
    lookLine: 'Glissez pour regarder autour : levez les yeux vers les immeubles, tournez-vous vers la rue suivante.',
    night: 'La nuit tombe',
    nightLine: 'Les habitants rentrent chez eux, et à la tombée de la nuit, les fenêtres s’allument.',
    back: 'Retour à la ville',
    backLine: 'Un geste, et vous voilà de retour au-dessus de votre ville.',
  },
} as const;

// The walk: drop on the north avenue (shops, a mosque, a synagogue, a church), east to the crossing, down to the south street and its row of shops.
// Waypoints in tiles; the walker's positions are in world units, a tile centre is at +0.5.
const DROP: [number, number] = [53, 57];
const AVENUE_END: [number, number] = [63, 57];
const CROSSING_SOUTH: [number, number] = [63, 61];
const SHOP_ROW: [number, number] = [58, 61];
// Up the south street and across it, at the bakery and the homes of the other side: a view along the street never grazes the facade of its own pavement.
const STREET_VIEW: [number, number] = [65, 64];
// Across the avenue from its east end.
const MOSQUE: [number, number] = [62, 54];

type Walker = { x: number; z: number; yaw: number; walking: boolean; rings: { x: number; y: number; targetX: number; targetZ: number }[] };
const walker = (stage: Stage) => stage.page.evaluate(() => window.__promo!.streetViewWalker()) as Promise<Walker | null>;
const distanceTo = (point: { x: number; z: number }, [x, y]: [number, number]) => Math.hypot(point.x - (x + 0.5), point.z - (y + 0.5));

async function arrive(stage: Stage): Promise<void> {
  for (let tries = 0; tries < 80; tries++) {
    const state = await walker(stage);
    if (!state?.walking) return;
    await stage.page.waitForTimeout(100);
  }
}

// Walks ring by ring towards a waypoint: each time the ring that brings it closest is tapped; with none in sight the view turns a little.
async function walkTo(stage: Stage, waypoint: [number, number]): Promise<void> {
  for (let step = 0; step < 30; step++) {
    const state = await walker(stage);
    await stage.check('the camera is in the street', async () => state !== null);
    const here = distanceTo(state!, waypoint);
    if (here < 1) return;
    const best = state!.rings
      .map((ring) => ({ ring, distance: distanceTo({ x: ring.targetX, z: ring.targetZ }, waypoint) }))
      .filter(({ distance }) => distance < here - 0.2)
      .sort((a, b) => a.distance - b.distance)[0];
    if (!best) {
      await look(stage, stage.page.viewportSize()!.width * 0.3, 0);
      continue;
    }
    // A ring off the picture: the head turns towards it first.
    const { width, height } = stage.page.viewportSize()!;
    if (best.ring.x < 80 || best.ring.x > width - 80 || best.ring.y < 40 || best.ring.y > height - 40) {
      await turnTo(stage, { x: best.ring.targetX, z: best.ring.targetZ });
      continue;
    }
    await stage.clickAt(best.ring.x, best.ring.y);
    await arrive(stage);
    await stage.wait(250);
  }
  const last = await walker(stage);
  await stage.check(`the walk reaches ${waypoint}`, async () => !!last && distanceTo(last, waypoint) < 1.5);
}

// Holds the walk key: the walker goes straight on, stopping at each crossing, until it is near the waypoint.
async function stroll(stage: Stage, waypoint: [number, number]): Promise<void> {
  for (let leg = 0; leg < 12; leg++) {
    const state = await walker(stage);
    if (!state || distanceTo(state, waypoint) < 1) return;
    await stage.page.keyboard.down('z');
    await stage.page.waitForTimeout(stage.fast ? 400 : 1600);
    await stage.page.keyboard.up('z');
    await arrive(stage);
  }
}

// A drag on the view turns the head: dx to the side, dy up or down.
async function look(stage: Stage, dx: number, dy: number): Promise<void> {
  const size = stage.page.viewportSize()!;
  const centre = { x: size.width / 2, y: size.height * 0.55 };
  // Step by step, also under `--fast`: the view turns with each move of the pointer, a single jump would turn it once.
  const steps = 40;
  await stage.move(centre.x, centre.y, 300);
  await stage.page.mouse.down();
  for (let step = 1; step <= steps; step++) {
    await stage.page.mouse.move(centre.x - (dx * step) / steps, centre.y - (dy * step) / steps);
    await stage.page.waitForTimeout(stage.fast ? 5 : 30);
  }
  await stage.page.mouse.up();
}

// The yaw the camera has when it faces a point: it looks along (sin yaw, cos yaw).
const LOOK_SPEED = 0.005;
const angleTo = (from: { x: number; z: number }, to: { x: number; z: number }) => Math.atan2(to.x - from.x, to.z - from.z);
const wrap = (angle: number) => Math.atan2(Math.sin(angle), Math.cos(angle));

// Turns the head, a drag at a time, until a point of the world is straight ahead. `sweep` forces the way round (1: yaw up, -1: yaw down),
// so that a half turn sweeps over the street rather than over the facade of the pavement.
async function turnTo(stage: Stage, target: { x: number; z: number }, sweep?: 1 | -1): Promise<void> {
  const { width } = stage.page.viewportSize()!;
  for (let drag = 0; drag < 6; drag++) {
    const state = await walker(stage);
    if (!state) return;
    let turn = wrap(angleTo(state, target) - state.yaw);
    if (sweep && Math.abs(turn) > 0.12 && Math.sign(turn) !== sweep) turn += sweep * 2 * Math.PI;
    if (Math.abs(turn) < 0.12) return;
    const dx = turn / LOOK_SPEED;
    await look(stage, Math.sign(dx) * Math.min(Math.abs(dx), width * 0.45), 0);
  }
}

// Turns the head until the waypoint is ahead: a ring towards it shows up.
async function face(stage: Stage, waypoint: [number, number]): Promise<void> {
  await turnTo(stage, { x: waypoint[0] + 0.5, z: waypoint[1] + 0.5 });
}

// Dusk to night, a quarter of an hour at a time: Daytime lasts until 22 h, the windows light up as the night comes.
async function nightfall(stage: Stage, from: number, to: number): Promise<void> {
  for (let hour = from; hour <= to; hour += 0.25) {
    await stage.pinCycleHour(hour);
    await stage.wait(stage.fast ? 30 : 600);
  }
}

const chapters = (text: (typeof TEXT)['en']): Chapter[] => [
  {
    name: 'drop',
    title: text.drop,
    line: text.dropLine,
    ui: ['build'],
    play: async (stage) => {
      await stage.focusTile(57, 59, 46, 0.1);
      await stage.cursor(true);
      await stage.wait(1200);
      await stage.click(stage.page.getByRole('button', { name: await stage.label('dock.networks'), exact: true }));
      await stage.wait(700);
      await stage.click(stage.page.locator('.flyout-row').filter({ hasText: await stage.label('dock.streetView') }).locator('.flyout-info'));
      await stage.wait(700);
      await stage.clickTile(...DROP);
      await stage.wait(1500);
      await stage.check('the camera dropped into the street', async () => (await walker(stage)) !== null);
    },
  },
  {
    name: 'walk',
    title: text.walk,
    line: text.walkLine,
    play: async (stage) => {
      await face(stage, AVENUE_END);
      await walkTo(stage, [56, 57]);
      await stroll(stage, AVENUE_END);
      await walkTo(stage, AVENUE_END);
    },
  },
  {
    name: 'look',
    title: text.look,
    line: text.lookLine,
    play: async (stage) => {
      // Across the avenue, the mosque: a drag up lifts the eyes to it, a drag down brings them back to the street.
      await face(stage, MOSQUE);
      await look(stage, 0, 120);
      await stage.wait(900);
      await look(stage, 0, -120);
      await stage.wait(400);
      await face(stage, CROSSING_SOUTH);
      await walkTo(stage, CROSSING_SOUTH);
      await walkTo(stage, SHOP_ROW);
    },
  },
  {
    name: 'night',
    title: text.night,
    line: text.nightLine,
    play: async (stage) => {
      // Up the street, at an angle across it, as the windows light up: the head turns round by the street side (south, yaw up), then the night holds.
      await turnTo(stage, { x: STREET_VIEW[0] + 0.5, z: STREET_VIEW[1] + 0.5 }, 1);
      await nightfall(stage, 21.5, 23.5);
      await stage.wait(5000);
    },
  },
  {
    name: 'back',
    title: text.back,
    line: text.backLine,
    play: async (stage) => {
      await stage.click(stage.page.getByRole('button', { name: await stage.label('streetView.exit'), exact: true }));
      await stage.wait(800);
      await stage.cursor(false);
      // The city view comes back where it was: it stays there, close to the streets just walked.
      await stage.wait(2500);
    },
  },
];

export default shortScenario('streetview', 'saves/ideal-city.json', TEXT, chapters, { continuous: true, pedestrianDensity: 'low' });
