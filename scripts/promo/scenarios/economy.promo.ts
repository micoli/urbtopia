import type { Locator } from '@playwright/test';
import type { Stage } from '../stage.ts';
import { focusOn, gain, shortScenario, stockOf, urbsOf, type Chapter } from '../short.ts';

const TEXT = {
  en: {
    extract: 'Dig. Make. Sell.',
    extractLine: 'Pick a workshop and dig up wood. In a hurry? Finish it now, and collect.',
    make: 'Wood becomes planks',
    makeLine: 'The factory turns the wood into planks, the goods your city grows on.',
    store: 'Nothing goes to waste',
    storeLine: 'The storehouse keeps the stock, even while you are away.',
    market: 'Sell at the market',
    marketLine: 'Sell the surplus at the market. Each sale lowers the price: it recovers with time.',
    income: 'The cash rolls in',
    incomeLine: 'Citizens pay taxes: collect them one home at a time, or all at once.',
    budget: 'Keep it green',
    budgetLine: 'The budget and the production of the whole city, at a glance.',
    wood: 'Wood dug up',
    planks: 'Planks made',
    sold: 'Urbs from the market',
    urbs: 'Taxes collected',
  },
  fr: {
    extract: 'Extraire. Fabriquer. Vendre.',
    extractLine: 'Choisis un atelier et extrais du bois. Pressé ? Finalise tout de suite, et récupère.',
    make: 'Le bois devient planches',
    makeLine: 'L’usine transforme le bois en planches, les biens qui font grandir ta ville.',
    store: 'Rien ne se perd',
    storeLine: 'L’entrepôt garde le stock, même pendant ton absence.',
    market: 'Vends au marché',
    marketLine: 'Vends le surplus au marché. Chaque vente fait baisser le prix : il remonte avec le temps.',
    income: 'L’argent tombe',
    incomeLine: 'Les habitants paient des impôts : récupère-les logement par logement, ou tout d’un coup.',
    budget: 'Reste dans le vert',
    budgetLine: 'Le budget et la production de toute la ville, d’un coup d’œil.',
    wood: 'Bois extrait',
    planks: 'Planches produites',
    sold: 'Urbs du marché',
    urbs: 'Impôts récupérés',
  },
} as const;

// The buildings the film works with in `evolved-city`: an idle workshop and an idle factory, a Home with taxes to collect.
const WORKSHOP: [number, number] = [52, 56];
const FACTORY: [number, number] = [62, 56];
const HOME: [number, number] = [50, 59];

const materialOf = (stage: Stage, material: string) =>
  stage.page.evaluate((id) => (window.__gameStore!.getState().state.storage.materials as Record<string, number | undefined>)[id] ?? 0, material);

// A button of the side panel, scrolled into view first: the panel is shorter than its content in portrait.
async function press(stage: Stage, locator: Locator): Promise<void> {
  await locator.evaluate((element) => element.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await stage.page.waitForTimeout(250);
  await stage.click(locator);
}

const panel = (stage: Stage) => stage.page.locator('.side-panel');

// A production building through its side panel: the item is queued in three slots, each run finished at once, and all is collected.
async function produce(stage: Stage, tile: [number, number], item: string): Promise<void> {
  await stage.focusTile(tile[0], tile[1], 70, 1.2);
  await stage.clickTile(...tile);
  await stage.wait(700);
  await stage.check('the side panel of the building is open', async () => (await panel(stage).count()) > 0);
  const queue = panel(stage).getByRole('button').filter({ hasText: await stage.label(`item.${item}`) }).first();
  for (let run = 0; run < 3 && (await queue.count()) > 0; run++) {
    await press(stage, queue);
    await stage.wait(400);
  }
  // One run at a time: each Finish now starts the next.
  for (let rush = 0; rush < 4; rush++) {
    const button = panel(stage).locator('.slot-rush').first();
    if ((await button.count()) === 0) break;
    await press(stage, button);
    await stage.wait(500);
  }
  await press(stage, panel(stage).getByRole('button', { name: await stage.label('panel.collect'), exact: true }));
  await stage.wait(900);
}

const chapters = (text: (typeof TEXT)['en']): Chapter[] => [
  {
    name: 'extract',
    title: text.extract,
    line: text.extractLine,
    ui: ['panel'],
    play: async (stage) => {
      // Urbs to finish productions at once; the stock stays the city's own, below the capacity of its storage, so that a harvest shows.
      await stage.page.evaluate(() => window.__gameStore!.getState().replaceState({ ...window.__gameStore!.getState().state, urbs: 5_000_000 }));
      await stage.cursor(true);
      const before = await materialOf(stage, 'wood');
      await produce(stage, WORKSHOP, 'wood');
      const after = await materialOf(stage, 'wood');
      await stage.check(`wood collected (${before} → ${after})`, async () => after > before);
      await gain(stage, text.wood, before, after, ' +');
    },
  },
  {
    name: 'make',
    title: text.make,
    line: text.makeLine,
    ui: ['panel'],
    play: async (stage) => {
      const before = await stockOf(stage, 'planks');
      await produce(stage, FACTORY, 'planks');
      const after = await stockOf(stage, 'planks');
      await stage.check(`planks collected (${before} → ${after})`, async () => after > before);
      await gain(stage, text.planks, before, after, ' +');
    },
  },
  {
    name: 'store',
    title: text.store,
    line: text.storeLine,
    ui: ['panel'],
    play: async (stage) => {
      await focusOn(stage, 'storehouse', 70, 1.2);
      const at = await stage.page.evaluate(() => window.__gameStore!.getState().state.buildings.find((building) => building.type === 'storehouse')!);
      await stage.clickTile(at.x, at.y);
      await stage.wait(2200);
    },
  },
  {
    name: 'market',
    title: text.market,
    line: text.marketLine,
    play: async (stage) => {
      await stage.page.keyboard.press('Escape');
      const before = await urbsOf(stage);
      await stage.click(stage.page.getByRole('button', { name: await stage.label('dock.market'), exact: true }));
      await stage.wait(900);
      const tab = stage.page.locator('#market-tab-market');
      if ((await tab.count()) > 0 && (await tab.getAttribute('aria-selected')) !== 'true') await stage.click(tab);
      const row = stage.page.locator('.market-row').filter({ hasText: await stage.label('item.planks') }).first();
      await row.evaluate((element) => element.scrollIntoView({ block: 'center', behavior: 'instant' }));
      // Three sales one after the other: the price of the row drops with each.
      for (let sale = 0; sale < 3; sale++) {
        await stage.click(row.getByRole('button').filter({ hasText: await stage.label('market.sellOne') }));
        await stage.wait(900);
      }
      await stage.page.keyboard.press('Escape');
      await stage.wait(500);
      const after = await urbsOf(stage);
      await stage.check(`planks sold (${before} → ${after})`, async () => after > before);
      await gain(stage, text.sold, before, after, ' U');
    },
  },
  {
    name: 'income',
    title: text.income,
    line: text.incomeLine,
    ui: ['selection'],
    play: async (stage) => {
      await stage.timelapse({ hours: 3, seconds: 2 });
      const before = await urbsOf(stage);
      await stage.focusTile(HOME[0], HOME[1], 70, 1.2);
      await stage.clickTile(...HOME);
      await stage.wait(700);
      await stage.click(stage.page.locator('.building-floating-bar').getByRole('button', { name: await stage.label('panel.collect'), exact: true }));
      await stage.wait(900);
      // A double click on the Urbs of the Hud collects every Home at once.
      const urbs = stage.page.locator('.dock-stat').first();
      const box = (await urbs.boundingBox())!;
      await stage.move(box.x + box.width / 2, box.y + box.height / 2);
      await urbs.dblclick();
      await stage.wait(1200);
      const after = await urbsOf(stage);
      await stage.check(`taxes collected (${before} → ${after})`, async () => after > before);
      await gain(stage, text.urbs, before, after, ' U');
    },
  },
  {
    name: 'budget',
    title: text.budget,
    line: text.budgetLine,
    management: true,
    play: async (stage) => {
      await stage.cursor(false);
      await stage.management('eco-budget');
      await stage.wait(3500);
      await stage.management('eco-production');
      await stage.wait(3500);
    },
  },
];

export default shortScenario('economy', 'saves/evolved-city.json', TEXT, chapters, { continuous: true, hook: true, tempo: 1.1 });
