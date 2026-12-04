import { expect, test, type CDPSession, type Locator, type Page } from '@playwright/test';

async function seedCity(page: Page) {
  await page.evaluate(async () => {
    const { gameStore } = await import('../src/store/gameStore.ts');
    const { newGame, createBuilding } = await import('../src/core/index.ts');
    const state = newGame({ seed: 'interface-modes', now: Date.now(), tutorial: false });
    gameStore.getState().replaceState({
      ...state,
      marketUnlocked: true,
      buildings: [createBuilding(50, 'storehouse', 64, 64, 0)],
      nextId: 51,
      storage: { materials: { wood: 12 }, goods: { tools: 20 } },
    });
  });
}

async function start(page: Page) {
  await page.addInitScript(() => {
    if (!localStorage.getItem('urbtopia-prefs')) localStorage.setItem('urbtopia-prefs', JSON.stringify({ language: 'fr', layout: 'A' }));
  });
  await page.goto('/?e2e');
  await expect(page.locator('#splash')).toHaveCount(0, { timeout: 30_000 });
  await seedCity(page);
}

async function displaySettings(page: Page) {
  await page.getByRole('button', { name: 'Réglages', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Réglages' });
  await dialog.getByRole('tab', { name: 'Affichage' }).click();
  return dialog;
}

async function expectWindowPlacement(dialog: Locator, bounds: { right: number; width: number; top?: number; bottom?: number }) {
  await expect.poll(() => dialog.evaluate((windowElement) => {
    const rect = windowElement.getBoundingClientRect();
    return { top: rect.top, right: innerWidth - rect.right, bottom: innerHeight - rect.bottom, width: rect.width };
  })).toMatchObject(bounds);
}

async function expectRoundedExpandedWindow(dialog: Locator, gutter: number) {
  const width = dialog.page().viewportSize()!.width - 2 * gutter;
  await expectWindowPlacement(dialog, { right: gutter, top: gutter, bottom: gutter, width });
  await expect(dialog).toHaveCSS('border-radius', /^[1-9]\d*px$/);
}

async function scrollPanelToBottom(page: Page, body: Locator, touch: CDPSession | null, startX?: number) {
  const bounds = (await body.boundingBox())!;
  const x = Math.round(startX ?? bounds.x + bounds.width / 2);
  const startY = Math.round(bounds.y + bounds.height - 16);
  const distance = Math.round(bounds.height - 32);
  if (!touch) {
    await page.mouse.move(x, startY);
    await page.mouse.wheel(0, 2500);
    return;
  }
  for (let swipe = 0; swipe < 6; swipe++) {
    const remaining = await body.evaluate(element => element.scrollHeight - element.clientHeight - element.scrollTop);
    if (remaining <= 1) return;
    await touch.send('Input.synthesizeScrollGesture', {
      x,
      y: startY,
      yDistance: -distance,
      gestureSourceType: 'touch',
      preventFling: true,
    });
  }
}

async function tapVenueCell(page: Page, mobile: boolean, x: number, y: number) {
  const point = await page.evaluate(async ({ x, y }) => {
    const { venueSceneHandle } = await import('../src/store/venueSceneHandle.ts');
    const scene = venueSceneHandle.current!;
    await scene.ready;
    return scene.screenOfCell(x, y);
  }, { x, y });
  if (mobile) await page.touchscreen.tap(point.x, point.y);
  else await page.mouse.click(point.x, point.y);
}

for (const mobile of [false, true]) {
  test.describe(mobile ? 'modern interiors on a phone' : 'modern interiors on a desktop', () => {
    test.use({ viewport: mobile ? { width: 390, height: 844 } : { width: 1280, height: 900 }, hasTouch: mobile, isMobile: mobile });

    test('places and inspects real hotel fixtures while preserving the catalogue', async ({ page }) => {
      test.setTimeout(60_000);
      await page.addInitScript(({ mobile }) => {
        localStorage.setItem('urbtopia-prefs', JSON.stringify({
          language: 'fr', interfaceMode: 'control-center', interfaceTheme: mobile ? 'dark' : 'light', pickMode: 'base',
        }));
        localStorage.setItem('urbtopia-demonstration-preferences', JSON.stringify({ seenTypes: ['hotel', 'home', 'workshop'], hiddenTypes: [] }));
      }, { mobile });
      await start(page);
      await page.evaluate(async () => {
        const { gameStore } = await import('../src/store/gameStore.ts');
        const { venueStore } = await import('../src/store/venueStore.ts');
        const { newGame, createBuilding } = await import('../src/core/index.ts');
        const state = newGame({ seed: 'modern-interiors', now: Date.now(), tutorial: false });
        const hotel = createBuilding(50, 'hotel', 64, 64, 0);
        gameStore.getState().replaceState({ ...state, urbs: 100_000, buildings: [hotel], nextId: 51 });
        venueStore.getState().open(50);
      });

      const room = page.getByRole('dialog', { name: 'Gérer', exact: true });
      const rail = room.getByRole('navigation', { name: 'Navigation', exact: true });
      const radial = room.getByRole('button', { name: 'Ouvrir le menu' });
      await expect(room.locator('.modern-venue-hud').getByRole('heading', { name: 'Hôtel' })).toBeVisible();
      await expect(room.locator('.modern-venue-hud .dock-stat__column')).toHaveCount(2);
      await expect(radial).toHaveCount(0);
      await expect(rail.getByRole('button', { name: 'Ville', exact: true })).toHaveCSS('border-top-width', '0px');
      const railCodex = rail.getByRole('button', { name: 'Codex', exact: true });
      await expect(railCodex).toBeVisible();
      await expect(railCodex.locator('img')).toHaveAttribute('src', /\/codex\.png$/);
      const breaker = rail.getByRole('button', { name: 'Disjoncteur' });
      await expect(breaker).toHaveAttribute('aria-pressed', 'true');
      await expect(breaker).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
      await expect(breaker).toHaveCSS('box-shadow', 'none');
      await expect(breaker.locator('img')).toHaveAttribute('src', /interior-domestic-switch-on\.png$/);
      await breaker.click();
      await expect(breaker.locator('img')).toHaveAttribute('src', /interior-domestic-switch-off\.png$/);
      await breaker.click();
      const build = rail.getByRole('button', { name: 'Construire', exact: true });
      await expect(build.locator('img')).toHaveAttribute('src', /interior-build-place\.png$/);
      await build.click();
      const catalogue = room.getByRole('complementary', { name: 'Construire' });
      const place = catalogue.getByRole('button', { name: 'Placer dans la pièce' });
      await expect(place).toBeDisabled();
      await expect(catalogue).toHaveCSS('background-color', mobile ? 'rgb(23, 43, 38)' : 'rgb(240, 245, 242)');
      if (mobile) {
        const bounds = await catalogue.boundingBox();
        expect(bounds!.x).toBeGreaterThan(0);
        expect(bounds!.x + bounds!.width).toBeLessThan(390);
        expect(bounds!.y + bounds!.height).toBeLessThan(await room.locator('.venue-rotate-buttons').evaluate(element => element.getBoundingClientRect().top));
        await expect(rail).toBeHidden();
        await page.setViewportSize({ width: 320, height: 500 });
        await expect(catalogue.getByRole('searchbox')).toBeInViewport();
        await expect(place).toBeInViewport();
        await page.setViewportSize({ width: 390, height: 844 });
      }

      const scrollable = catalogue.locator('.tool-catalog__results');
      expect(await scrollable.evaluate(element => element.scrollHeight > element.clientHeight)).toBe(true);
      const category = catalogue.getByRole('combobox', { name: 'Catégorie' });
      await category.click();
      await catalogue.getByRole('option', { name: 'Lits', exact: true }).click();
      await expect(catalogue.getByRole('status')).toHaveText('3 résultats');
      const search = catalogue.getByRole('searchbox', { name: 'Rechercher' });
      await search.fill('lit simple');
      await expect(catalogue.getByRole('status')).toHaveText('1 résultat');
      const singleBed = catalogue.getByRole('button', { name: 'Lit simple', exact: true });
      await singleBed.click();
      await expect(singleBed).toHaveAttribute('aria-pressed', 'true');
      await place.click();
      await expect(catalogue).toBeHidden();
      await expect(room.locator('.modern-venue-hint')).toContainText('Lit simple');

      await tapVenueCell(page, mobile, 1, 1);
      await expect(catalogue).toBeVisible();
      await expect(search).toHaveValue('lit simple');
      await expect(place).toBeDisabled();
      await tapVenueCell(page, mobile, 1, 1);
      const detail = room.getByRole('complementary', { name: 'Équipement' });
      await expect(detail.getByRole('heading', { name: 'Lit simple' })).toBeVisible();
      await expect(detail.getByRole('button', { name: 'Déplacer' })).toBeVisible();
      const floatingMove = room.locator('.venue-fixture-toolbar').getByRole('button', { name: 'Déplacer' });
      await expect(floatingMove).toBeVisible();
      await floatingMove.click({ trial: true });
      await detail.getByRole('tab', { name: 'Aide et analyse' }).click();
      const fixtureHelp = detail.getByRole('tabpanel', { name: 'Aide et analyse' });
      await expect(fixtureHelp.getByRole('button', { name: 'À propos de Lit simple' })).toBeVisible();
      await expect(fixtureHelp.getByRole('button', { name: 'Déplacer' })).toHaveCount(0);
      if (mobile) {
        await expect(catalogue).toBeHidden();
        await detail.getByRole('button', { name: 'Revenir au panneau précédent' }).click();
      } else {
        await expect(catalogue).toBeVisible();
        const [left, right] = await Promise.all([catalogue.boundingBox(), detail.boundingBox()]);
        expect(left!.x + left!.width).toBeLessThan(right!.x);
        await detail.getByRole('button', { name: 'Fermer' }).click();
      }
      await expect(search).toHaveValue('lit simple');

      await page.evaluate(async () => {
        const { prefsStore } = await import('../src/i18n/prefsStore.ts');
        prefsStore.getState().setInterfaceNavigation('radial');
      });
      await expect(rail).toHaveCount(0);
      await expect(radial).toBeVisible();
      await radial.click();
      const menu = room.getByRole('navigation', { name: 'Menu radial' });
      const openCodex = menu.getByRole('button', { name: 'Codex' });
      await expect(openCodex).toBeVisible();
      await expect(openCodex.locator('img')).toHaveAttribute('src', /\/codex\.png$/);
      await expect.poll(() => openCodex.locator('img').evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
      await page.keyboard.press('Escape');
      await expect(catalogue).toBeVisible();
      await radial.click();
      await openCodex.click();
      const codex = page.getByRole('dialog', { name: 'Codex', exact: true });
      await expect(codex).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(codex).toBeHidden();
      await expect(catalogue).toBeVisible();
      await radial.click();
      await menu.getByRole('button', { name: 'Ville', exact: true }).click();
      await expect(room).toBeHidden();
    });
  });
}

test('Belvédère uses the contextual actions and indicators of each interior', async ({ page }) => {
  test.setTimeout(60_000);
  await page.addInitScript(() => {
    localStorage.setItem('urbtopia-prefs', JSON.stringify({ language: 'fr', interfaceMode: 'belvedere', autoOpenSelection: false }));
    localStorage.setItem('urbtopia-demonstration-preferences', JSON.stringify({ seenTypes: ['home', 'workshop', 'hospital', 'taxOffice'], hiddenTypes: [] }));
  });
  await start(page);
  await page.evaluate(async () => {
    const { gameStore } = await import('../src/store/gameStore.ts');
    const { venueStore } = await import('../src/store/venueStore.ts');
    const { newGame, createBuilding, interiorExampleOf } = await import('../src/core/index.ts');
    const state = newGame({ seed: 'contextual-interiors', now: Date.now(), tutorial: false });
    const fixtures = interiorExampleOf('workshop')!.fixtures.map((piece, index) => ({ id: index + 1, ...piece }));
    const workshop = { ...createBuilding(50, 'workshop', 64, 64, 0), interior: { fixtures, nextFixtureId: fixtures.length + 1 } };
    const buildings = [workshop, createBuilding(51, 'home', 70, 64, 0), createBuilding(52, 'hospital', 78, 64, 0), createBuilding(53, 'taxOffice', 86, 64, 0)];
    gameStore.getState().replaceState({ ...state, urbs: 100_000, buildings, nextId: 54 });
    venueStore.getState().open(50);
  });
  const room = page.getByRole('dialog', { name: 'Gérer', exact: true });
  const rail = room.getByRole('navigation', { name: 'Navigation', exact: true });
  const hud = room.locator('.modern-venue-hud');
  await expect(hud.getByRole('heading', { name: 'Atelier' })).toBeVisible();
  await expect(rail.getByRole('button', { name: 'Événements' })).toHaveCount(0);
  const breaker = rail.getByRole('button', { name: 'Disjoncteur' });
  await expect(breaker).toHaveAttribute('aria-pressed', 'true');
  await expect(breaker.locator('img')).toHaveAttribute('src', /interior-industrial-switch-on\.png$/);
  await breaker.click();
  await expect(breaker).toHaveAttribute('aria-pressed', 'false');
  await expect(breaker.locator('img')).toHaveAttribute('src', /interior-industrial-switch-off\.png$/);
  await rail.getByRole('button', { name: 'Construire' }).click();
  await page.evaluate(async () => {
    const { venueStore } = await import('../src/store/venueStore.ts');
    venueStore.getState().selectPlaced(1, true);
  });
  const mini = room.locator('.modern-venue-mini');
  await expect(mini).toBeVisible();
  await mini.getByRole('button').click();
  await expect(room.getByRole('complementary', { name: 'Équipement' })).toBeVisible();
  await expect(room.getByRole('complementary', { name: 'Construire' })).toBeHidden();

  for (const [id, title, stat, hasStaff] of [
    [51, 'Logement', 'Confort', false],
    [52, 'Hôpital', 'Qualité', true],
    [53, 'Hôtel des impôts', 'Prochaine collecte', true],
  ] as const) {
    await page.evaluate(async (venueId) => {
      const { venueStore } = await import('../src/store/venueStore.ts');
      venueStore.getState().open(venueId);
    }, id);
    await expect(hud.getByRole('heading', { name: title })).toBeVisible();
    await expect(hud.getByText(stat, { exact: false })).toBeVisible();
    await expect(rail.getByRole('button', { name: 'Personnel' })).toHaveCount(hasStaff ? 1 : 0);
    await expect(rail.getByRole('button', { name: 'Parquet' })).toBeVisible();
  }
});

for (const mobile of [false, true]) {
  test.describe(mobile ? 'interface modes on a phone' : 'interface modes on a desktop', () => {
    test.use({ viewport: mobile ? { width: 320, height: 800 } : { width: 1280, height: 900 }, hasTouch: mobile, isMobile: mobile });

    test('switches modes without replacing the scene and restores the legacy layout', async ({ page }) => {
      test.setTimeout(60_000);
      const errors: string[] = [];
      page.on('pageerror', (error) => errors.push(error.message));
      await start(page);
      const root = page.locator('html');
      await expect(root).toHaveAttribute('data-layout', 'A');
      await page.locator('.scene-canvas').evaluate((canvas) => canvas.setAttribute('data-test-kept', 'yes'));
      let settings = await displaySettings(page);
      await expect(settings.getByRole('radio', { name: 'Sombre' })).toBeChecked();
      await settings.getByRole('radio', { name: 'Clair' }).click();
      await expect(root).toHaveAttribute('data-layout', 'A');
      await expect(settings).toHaveCSS('background-color', 'rgb(255, 255, 255)');
      await settings.getByRole('radio', { name: 'Sombre' }).click();
      await expect(settings).toHaveCSS('background-color', 'rgb(16, 20, 32)');
      await settings.getByRole('radio', { name: 'Clair' }).click();
      await settings.getByRole('radio', { name: 'Belvédère' }).click();
      await expect(root).toHaveAttribute('data-interface-mode', 'belvedere');
      await expect(root).toHaveAttribute('data-interface-theme', 'light');
      await expect(settings).toHaveCSS('background-color', 'rgb(255, 255, 255)');
      const settingsTitle = settings.getByRole('heading', { name: 'Réglages' });
      await expect(settingsTitle).toHaveCSS('font-size', mobile ? '20px' : '23px');
      await expect(settingsTitle).toHaveCSS('font-weight', '720');
      await expect(settingsTitle).toHaveCSS('color', 'rgb(39, 53, 44)');
      const displayTab = settings.getByRole('tab', { name: 'Affichage' });
      await expect(displayTab).toHaveCSS('font-size', '13px');
      await expect(displayTab).toHaveCSS('color', 'rgb(17, 17, 17)');
      await settings.getByRole('radio', { name: 'Sombre' }).click();
      await expect(root).toHaveAttribute('data-interface-theme', 'dark');
      const rail = page.locator('.modern-rail');
      const hud = page.locator('.modern-city-hud');
      const buildButton = rail.getByRole('button', { name: 'Construire', exact: true });
      await expect(rail).toHaveCSS('background-color', 'rgb(34, 43, 36)');
      await expect(hud).toHaveCSS('background-color', 'rgb(34, 43, 36)');
      await expect(buildButton).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
      await expect(settings).toHaveCSS('background-color', 'rgb(34, 43, 36)');
      await expect(settingsTitle).toHaveCSS('color', 'rgb(255, 248, 233)');
      await settings.getByRole('radio', { name: 'Centre de contrôle' }).click();
      await expect(root).toHaveAttribute('data-interface-mode', 'control-center');
      await expect(root).toHaveAttribute('data-interface-theme', 'dark');
      await expect(rail).toHaveCSS('background-color', 'rgb(23, 43, 38)');
      await expect(hud).toHaveCSS('background-color', 'rgb(23, 43, 38)');
      await expect(buildButton).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
      await expect(settings).toHaveCSS('background-color', 'rgb(23, 43, 38)');
      await expect(settingsTitle).toHaveCSS('color', 'rgb(240, 245, 233)');
      if (mobile) await expectWindowPlacement(settings, { right: 8, bottom: 72, width: 304 });
      const expand = settings.getByRole('button', { name: 'Agrandir la fenêtre' });
      await expand.click();
      await expect(page.locator('[data-expanded-window="true"]')).toBeVisible();
      await expectRoundedExpandedWindow(settings, mobile ? 3 : 12);
      await expect(settings.locator('header').first()).toHaveCSS('background-color', 'rgb(23, 43, 38)');
      await page.keyboard.press('Escape');
      await expect(expand).toBeFocused();
      if (mobile) await expectWindowPlacement(settings, { right: 8, bottom: 72, width: 304 });
      await expect(settings.getByRole('tab', { name: 'Affichage', selected: true })).toBeVisible();
      await settings.getByRole('radio', { name: 'Clair' }).click();
      await settings.getByRole('button', { name: 'Fermer', exact: true }).click();
      await expect(rail).toHaveCSS('background-color', 'rgb(255, 255, 255)');
      await expect(hud).toHaveCSS('background-color', 'rgb(255, 255, 255)');
      await expect(page.locator('.modern-city-hud__row')).toHaveCount(2);
      await expect(page.locator('.scene-canvas')).toHaveAttribute('data-test-kept', 'yes');
      await page.getByRole('navigation', { name: 'Navigation' }).getByRole('button', { name: 'Construire', exact: true }).click();
      const catalog = page.getByRole('complementary', { name: 'Construire' });
      await expect(catalog).toHaveCSS('background-color', 'rgb(240, 245, 242)');
      await expect(catalog.getByRole('heading', { name: 'Construire' })).toHaveCSS('color', 'rgb(33, 59, 53)');
      const field = catalog.locator('.search-field');
      await expect(field).toHaveCSS('background-color', 'rgb(225, 235, 228)');
      await expect(field).toHaveCSS('font-size', mobile ? '16px' : '14px');
      await catalog.getByRole('button', { name: 'Fermer', exact: true }).click();

      if (!mobile) {
        for (const title of ['Marché', 'Événements']) {
          await rail.getByRole('button', { name: title, exact: true }).click();
          const dialog = page.getByRole('dialog', { name: title, exact: true });
          await expectWindowPlacement(dialog, { top: 16, right: 112, width: 548 });
          await expect(dialog).toHaveCSS('background-color', title === 'Marché' ? 'rgb(255, 255, 255)' : 'rgb(240, 245, 242)');
          await dialog.getByRole('button', { name: 'Fermer' }).click();
        }
      }

      const name = page.locator('.modern-city-hud__name');
      const setCityName = (value: string) => page.evaluate(async (newName) => {
        const { liveCityLifecycle } = await import('../src/persistence/liveCityLifecycle.ts');
        const { openCityId } = await import('../src/persistence/instance.ts');
        return liveCityLifecycle.rename(openCityId(), newName).ok;
      }, value);
      const shortName = '12345678901234567890';
      const longName = shortName + 'abc';
      await expect(name).toHaveAttribute('title', /.+/);
      expect(await setCityName(shortName)).toBe(true);
      await expect(name.locator('[aria-hidden]')).toHaveText(shortName);
      expect(await setCityName(longName)).toBe(true);
      await expect(name.locator('[aria-hidden]')).toHaveText(shortName + '…');
      await expect(name).toHaveAttribute('title', longName);

      await page.reload();
      await expect(page.locator('#splash')).toHaveCount(0, { timeout: 30_000 });
      await expect(root).toHaveAttribute('data-interface-mode', 'control-center');
      await expect(root).toHaveAttribute('data-interface-theme', 'light');
      settings = await displaySettings(page);
      await settings.getByRole('radio', { name: 'Legacy' }).click();
      await expect(root).toHaveAttribute('data-layout', 'A');
      await expect(settings.getByRole('radio', { name: 'Barres', exact: true })).toBeChecked();
      await expect(settings.getByRole('radio', { name: 'Clair' })).toBeChecked();
      await expect(settings).toHaveCSS('background-color', 'rgb(255, 255, 255)');
      expect(errors).toEqual([]);
    });

    test('keeps real market, events, catalog and selection actions available', async ({ page }) => {
      test.setTimeout(60_000);
      await start(page);
      const settings = await displaySettings(page);
      await settings.getByRole('radio', { name: mobile ? 'Centre de contrôle' : 'Belvédère' }).click();
      await settings.getByRole('button', { name: 'Fermer', exact: true }).click();

      const rail = page.getByRole('navigation', { name: 'Navigation' });
      await rail.getByRole('button', { name: 'Construire', exact: true }).click();
      const catalog = page.getByRole('complementary', { name: 'Construire' });
      await expect(catalog.getByRole('searchbox').or(catalog.getByRole('textbox').first())).toBeVisible();
      await catalog.getByRole('button', { name: 'Fermer', exact: true }).click();

      await rail.getByRole('button', { name: 'Marché', exact: true }).click();
      const market = page.getByRole('dialog', { name: 'Marché', exact: true });
      const cityName = await page.locator('.modern-city-hud__name').getAttribute('title');
      const marketHeader = market.locator('.side-panel-header');
      const marketSubtitle = marketHeader.getByText('Stocks de ' + cityName, { exact: true });
      await expect(marketSubtitle).toBeVisible();
      await expect(marketSubtitle).toHaveCSS('color', mobile ? 'rgb(182, 203, 191)' : 'rgb(208, 213, 198)');
      await expect(marketHeader.locator('img')).toHaveAttribute('src', /\/market\.png$/);
      await expect(marketHeader).toHaveCSS('border-bottom-width', '1px');
      const placement = mobile ? { right: 8, bottom: 72, width: 304 } : { top: 16, right: 112, width: 436 };
      await expectWindowPlacement(market, placement);
      const stocks = market.getByRole('tab', { name: 'Stocks', selected: true });
      await expect(stocks).toBeVisible();
      const tools = market.locator('.market-inventory-row').filter({ hasText: 'Outils' });
      await expect(tools.getByText('20 en stock')).toBeVisible();
      await expect(tools.locator('.market-inventory-price')).toBeVisible();
      const sell = tools.getByRole('button', { name: 'Vendre', exact: true });
      await expect(sell).toHaveCSS('font-size', '13px');
      await expect(sell).toHaveCSS('font-weight', '650');
      await sell.click();
      const sale = market.getByRole('form', { name: 'Vendre · Outils' });
      const quantity = sale.getByRole('spinbutton', { name: 'Quantité à vendre' });
      await expect(quantity).toHaveValue('10');
      await quantity.fill('3');
      await expect(sale.getByText('Total estimé', { exact: true })).toBeVisible();
      await sale.getByRole('button', { name: 'Confirmer la vente', exact: true }).click();
      await expect(tools.getByText('17 en stock')).toBeVisible();
      await expect(market.getByRole('status')).toContainText('Vente confirmée · 3 × Outils');
      const wood = market.locator('.market-inventory-row').filter({ hasText: 'Bois' });
      const chooseDonation = () => wood.getByRole('button', { name: 'Donner', exact: true }).click();
      const form = market.getByRole('form', { name: 'Donner · Bois' });
      if (!mobile) {
        await market.getByRole('tab', { name: 'Solidarité' }).click();
        await chooseDonation();
        await expect(wood.getByRole('form', { name: 'Donner · Bois' })).toBeVisible();
        await market.getByRole('button', { name: 'Fermer', exact: true }).click();
        const appearance = await displaySettings(page);
        await appearance.getByRole('radio', { name: 'Centre de contrôle' }).click();
        await appearance.getByRole('button', { name: 'Fermer', exact: true }).click();
        await rail.getByRole('button', { name: 'Marché', exact: true }).click();
      }

      await market.getByRole('tab', { name: 'Solidarité' }).click();
      const solidarity = market.getByRole('article', { name: 'Solidarité' });
      await expect(solidarity.getByRole('progressbar', { name: 'Solidarité' })).toBeVisible();
      await expect(solidarity.getByText('Ville solidaire')).toBeVisible();
      await chooseDonation();
      await expect(form).toBeVisible();
      if (mobile) {
        await expect(wood).toHaveCount(0);
        await expect(solidarity).toHaveCount(0);
        await form.getByRole('button', { name: 'Annuler', exact: true }).click();
        await expect(wood).toBeVisible();
        await expect(solidarity).toBeVisible();
        await chooseDonation();
      } else {
        await expect(wood).toBeVisible();
        await expect.poll(() => form.evaluate(element => {
          const list = element.parentElement?.querySelector('.market-list');
          return list !== null && list !== undefined && list.getBoundingClientRect().right <= element.getBoundingClientRect().left;
        })).toBe(true);
      }

      const donation = form.getByRole('spinbutton', { name: 'Quantité à donner' });
      await expect(donation).toHaveValue('1');
      await expect(form.getByText(/Les matériaux comptent pour 25 %/)).toBeVisible();
      await form.getByRole('button', { name: 'Tous', exact: true }).click();
      await expect(donation).toHaveValue('12');
      await form.getByRole('button', { name: 'Donner 12 × Bois' }).click();
      await expect(wood).toHaveCount(0);
      await expect(market.getByRole('status')).toContainText('Don enregistré · 12 × Bois');
      await market.getByRole('button', { name: 'Fermer', exact: true }).click();

      await page.evaluate(async () => {
        const { challengeStore } = await import('../src/store/challengeStore.ts');
        const { gameStore } = await import('../src/store/gameStore.ts');
        const { dayNumberOf, forceAnnualEventDay } = await import('../src/core/index.ts');
        const now = Date.now();
        const active = {
          id: 'active-delivery', kind: 'daily' as const, difficulty: 'easy' as const, minCitizens: 0,
          goal: [{ item: 'tools', quantity: 6 }], rewardKind: 'urbs' as const, medalCode: null,
          nameKeys: { hook: 0, item: 'tools' }, nameFr: 'Livraison d’outils', nameEn: 'Tool delivery',
          startsAt: now - 60_000, endsAt: now + 86_400_000,
        };
        const available = { ...active, id: 'wood-fair', nameFr: 'Foire du bois', kind: 'event' as const,
          difficulty: null, goal: [{ item: 'wood', quantity: 5 }] };
        gameStore.getState().send({ type: 'ChallengeStart', id: active.id, goal: active.goal, deadline: now + 3_600_000 });
        gameStore.getState().send({ type: 'ChallengeSetAside', item: 'tools', quantity: 2 });
        challengeStore.setState({ enabled: true, status: 'ready', seen: [] });
        challengeStore.getState().setSnapshot({
          serverNow: now, challenges: [active, available], accepted: { challengeId: active.id, acceptedAt: now, deadline: now + 3_600_000 },
          abandoned: [], medals: [],
        });
        forceAnnualEventDay(dayNumberOf({ year: 2026, month: 12, day: 25 }));
      });
      await rail.getByRole('button', { name: 'Événements', exact: true }).click();
      const events = page.getByRole('dialog', { name: 'Événements', exact: true });
      const eventsHeader = events.locator('.side-panel-header');
      await expect(eventsHeader.getByText('Activités de ' + cityName, { exact: true })).toBeVisible();
      await expect(eventsHeader.locator('.modern-header-stamp svg')).toBeVisible();
      await expectWindowPlacement(events, mobile ? placement : { ...placement, width: 548 });
      const active = events.getByRole('article', { name: 'Livraison d’outils' });
      await expect(events.getByRole('article').first()).toHaveAccessibleName('Livraison d’outils');
      await expect(active.getByRole('progressbar', { name: 'Progression du défi' })).toHaveAttribute('value', '2');
      await active.getByRole('button', { name: 'Reprendre' }).click();
      await expect(events.getByText('Impossible d’avancer le temps pendant un défi.')).toBeVisible();
      await events.getByRole('button', { name: 'Retour aux événements' }).click();
      await expect(active.getByRole('button', { name: 'Reprendre' })).toBeFocused();
      const fair = events.getByRole('article', { name: 'Foire du bois' });
      await expect(fair.getByText('Nouveau défi')).toBeVisible();
      await fair.getByRole('button', { name: 'Voir', exact: true }).click();
      await expect(events.getByRole('button', { name: 'Indisponible' })).toBeDisabled();
      await events.getByRole('button', { name: 'Retour aux événements' }).click();
      await expect(fair.getByRole('button', { name: 'Voir', exact: true })).toBeFocused();
      await expect(fair.getByText('Nouveau défi')).toHaveCount(0);
      await expect(events.getByRole('article', { name: 'Puzzle du jour' }).getByRole('button', { name: 'Facile', exact: true })).toBeVisible();
      await expect(events.getByRole('button', { name: 'Voir les constructions' }).first()).toBeVisible();
      await events.getByRole('button', { name: 'Fermer', exact: true }).click();

      await page.evaluate(async () => (await import('../src/store/uiStore.ts')).uiStore.getState().select(50));
      const selection = page.locator('.modern-selection');
      await expect(selection).toContainText('Entrepôt');
      await expect.poll(() => selection.evaluate((panel) => {
        const rect = panel.getBoundingClientRect();
        const hud = document.querySelector('.modern-city-hud')!;
        const rail = document.querySelector('.modern-rail')!;
        return {
          aboveHud: Number(getComputedStyle(panel).zIndex) > Number(getComputedStyle(hud).zIndex),
          aboveRail: Number(getComputedStyle(panel).zIndex) > Number(getComputedStyle(rail).zIndex),
          leftMargin: rect.left,
          rightMargin: window.innerWidth - rect.right,
        };
      })).toMatchObject({
        aboveHud: true,
        aboveRail: true,
        ...(mobile ? { leftMargin: 8, rightMargin: 8 } : {}),
      });
      await selection.getByRole('button', { name: 'Replier le panneau' }).click();
      const summary = page.locator('.modern-selection-mini');
      await expect(summary).toContainText('Entrepôt');
      await expect(summary).toContainText(/Produits : 15\/\d+/);
      await summary.getByRole('button').click();
      await expect(selection).toContainText('Entrepôt');

      await page.evaluate(async () => {
        const { gameStore } = await import('../src/store/gameStore.ts');
        const { uiStore } = await import('../src/store/uiStore.ts');
        const { prefsStore } = await import('../src/i18n/prefsStore.ts');
        const { createBuilding, storageCapacity } = await import('../src/core/index.ts');
        const state = gameStore.getState().state;
        const bakery = {
          ...createBuilding(51, 'bakery', 70, 64, 0),
          queue: [{ item: 'bread' as const, done: true, duration: 1_000, startedAt: null, quantity: 2 }],
        };
        const city = { ...state, nextId: 52, buildings: [...state.buildings, bakery] };
        gameStore.getState().replaceState({ ...city, storage: { ...city.storage, goods: { bread: storageCapacity(city).goods } } });
        prefsStore.getState().setAutoOpenSelection(false);
        uiStore.getState().select(bakery.id);
      });
      await expect(summary).toContainText('Stock plein · Pain × 2');
      await page.evaluate(async () => {
        const { gameStore } = await import('../src/store/gameStore.ts');
        const state = gameStore.getState().state;
        gameStore.getState().replaceState({ ...state, storage: { ...state.storage, goods: {} } });
      });
      await expect(summary).toContainText('Prêt à récupérer · Pain × 2');

      await page.locator('.modern-city-hud').getByRole('button', { name: 'Gestion de la ville' }).click();
      const management = page.getByRole('dialog', { name: 'Gestion de la ville' });
      await management.getByRole('button', { name: 'Agrandir la fenêtre' }).click();
      await expect(page.locator('[data-expanded-window="true"]')).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(management.getByRole('button', { name: 'Agrandir la fenêtre' })).toBeFocused();
    });

    test('opens Street View directly from the Networks header', async ({ page }) => {
      await page.addInitScript(() => {
        localStorage.setItem('urbtopia-prefs', JSON.stringify({ language: 'fr', interfaceMode: 'belvedere' }));
      });
      await start(page);

      const rail = page.getByRole('navigation', { name: 'Navigation' });
      await rail.getByRole('button', { name: 'Reseaux', exact: true }).click();
      const networks = page.getByRole('complementary', { name: 'Reseaux', exact: true });
      const header = networks.locator('.side-panel-header');
      const streetView = header.getByRole('button', { name: 'Vue rue', exact: true });
      const label = streetView.getByText('Vue rue', { exact: true });
      await expect(label).toBeVisible();
      const [textBounds, iconBounds] = await Promise.all([label.boundingBox(), streetView.locator('img').boundingBox()]);
      expect(iconBounds!.y + iconBounds!.height).toBeLessThan(textBounds!.y);
      await expect(networks.locator('.tool-catalog').getByRole('button', { name: 'Vue rue', exact: true })).toHaveCount(0);
      await streetView.click();
      await expect(networks).toBeHidden();
      await expect(page.getByRole('status').filter({ hasText: 'Touchez la carte pour poser le point de vue' })).toBeVisible();
    });

    test('shows live building details, modifications and help in both modern modes', async ({ page }) => {
      test.setTimeout(60_000);
      await start(page);
      const panel = page.locator('.modern-selection');
      const select = (id: number) => page.evaluate(async (buildingId) => {
        const { uiStore } = await import('../src/store/uiStore.ts');
        uiStore.getState().select(buildingId);
      }, id);

      for (const mode of ['belvedere', 'control-center'] as const) {
        await page.evaluate(async (interfaceMode) => {
          const { gameStore } = await import('../src/store/gameStore.ts');
          const { prefsStore } = await import('../src/i18n/prefsStore.ts');
          const { createBuilding, storageCapacity } = await import('../src/core/index.ts');
          const { uiStore } = await import('../src/store/uiStore.ts');
          const state = gameStore.getState().state;
          const bakery = {
            ...createBuilding(51, 'bakery', 70, 64, 0), name: 'Les Pains du Canal',
            queue: [{ item: 'bread' as const, done: true, duration: 1_000, startedAt: null, quantity: 2 }],
          };
          const home = { ...createBuilding(52, 'home', 74, 64, 0), solar: true };
          const site = { ...createBuilding(53, 'marketHall', 80, 64, 0), construction: { phase: 0, delivered: {} } };
          const city = { ...state, nextId: 54, buildings: [...state.buildings.filter(building => building.id === 50), bakery, home, site] };
          gameStore.getState().replaceState({ ...city, storage: { ...state.storage, goods: { bread: storageCapacity(city).goods } } });
          prefsStore.getState().setInterfaceMode(interfaceMode);
          prefsStore.getState().setInterfaceTheme(interfaceMode === 'belvedere' ? 'light' : 'dark');
          uiStore.getState().select(bakery.id);
        }, mode);

        await expect(panel.getByText('Les Pains du Canal', { exact: true })).toBeVisible();
        await expect(panel.getByRole('heading', { name: 'Stock plein' })).toBeVisible();
        await expect(panel.getByText('Pain en stock', { exact: true })).toBeVisible();
        const stockLink = panel.getByRole('button', { name: 'Voir le stock' });
        await stockLink.click();
        const market = page.getByRole('dialog', { name: 'Marché', exact: true });
        await expect(market.getByRole('tab', { name: 'Stocks', selected: true })).toBeVisible();
        await market.getByRole('button', { name: 'Fermer' }).click();

        await panel.getByRole('tab', { name: 'Modifications' }).click();
        await expect(panel.getByRole('tabpanel', { name: 'Modifications' })).toBeVisible();
        await expect(panel.getByText('Remboursement', { exact: true })).toBeVisible();
        await expect(panel.getByRole('button', { name: 'Vendre', exact: true })).toBeVisible();
        await expect(panel.getByRole('heading', { name: 'Stock plein' })).toHaveCount(0);

        await panel.getByRole('tab', { name: 'Aide et analyse' }).click();
        const help = panel.getByRole('tabpanel', { name: 'Aide et analyse' });
        const bakeryCodex = panel.getByRole('button', { name: 'À propos de Boulangerie-pâtisserie', exact: true });
        await expect(help).toBeVisible();
        await expect(bakeryCodex).toBeVisible();

        await panel.getByRole('tab', { name: 'Aperçu' }).click();
        await expect(panel.getByRole('heading', { name: 'Stock plein' })).toBeVisible();
        await expect(bakeryCodex).toHaveCount(0);

        await select(52);
        await expect(panel.getByText('Habitants', { exact: true })).toBeVisible();
        const solar = panel.getByText('Solaire', { exact: true });
        await expect(solar).toHaveCount(1);
        const metrics = (await panel.locator('.drawer-metric__label').allTextContents()).map(label => label.trim());
        expect(metrics[metrics.indexOf('Solaire') - 1]).toBe('Demande');
        await expect(panel.getByRole('heading', { name: 'Stock plein' })).toHaveCount(0);
        await select(53);
        await expect(panel.getByRole('heading', { name: 'Phase 1/3' })).toBeVisible();
        await expect(panel.getByRole('button', { name: 'Abandonner le chantier' })).toBeVisible();
        await expect(panel.getByRole('tab', { name: 'Modifications' })).toHaveCount(0);
        await panel.getByRole('tab', { name: 'Aide et analyse' }).click();
        await expect(help.getByRole('button', { name: /^À propos de / })).toBeVisible();
        await expect(help.getByRole('button', { name: 'Abandonner le chantier' })).toHaveCount(0);
      }
    });

    test('scrolls long building panels and the casino game on short screens', async ({ page }) => {
      test.setTimeout(60_000);
      await page.setViewportSize({ width: mobile ? 320 : 1280, height: mobile ? 600 : 500 });
      await start(page);
      await page.evaluate(async () => {
        const { createBuilding } = await import('../src/core/index.ts');
        const { gameStore } = await import('../src/store/gameStore.ts');
        const state = gameStore.getState().state;
        gameStore.getState().replaceState({
          ...state,
          buildings: [
            ...state.buildings,
            createBuilding(51, 'hotel', 70, 64, 0),
            createBuilding(52, 'workshop', 80, 64, 0),
            createBuilding(53, 'casino', 74, 64, 0),
          ],
          nextId: 54,
        });
      });

      const touch = mobile ? await page.context().newCDPSession(page) : null;
      const panel = page.locator('.modern-selection');
      const body = panel.locator('.building-panel-body');
      const tabList = panel.getByRole('tablist');
      const tabContent = panel.getByRole('tabpanel');
      const close = panel.getByRole('button', { name: 'Fermer', exact: true });

      for (const mode of ['belvedere', 'control-center'] as const) {
        for (const buildingId of [51, 52, 53]) {
          await page.evaluate(async ({ mode, buildingId }) => {
            const { prefsStore } = await import('../src/i18n/prefsStore.ts');
            const { uiStore } = await import('../src/store/uiStore.ts');
            prefsStore.getState().setInterfaceMode(mode);
            uiStore.getState().select(buildingId);
          }, { mode, buildingId });
          await expect.poll(() => tabContent.evaluate(element => element.scrollHeight - element.clientHeight)).toBeGreaterThan(0);
          const headerY = (await close.boundingBox())!.y;
          const tabsY = (await tabList.boundingBox())!.y;
          const contentHeight = (await tabContent.boundingBox())!.height;
          const swipeX = mobile ? (await panel.boundingBox())!.x + 5 : undefined;
          await scrollPanelToBottom(page, tabContent, touch, swipeX);
          await expect.poll(() => tabContent.evaluate(element => element.scrollHeight - element.clientHeight - element.scrollTop)).toBeLessThanOrEqual(1);
          await expect.poll(() => tabContent.evaluate(element => element.scrollTop)).toBeGreaterThan(0);
          expect(await body.evaluate(element => element.scrollTop)).toBe(0);
          await expect.poll(async () => (await close.boundingBox())!.y).toBeCloseTo(headerY, 1);
          await expect.poll(async () => (await tabList.boundingBox())!.y).toBeCloseTo(tabsY, 1);
          await tabList.getByRole('tab', { name: 'Modifications' }).press('Enter');
          await expect(tabContent).toHaveAccessibleName('Modifications');
          await expect.poll(async () => (await tabContent.boundingBox())!.height).toBeCloseTo(contentHeight, 1);
          await tabList.getByRole('tab', { name: 'Aperçu' }).press('Enter');
          await expect.poll(() => tabContent.evaluate(element => element.scrollTop)).toBe(0);
        }
      }

      await page.evaluate(async () => {
        const { gameStore } = await import('../src/store/gameStore.ts');
        const { uiStore } = await import('../src/store/uiStore.ts');
        const state = gameStore.getState().state;
        gameStore.getState().replaceState({ ...state, adaptationUntil: state.lastSeen + 60_000 });
        uiStore.getState().select(53);
      });
      await panel.getByRole('button', { name: 'Machine à sous' }).click();
      await page.setViewportSize({ width: mobile ? 320 : 1280, height: 265 });
      const dialog = page.getByRole('dialog', { name: 'Machine à sous' });
      const game = dialog.locator('.casino-dialog');
      const spin = dialog.getByRole('button', { name: 'Lancer', exact: true });
      await expect(spin).not.toBeInViewport({ ratio: 0.99 });
      await scrollPanelToBottom(page, game, touch);
      await expect(spin).toBeInViewport({ ratio: 0.99 });
      await spin.click({ trial: true });
    });

    test('filters the three map catalogs and activates items only on confirmation', async ({ page }) => {
      test.setTimeout(60_000);
      await start(page);
      const settings = await displaySettings(page);
      await settings.getByRole('radio', { name: mobile ? 'Centre de contrôle' : 'Belvédère' }).click();
      await settings.getByRole('button', { name: 'Fermer', exact: true }).click();

      const rail = page.getByRole('navigation', { name: 'Navigation' });
      const openCatalog = async (name: string, subtitle: string) => {
        const direct = rail.getByRole('button', { name, exact: true });
        if (await direct.count()) await direct.click();
        else {
          await rail.getByRole('button', { name: 'Plus' }).click();
          await page.getByRole('dialog', { name: 'Plus' }).getByRole('button', { name, exact: true }).click();
        }
        const menu = page.getByRole('complementary', { name });
        const header = menu.locator('.side-panel-header');
        await expect(header.getByRole('heading', { name, exact: true })).toBeVisible();
        await expect(header.getByText(subtitle, { exact: true })).toBeVisible();
        await expect(header.locator('.nav-icon')).toBeVisible();
        await expect(header).toHaveCSS('border-bottom-width', '1px');
        await expect(menu.locator('.tool-catalog__toolbar')).toHaveCSS('border-bottom-width', '1px');
        await expect(menu.locator('.tool-catalog__tile').first()).toHaveCSS('border-top-width', '1px');
        return menu;
      };
      const chooseCategory = async (menu: ReturnType<Page['getByRole']>, name: string) => {
        await menu.getByRole('combobox', { name: 'Catégorie' }).click();
        await menu.getByRole('listbox', { name: 'Catégorie' }).getByRole('option', { name, exact: true }).click();
      };
      const mapState = () => page.evaluate(async () => {
        const { uiStore } = await import('../src/store/uiStore.ts');
        const { tool, analyticsLayer } = uiStore.getState();
        return { tool: tool?.kind ?? null, analyticsLayer };
      });

      await page.evaluate(async () => (await import('../src/store/uiStore.ts')).uiStore.getState().select(50));
      const selection = page.locator('.modern-selection');
      await expect(selection).toContainText('Entrepôt');
      const build = await openCatalog('Construire', 'Catalogue des bâtiments');
      await expect(selection).toBeHidden();
      await build.getByRole('button', { name: 'Fermer' }).click();
      await expect(selection).toBeVisible();
      await openCatalog('Construire', 'Catalogue des bâtiments');
      const search = build.getByRole('searchbox', { name: 'Rechercher' });
      const category = build.getByRole('combobox', { name: 'Catégorie' });
      await category.press('ArrowDown');
      await expect(build.getByRole('listbox', { name: 'Catégorie' })).toBeVisible();
      await category.press('Escape');
      await expect(build.getByRole('listbox', { name: 'Catégorie' })).toHaveCount(0);
      await chooseCategory(build, 'Logements');
      await search.fill('zzzzzzzzzz');
      await expect(build.getByRole('status')).toHaveText('0 résultats');
      await search.fill('Logement');
      await build.getByRole('button', { name: 'Logement', exact: true }).click();
      await expect(build.getByRole('status')).toHaveText(/^[1-9]\d* résultats?$/);
      expect(await mapState()).toEqual({ tool: null, analyticsLayer: null });
      const place = build.getByRole('button', { name: 'Placer sur la carte' });
      await expect(place).toHaveCSS('font-weight', '650');
      await place.click();
      await expect(build).toHaveCount(0);
      expect(await mapState()).toEqual({ tool: 'building', analyticsLayer: null });

      const networks = await openCatalog('Reseaux', 'Infrastructures et accès');
      await chooseCategory(networks, 'Routes');
      await networks.getByRole('searchbox').fill('Route');
      await networks.getByRole('button', { name: 'Route', exact: true }).click();
      expect(await mapState()).toEqual({ tool: 'building', analyticsLayer: null });
      await networks.getByRole('button', { name: 'Placer sur la carte' }).click();
      expect(await mapState()).toEqual({ tool: 'road', analyticsLayer: null });

      const land = await openCatalog('Terrain', 'Parcelles et calques de la carte');
      await chooseCategory(land, 'Calques de données');
      await land.getByRole('searchbox').fill('Valeur du terrain');
      await expect(land.getByRole('status')).toHaveText('1 résultat');
      await land.getByRole('button', { name: 'Valeur du terrain', exact: true }).click();
      expect(await mapState()).toEqual({ tool: 'road', analyticsLayer: null });
      await land.getByRole('searchbox').fill('zzzzzzzzzz');
      await expect(land.getByRole('button', { name: 'Afficher sur la carte' })).toHaveCount(0);
      await land.getByRole('searchbox').fill('Valeur du terrain');
      await land.getByRole('button', { name: 'Valeur du terrain', exact: true }).click();
      await land.getByRole('button', { name: 'Afficher sur la carte' }).click();
      expect(await mapState()).toEqual({ tool: null, analyticsLayer: 'data.landValue' });
    });

    test('separates Urbs collection from building search in the modern city HUD', async ({ page }) => {
      test.setTimeout(60_000);
      await start(page);
      const settings = await displaySettings(page);
      await settings.getByRole('radio', { name: mobile ? 'Centre de contrôle' : 'Belvédère' }).click();
      await settings.getByRole('button', { name: 'Fermer', exact: true }).click();

      await page.evaluate(async () => {
        const { gameStore } = await import('../src/store/gameStore.ts');
        const { createBuilding } = await import('../src/core/index.ts');
        const state = gameStore.getState().state;
        const home = { ...createBuilding(51, 'home', 66, 64, 0), taxCitizenMs: 36_000_000 };
        gameStore.getState().replaceState({ ...state, nextId: 52, buildings: [...state.buildings, home] });
      });

      const hud = page.locator('.modern-city-hud');
      const hudRows = hud.locator('.modern-city-hud__row');
      const pending = hud.locator('.dock-stat-pending');
      const search = page.getByRole('region', { name: 'Trouver un bâtiment' });
      const closeSearch = search.getByRole('button', { name: 'Fermer la recherche de bâtiments' });
      await expect(hud).toHaveCSS('top', mobile ? '10px' : '16px');
      await expect(hud).toHaveCSS('left', mobile ? '10px' : '16px');
      await expect(hudRows).toHaveCount(2);
      for (const row of await hudRows.all()) {
        await expect(row).toHaveCSS('padding', mobile ? '6px 8px' : '8px 10px');
      }
      const urbsColumns = hud.locator('.dock-stat__column');
      await expect(urbsColumns).toHaveCount(2);
      const balanceColumn = (await urbsColumns.first().boundingBox())!;
      const pendingColumn = (await urbsColumns.last().boundingBox())!;
      const citizens = hud.getByRole('button', { name: /^Habitants/ });
      const citizensColumn = (await citizens.boundingBox())!;
      expect(balanceColumn.x + balanceColumn.width).toBeLessThan(pendingColumn.x);
      expect(pendingColumn.x + pendingColumn.width).toBeLessThan(citizensColumn.x);
      expect(pendingColumn.y + pendingColumn.height / 2).toBeCloseTo(citizensColumn.y + citizensColumn.height / 2, 0);
      await expect(pending).not.toHaveText('+0');
      if (mobile) {
        await pending.tap();
        await pending.tap();
      } else {
        await pending.dblclick();
      }
      await expect(pending).toHaveText('+0');
      await expect(search).toHaveCount(0);

      await hud.getByLabel(/°C$/).dblclick();
      await expect(search).toBeVisible();
      const hudBounds = (await hud.boundingBox())!;
      const searchBounds = (await search.boundingBox())!;
      expect(searchBounds.x).toBe(hudBounds.x);
      expect(searchBounds.y).toBeGreaterThanOrEqual(hudBounds.y + hudBounds.height);
      await closeSearch.click();
      await citizens.click();
      await expect(search).toBeVisible();
      await closeSearch.click();
      await hud.getByRole('button', { name: 'Gestion de la ville' }).click();
      const management = page.getByRole('dialog', { name: 'Gestion de la ville' });
      await expect(management).toBeVisible();
      await expect(management.locator('.eco-header')).toHaveCSS('background-color', mobile ? 'rgb(23, 43, 38)' : 'rgb(34, 43, 36)');
      await expect(search).toHaveCount(0);
      await management.getByRole('button', { name: 'Agrandir la fenêtre' }).click();
      await expectRoundedExpandedWindow(management, mobile ? 3 : 12);
    });
  });
}

test('replaces the rail with radial navigation and warns before adding a fifth mobile pin', async ({ page }) => {
  test.setTimeout(60_000);
  await page.setViewportSize({ width: 320, height: 800 });
  await start(page);
  let settings = await displaySettings(page);
  await settings.getByRole('radio', { name: 'Belvédère' }).click();
  await settings.getByRole('radio', { name: 'Menu radial' }).click();
  await settings.getByRole('button', { name: 'Fermer', exact: true }).click();
  await expect(page.locator('.modern-rail')).toHaveCount(0);
  const radial = page.getByRole('button', { name: 'Ouvrir le menu' });
  await radial.click();
  const menu = page.getByRole('navigation', { name: 'Menu radial' });
  await expect(menu.getByRole('button', { name: 'Codex' })).toBeVisible();
  await page.keyboard.press('Shift+Tab');
  await expect(page.getByRole('button', { name: 'Fermer le menu' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(menu.getByRole('button', { name: 'Construire' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(radial).toBeFocused();

  settings = await displaySettings(page);
  await settings.getByRole('radio', { name: 'Menu latéral' }).click();
  await settings.getByRole('button', { name: 'Fermer', exact: true }).click();
  const rail = page.getByRole('navigation', { name: 'Navigation' });
  await rail.getByRole('button', { name: 'Plus' }).click();
  const more = page.getByRole('dialog', { name: 'Plus' });
  const customize = more.getByRole('button', { name: 'Personnaliser' });
  await expect(customize.locator('svg.lucide-pencil')).toBeVisible();
  await customize.click();
  await more.getByRole('button', { name: 'Épingler Codex' }).click();
  const limit = page.getByRole('alertdialog', { name: 'Quatre accès directs maximum' });
  await expect(limit).toBeVisible();
  await limit.getByRole('button', { name: 'Compris' }).click();
  await expect(more.getByText('4 sur 4 épinglés')).toBeVisible();
  await more.getByRole('button', { name: 'Désépingler Construire' }).click();
  await more.getByRole('button', { name: 'Épingler Codex' }).click();
  const done = more.getByRole('button', { name: 'Terminer' });
  await expect(done.locator('svg.lucide-check')).toBeVisible();
  await done.click();
  await expect(customize).toBeVisible();
  await more.getByRole('button', { name: 'Fermer', exact: true }).click();
  await expect(rail.getByRole('button', { name: 'Codex' })).toBeVisible();
  await expect(rail.getByRole('button', { name: 'Construire', exact: true })).toHaveCount(0);

  const codexButton = rail.getByRole('button', { name: 'Codex' });
  await codexButton.click();
  const codex = page.getByRole('dialog', { name: 'Codex' });
  await codex.getByRole('button', { name: 'Agrandir la fenêtre' }).click();
  await expectRoundedExpandedWindow(codex.locator('.codex-dialog'), 3);
  await page.keyboard.press('Escape');
  await expect(codex.getByRole('button', { name: 'Agrandir la fenêtre' })).toBeFocused();
  await expect(codex).toBeVisible();
});

for (const viewport of [{ width: 1280, height: 800 }, { width: 375, height: 812 }]) {
  test(`mirrors the modern layout for a left-handed player at ${viewport.width}px`, async ({ page }) => {
    test.setTimeout(60_000);
    const mobile = viewport.width < 656;
    await page.setViewportSize(viewport);
    await start(page);
    const settings = await displaySettings(page);
    await settings.getByRole('radio', { name: 'Belvédère' }).click();
    await settings.getByRole('radio', { name: 'Gaucher' }).click();
    await settings.getByRole('button', { name: 'Fermer', exact: true }).click();

    const gapsOf = (locator: Locator) => locator.evaluate((element) => {
      const rect = element.getBoundingClientRect();
      return { left: rect.left, right: innerWidth - rect.right };
    });
    const rail = page.getByRole('navigation', { name: 'Navigation' });
    expect((await gapsOf(rail)).left).toBe(12);
    expect((await gapsOf(page.locator('.modern-city-hud'))).right).toBe(mobile ? 10 : 16);
    expect((await gapsOf(page.locator('.camera-buttons'))).left).toBe(12);

    await rail.getByRole('button', { name: 'Construire', exact: true }).click();
    const flyout = await gapsOf(page.locator('.modern-flyout'));
    expect(flyout.left).toBe(mobile ? 12 : 108);
    await page.locator('.modern-flyout').getByRole('button', { name: 'Fermer', exact: true }).click();
    await expect(page.locator('.modern-flyout')).toHaveCount(0);

    await rail.getByRole('button', { name: 'Marché', exact: true }).click();
    const market = page.getByRole('dialog', { name: 'Marché', exact: true });
    await expect.poll(() => gapsOf(market).then((gaps) => gaps.left)).toBe(mobile ? 8 : 112);
  });
}
