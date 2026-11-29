import { MUSIC_CREDIT } from '../credits.ts';
import { leaveInterior, openInteriorBuild, placeFixture } from '../interior.ts';
import { scenario, scene, type Language } from '../types.ts';

const TEXT = {
  en: {
    tagline: 'Build it. Grow it. Make it breathe.',
    open: 'The Tax office collects for you',
    openLine: 'The Tax office collects the taxes of the whole city, every hour, even while you are away.',
    mail: 'Files start in the Mail room',
    mailLine: 'Files start in the mail room, and need power to move.',
    tubes: 'Pneumatic tubes carry them',
    tubesLine: 'Pneumatic tubes carry the files to a desk.',
    desk: 'The Desk turns files into work',
    deskLine: 'The desk is the only bridge between arrival and return.',
    archive: 'Return tubes lead to the Archive',
    archiveLine: 'Return tubes take them to the archive. The line is complete.',
    agent: 'A Tax agent raises the share collected',
    agentLine: 'Hire a tax agent at a linked desk: every hour, the office collects a bigger share.',
    time: 'Hours pass, the Urbs come in',
    timeLine: 'Let time fly. The taxes are collected without a click.',
    stat: 'Urbs collected',
    share: 'Collection share goes up',
  },
  fr: {
    tagline: 'Construis-la. Fais-la grandir. Fais-la respirer.',
    open: 'L’hôtel des impôts collecte pour vous',
    openLine: 'L’hôtel des impôts collecte les taxes de toute la ville, chaque heure, même en votre absence.',
    mail: 'Les dossiers partent du courrier',
    mailLine: 'Les dossiers partent du courrier, qui a besoin de force motrice.',
    tubes: 'Des tubes pneumatiques les portent',
    tubesLine: 'Des tubes pneumatiques portent les dossiers jusqu’à un bureau.',
    desk: 'Le bureau traite les dossiers',
    deskLine: 'Le bureau est le seul pont entre l’arrivée et le retour.',
    archive: 'Les tubes de retour mènent aux archives',
    archiveLine: 'Les tubes de retour les amènent aux archives. La chaîne est complète.',
    agent: 'Un agent des taxes augmente la part collectée',
    agentLine: 'Embauchez un agent des taxes à un bureau relié : chaque heure, l’hôtel collecte une plus grande part.',
    time: 'Les heures passent, les Urbs rentrent',
    timeLine: 'Laissons filer le temps. Les taxes sont collectées sans un clic.',
    stat: 'Urbs collectées',
    share: 'La part collectée augmente',
  },
} as const;

const OFFICE_TILE = { x: 75, y: 60 };

export default scenario('taxOffice', (language: Language) => {
  const text = TEXT[language];
  return [
    scene('interior', { state: 'scripts/promo/states/tax-city.json', ui: ['hud'], hideTaxBadges: true }, async (stage) => {
      const floating = async (key: string) => stage.page.locator('.building-floating-bar').getByRole('button', { name: await stage.label(key) });
      const urbsOf = () => stage.page.evaluate(() => window.__gameStore!.getState().state.urbs);
      const shareOf = () => stage.page.evaluate(async () => {
        const coreModule = '/src/core/index.ts';
        const core = await import(/* @vite-ignore */ coreModule) as typeof import('../../../src/core/index.ts');
        const state = window.__gameStore!.getState().state;
        return core.taxCollectionShare(state, state.buildings.find((building) => building.type === 'taxOffice')!);
      });
      const office = () => stage.page.evaluate(() => {
        const found = window.__gameStore!.getState().state.buildings.find((building) => building.type === 'taxOffice')!;
        return JSON.stringify(found.interior ?? {});
      });

      await stage.title('Urbtopia', { subtitle: text.tagline });
      await stage.caption(text.open);
      await stage.say(text.openLine, { wait: false });
      await stage.focusTile(OFFICE_TILE.x, OFFICE_TILE.y, 70, 2);
      await stage.clickTile(OFFICE_TILE.x, OFFICE_TILE.y);
      await stage.ui('hud', 'selection');
      await stage.wait(800);
      await stage.click(await floating('panel.interior'));
      await stage.ui('hud', 'build');
      await stage.wait(1500);
      if (stage.portrait) await stage.shiftRoom(120, -170);
      await openInteriorBuild(stage);
      await stage.endOfSpeech();
      await stage.hideCaption();

      await stage.caption(text.mail);
      await stage.say(text.mailLine, { wait: false });
      await placeFixture(stage, { section: 'machines', fixture: 'taxOfficeIntakeDesk', cell: { x: 1, y: 0 } });
      await placeFixture(stage, { section: 'power', fixture: 'taxOfficeShaft', cell: { x: 2, y: 0 }, rotations: 1 });
      await placeFixture(stage, { section: 'power', fixture: 'taxOfficeMotor', cell: { x: 3, y: 0 }, rotations: 1 });
      await stage.hideCaption();

      await stage.caption(text.tubes);
      await stage.say(text.tubesLine, { wait: false });
      await placeFixture(stage, { section: 'line', fixture: 'taxOfficeArrivalTube', cell: { x: 1, y: 1 } });
      await stage.hideCaption();

      await stage.caption(text.desk);
      await stage.say(text.deskLine, { wait: false });
      await placeFixture(stage, { section: 'machines', fixture: 'taxOfficeDesk', cell: { x: 1, y: 2 }, rotations: 1 });
      await placeFixture(stage, { section: 'power', fixture: 'taxOfficeShaft', cell: { x: 2, y: 2 }, rotations: 1 });
      await placeFixture(stage, { section: 'power', fixture: 'taxOfficeMotor', cell: { x: 3, y: 2 }, rotations: 1 });
      await stage.hideCaption();

      await stage.caption(text.archive);
      await stage.say(text.archiveLine, { wait: false });
      for (const y of [3, 4, 5]) await placeFixture(stage, { section: 'line', fixture: 'taxOfficeReturnTube', cell: { x: 1, y } });
      // The Archive must stand against a wall: it is dropped already turned toward it.
      await stage.page.evaluate(() => {
        const store = window.__gameStore!.getState();
        const found = store.state.buildings.find((building) => building.type === 'taxOffice')!;
        store.send({ type: 'PlaceInteriorFixture', buildingId: found.id, fixture: 'taxOfficeArchive', x: 1, y: 6, rotation: 2 } as never);
      });
      await stage.wait(1200);
      await stage.endOfSpeech();
      await stage.hideCaption();
      await stage.check('the line has eleven Fixtures', async () => (JSON.parse(await office()).fixtures ?? []).length === 11);

      await stage.caption(text.agent);
      await stage.say(text.agentLine, { wait: false });
      const shareBefore = await shareOf();
      await stage.page.evaluate(() => {
        const store = window.__gameStore!.getState();
        const found = store.state.buildings.find((building) => building.type === 'taxOffice')!;
        const desk = found.interior!.fixtures.find((fixture) => fixture.type === 'taxOfficeDesk')!;
        store.send({ type: 'HireInteriorStaff', buildingId: found.id, role: 'taxAgent' } as never);
        store.send({ type: 'AssignInteriorStaff', buildingId: found.id, fixtureId: desk.id } as never);
      });
      await stage.ui('hud');
      await stage.wait(1500);
      // The new Job is filled on the next tick of the city.
      for (let attempt = 0; attempt < 30 && (await shareOf()) <= shareBefore; attempt++) await stage.page.waitForTimeout(500);
      await stage.check('the share collected rises', async () => (await shareOf()) > shareBefore);
      await stage.cinematic(async () => {
        await stage.ui('hud', 'build', 'panel');
        const collection = stage.page.locator('.venue-build').getByText(await stage.label('taxOffice.collection')).first();
        await stage.wait(600);
        // The Management button may already be on while its panel is hidden: a second click shows it.
        for (let click = 0; click < 2 && !(await collection.isVisible()); click++) {
          await stage.click(stage.page.getByRole('button', { name: await stage.label('venue.management') }).first());
          await stage.wait(600);
        }
        await collection.waitFor({ state: 'visible', timeout: 5000 });
        await stage.callout(collection, text.share);
        await stage.wait(3000);
        await stage.clearCallout();
      });
      await stage.check('a Tax agent works at the Desk', async () => (await office()).includes('taxAgent'));
      await stage.endOfSpeech();
      await stage.hideCaption();

      await leaveInterior(stage);
      await stage.wait(1200);
      const before = await urbsOf();
      await stage.caption(text.time);
      await stage.say(text.timeLine, { wait: false });
      await stage.focusTile(OFFICE_TILE.x, OFFICE_TILE.y, 90, 1.5);
      await stage.timelapse({ hours: 4, seconds: 8 });
      await stage.endOfSpeech();
      await stage.hideCaption();
      await stage.check('the Tax office collected Urbs by itself', async () => (await urbsOf()) > before);

      await stage.cinematic(async () => {
        await stage.ui('hud');
        await stage.focusTile(OFFICE_TILE.x, OFFICE_TILE.y, 36, 2.5);
        await stage.stat(text.stat, 1000);
        await stage.title('Urbtopia', { subtitle: text.tagline, note: MUSIC_CREDIT[language], seconds: 3.5 });
      });
    }),
  ];
}, { transition: 'fade' });
