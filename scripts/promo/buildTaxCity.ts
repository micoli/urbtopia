import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from '@playwright/test';

// Builds `states/tax-city.json`: `saves/evolved-city.json` with its Homes grown to 800 Citizens and an upgraded Tax office on a free spot of its roads.
const BASE_URL = process.env.PROMO_URL ?? 'http://127.0.0.1:5175';
const OUTPUT = join(import.meta.dirname, 'states/tax-city.json');
const base = readFileSync(join(import.meta.dirname, '../../saves/evolved-city.json'), 'utf8');

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 768 } });
await page.goto(`${BASE_URL}/?promo`);
await page.locator('#splash').waitFor({ state: 'detached', timeout: 60_000 });
await page.waitForFunction(() => window.__promo !== undefined);

const result = await page.evaluate(async (baseText) => {
  await window.__promo!.loadState(baseText);
  const store = window.__gameStore!;
  const envelopeModule = '/src/persistence/envelope.ts';
  const { serializeEnvelope } = await import(/* @vite-ignore */ envelopeModule) as typeof import('../../src/persistence/envelope.ts');
  const get = () => store.getState();
  get().replaceState({ ...get().state, urbs: 1_000_000, buildings: get().state.buildings.map((building) => (building.type === 'home' ? { ...building, tier: 8 } : building)) });
  const roads = get().state.roads;
  let placed: { x: number; y: number } | undefined;
  for (const road of roads) {
    for (let dx = -4; dx <= 4 && !placed; dx++) {
      for (let dy = -4; dy <= 4 && !placed; dy++) {
        get().send({ type: 'PlaceBuilding', buildingType: 'taxOffice', x: road.x + dx, y: road.y + dy, rotation: 0 } as never);
        if (!get().lastError) placed = { x: road.x + dx, y: road.y + dy };
      }
    }
    if (placed) break;
  }
  if (!placed) throw new Error(`no spot: ${JSON.stringify(get().lastError)}`);
  const office = get().state.buildings.find((building) => building.type === 'taxOffice')!;
  get().send({ type: 'UpgradeBuilding', buildingId: office.id } as never);
  if (get().lastError) throw new Error(`upgrade: ${JSON.stringify(get().lastError)}`);
  const coreModule = '/src/core/index.ts';
  const core = await import(/* @vite-ignore */ coreModule) as typeof import('../../src/core/index.ts');
  // The city is short of power: Power plants on free spots until nothing is unmet.
  for (let plants = 0; plants < 40 && core.energyStats(get().state).unmet > 0; plants++) {
    let done = false;
    for (const road of roads) {
      for (let dx = -6; dx <= 6 && !done; dx += 2) {
        for (let dy = -6; dy <= 6 && !done; dy += 2) {
          get().send({ type: 'PlaceBuilding', buildingType: 'powerPlant', x: road.x + dx, y: road.y + dy, rotation: 0 } as never);
          done = !get().lastError;
        }
      }
      if (done) break;
    }
    if (!done) throw new Error('no spot for a Power plant');
  }
  // The Tax agent needs an unemployed Citizen: Factories are removed until a Job of the Tax office would be filled.
  const officeId = get().state.buildings.find((building) => building.type === 'taxOffice')!.id;
  const hired = get().state;
  get().send({ type: 'HireInteriorStaff', buildingId: officeId, role: 'taxAgent' } as never);
  const jobsFilled = () => {
    const found = get().state.buildings.find((building) => building.id === officeId)!;
    return (core.congestionStats(get().state).filledJobs.get(officeId) ?? 0) >= core.jobsOf(found);
  };
  for (let removed = 0; removed < 40 && !jobsFilled(); removed++) {
    const factory = get().state.buildings.find((building) => building.type === 'factory');
    if (!factory) break;
    get().replaceState({ ...get().state, buildings: get().state.buildings.filter((building) => building.id !== factory.id) });
  }
  if (!jobsFilled()) throw new Error('the Tax agent Job stays unfilled');
  const unstaffed = get().state.buildings.map((building) => (building.id === officeId ? hired.buildings.find((before) => before.id === officeId)! : building));
  get().replaceState({ ...get().state, buildings: unstaffed, urbs: 8000 });
  const energy = core.energyStats(get().state);
  return { energy, placed, text: serializeEnvelope(get().state, Date.now()) };
}, base);
writeFileSync(OUTPUT, result.text);
await browser.close();
console.log(OUTPUT, JSON.stringify(result.placed), JSON.stringify(result.energy));
