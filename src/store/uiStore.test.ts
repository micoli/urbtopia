import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.stubGlobal('window', { location: { search: '' } });
const { uiStore } = await import('./uiStore');
const { sceneHandle } = await import('./sceneHandle');
const { gameStore } = await import('./gameStore');
const { createBuilding } = await import('../core');

const shop = { kind: 'building', buildingType: 'shop' } as const;
const aimedTile = () => uiStore.getState().evaluation!.ghost.tiles.concat(uiStore.getState().evaluation!.ghost.rects.map((r) => ({ x: r.x, y: r.y })))[0]!;

describe('service coverage', () => {
  beforeEach(() => {
    uiStore.getState().cancelTool();
    uiStore.setState({ serviceCoverageOpen: false, statsOpen: false, selectedBuildingId: null });
  });

  it('starts disabled and opens from City management without leaving its modal open', () => {
    expect(uiStore.getInitialState().serviceCoverageOpen).toBe(false);
    uiStore.getState().toggleStats();
    uiStore.getState().openServiceCoverage();
    expect(uiStore.getState()).toMatchObject({ serviceCoverageOpen: true, statsOpen: false });
  });

  it('closes the Land menu when opened from it', () => {
    uiStore.setState({ flyout: 'land' });
    uiStore.getState().openServiceCoverage();
    expect(uiStore.getState()).toMatchObject({ serviceCoverageOpen: true, flyout: null });
  });

  it('stays active during selection, construction, cancellation and reopening management', () => {
    uiStore.getState().openServiceCoverage();
    uiStore.getState().select(1);
    uiStore.getState().chooseTool(shop);
    expect(uiStore.getState().serviceCoverageOpen).toBe(true);
    uiStore.getState().cancelTool();
    uiStore.getState().toggleStats();
    expect(uiStore.getState().serviceCoverageOpen).toBe(true);
  });

  it('closes explicitly without cancelling the construction tool', () => {
    uiStore.getState().openServiceCoverage();
    uiStore.getState().chooseTool(shop);
    uiStore.getState().closeServiceCoverage();
    expect(uiStore.getState()).toMatchObject({ serviceCoverageOpen: false, tool: shop });
    uiStore.getState().cancelTool();
  });
});

describe('touch placement', () => {
  beforeEach(() => {
    uiStore.getState().cancelTool();
    uiStore.setState({ pointerKind: 'touch', centerTile: { x: 64, y: 64 } });
    uiStore.getState().chooseTool(shop);
  });

  it('aims at the screen centre until a tile is pinned', () => {
    const before = aimedTile();
    uiStore.getState().pinTile({ x: 70, y: 60 });
    expect(aimedTile()).not.toEqual(before);
  });

  it('does not grab the ghost when the finger is far from it', () => {
    expect(uiStore.getState().grabGhost({ x: 100, y: 100 })).toBe(false);
  });

  it('grabs the ghost under the finger and moves it with the same offset', () => {
    const start = aimedTile();
    expect(uiStore.getState().grabGhost(start)).toBe(true);
    uiStore.getState().dragGhost({ x: start.x + 5, y: start.y - 3 });
    expect(uiStore.getState().pinnedTile).toEqual({ x: 69, y: 61 });
  });

  it('releases the pinned tile when the tool is cancelled', () => {
    uiStore.getState().pinTile({ x: 70, y: 60 });
    uiStore.getState().cancelTool();
    expect(uiStore.getState().pinnedTile).toBeNull();
  });
});

describe('showTile', () => {
  beforeEach(() => {
    uiStore.setState({ statsOpen: true });
  });

  it('closes City Management and focuses the camera on the tile', () => {
    const focusOnTile = vi.fn();
    const flash = vi.fn();
    sceneHandle.current = { focusOnTile, flash, arrowAnchorOfTile: (tile: { x: number; y: number }) => ({ x: tile.x + 0.5, y: 1.5, z: tile.y + 0.5 }) } as never;
    uiStore.getState().showTile({ x: 57, y: 58 });
    expect(uiStore.getState().statsOpen).toBe(false);
    expect(focusOnTile).toHaveBeenCalledWith({ x: 57, y: 58 });
    expect(flash).toHaveBeenCalledWith(expect.objectContaining({ tiles: [{ x: 57, y: 58 }] }));
    sceneHandle.current = null;
  });

  it('still closes the panel when no scene is mounted', () => {
    sceneHandle.current = null;
    uiStore.getState().showTile({ x: 1, y: 1 });
    expect(uiStore.getState().statsOpen).toBe(false);
  });
});

describe('social window', () => {
  beforeEach(() => uiStore.setState({ socialOpen: false, statsOpen: false, socialTab: 'friends', flyout: null, settingsOpen: false, marketOpen: false }));

  it('opens and closes, one modal at a time with the city management', () => {
    uiStore.getState().toggleStats();
    expect(uiStore.getState().statsOpen).toBe(true);
    uiStore.getState().toggleSocial();
    expect(uiStore.getState()).toMatchObject({ socialOpen: true, statsOpen: false });
    uiStore.getState().toggleStats();
    expect(uiStore.getState()).toMatchObject({ socialOpen: false, statsOpen: true });
    uiStore.getState().toggleStats();
    uiStore.getState().toggleSocial();
    uiStore.getState().toggleSocial();
    expect(uiStore.getState().socialOpen).toBe(false);
  });

  it('opens on the Inbox when something waits, else on Friends', async () => {
    const { cloudStore } = await import('./cloudStore');
    const { socialStore } = await import('./socialStore');
    cloudStore.setState({ account: null });
    socialStore.setState({ status: 'idle' });
    uiStore.getState().toggleSocial();
    expect(uiStore.getState().socialTab).toBe('friends');
    uiStore.getState().toggleSocial();

    cloudStore.setState({ account: { userId: 'u', email: null } });
    uiStore.getState().toggleSocial();
    expect(uiStore.getState().socialTab).toBe('friends');
    uiStore.getState().toggleSocial();

    cloudStore.setState({ account: { userId: 'u', email: 'me@example.com' } });
    socialStore.setState({ status: 'no-handle' });
    uiStore.getState().toggleSocial();
    expect(uiStore.getState().socialTab).toBe('profile');
    uiStore.getState().toggleSocial();

    socialStore.setState({ status: 'ready' });
    uiStore.getState().setSocialTab('friends');
    uiStore.getState().toggleSocial();
    expect(uiStore.getState().socialTab).toBe('friends');
    uiStore.getState().toggleSocial();

    socialStore.setState({ groups: [{ id: 'g', name: 'g', creatorId: 'u', members: [], unread: 1, lastMessageAt: 0, lastMessageFrom: null, lastMessagePreview: null }] });
    uiStore.getState().toggleSocial();
    expect(uiStore.getState().socialTab).toBe('inbox');
    uiStore.getState().toggleSocial();
    socialStore.setState({ groups: null });
    cloudStore.setState({ account: null });
    socialStore.setState({ status: 'idle' });
  });

  it('sends a signed-out player to Settings, and back to Social once signed in', async () => {
    const { cloudStore } = await import('./cloudStore');
    cloudStore.setState({ account: { userId: 'u', email: null } });
    uiStore.getState().toggleSocial();
    uiStore.getState().openSettingsFromSocial(true);
    expect(uiStore.getState()).toMatchObject({ socialOpen: false, settingsOpen: true, signInFromSocial: true });
    cloudStore.setState({ account: { userId: 'u', email: 'me@example.com' } });
    expect(uiStore.getState()).toMatchObject({ socialOpen: true, settingsOpen: false, signInFromSocial: false });
    uiStore.getState().toggleSocial();
    cloudStore.setState({ account: null });
  });

  it('lands on the Saves tab when coming for the account, and on the Game tab otherwise', () => {
    uiStore.getState().openSettingsFromSocial(false);
    expect(uiStore.getState().settingsTab).toBe('saves');
    uiStore.getState().toggleSettings();
    uiStore.getState().openSettingsForSignIn();
    expect(uiStore.getState().settingsTab).toBe('saves');
    uiStore.getState().toggleSettings();
    uiStore.getState().toggleSettings();
    expect(uiStore.getState().settingsTab).toBe('game');
  });

  it('does not reopen Social when Settings was closed before signing in', async () => {
    const { cloudStore } = await import('./cloudStore');
    cloudStore.setState({ account: { userId: 'u', email: null } });
    uiStore.getState().openSettingsFromSocial(true);
    uiStore.getState().toggleSettings();
    cloudStore.setState({ account: { userId: 'u', email: 'me@example.com' } });
    expect(uiStore.getState()).toMatchObject({ socialOpen: false, settingsOpen: false });
    cloudStore.setState({ account: null });
  });

  it('keeps the tab while the window stays open', () => {
    uiStore.getState().toggleSocial();
    uiStore.getState().setSocialTab('friends');
    expect(uiStore.getState().socialTab).toBe('friends');
    uiStore.getState().toggleSocial();
  });

  it('stays open under the codex', () => {
    uiStore.getState().toggleSocial();
    uiStore.getState().openCodex();
    expect(uiStore.getState()).toMatchObject({ socialOpen: true, codexOpen: true });
  });

  it('opens the codex on a rules page, and on the first entry without one', () => {
    uiStore.getState().openCodex(undefined, 'sanctions');
    expect(uiStore.getState().codexPage).toBe('sanctions');
    expect(uiStore.getState().codexShowDetail).toBe(true);
    uiStore.getState().closeCodex();
    uiStore.getState().openCodex();
    expect(uiStore.getState().codexPage).toBeNull();
    expect(uiStore.getState().codexShowDetail).toBe(false);
    uiStore.getState().closeCodex();
  });
});

describe('Codex as a modal above everything', () => {
  afterEach(() => uiStore.setState({ codexOpen: false, marketOpen: false, settingsOpen: false, statsOpen: false, flyout: null, selectedBuildingId: null }));

  it('leaves the open windows, the menu and the selected building where they are', () => {
    uiStore.setState({ marketOpen: true, statsOpen: true, flyout: 'build', selectedBuildingId: 7 });
    uiStore.getState().openCodex(undefined, 'market');
    expect(uiStore.getState()).toMatchObject({ codexOpen: true, codexPage: 'market', marketOpen: true, statsOpen: true, flyout: 'build', selectedBuildingId: 7 });
  });

  it('closes alone, with everything still as it was', () => {
    uiStore.setState({ settingsOpen: true, selectedBuildingId: 7 });
    uiStore.getState().openCodex('home');
    uiStore.getState().closeCodex();
    expect(uiStore.getState()).toMatchObject({ codexOpen: false, settingsOpen: true, selectedBuildingId: 7 });
  });

  it('opens on the entry or the page it was asked for', () => {
    uiStore.getState().openCodex();
    expect(uiStore.getState()).toMatchObject({ codexEntryId: 'home', codexShowDetail: false, codexPage: null });
    uiStore.getState().openCodex('shop');
    expect(uiStore.getState()).toMatchObject({ codexEntryId: 'shop', codexShowDetail: true });
    uiStore.getState().openCodex(undefined, 'waste');
    expect(uiStore.getState()).toMatchObject({ codexShowDetail: true, codexPage: 'waste' });
  });
});

describe('showBuilding', () => {
  beforeEach(() => {
    uiStore.setState({ statsOpen: true });
  });

  it('closes City Management, focuses the building and makes it flash', () => {
    const building = createBuilding(7, 'factory', 4, 5, 0);
    gameStore.getState().replaceState({ ...gameStore.getState().state, buildings: [building] });
    const focusOnTile = vi.fn();
    const flash = vi.fn();
    sceneHandle.current = { focusOnTile, flash, drawnExtentOf: () => null, arrowAnchorOf: () => ({ x: 4.5, y: 2, z: 5.5 }) } as never;
    uiStore.getState().showBuilding(building.id);
    expect(uiStore.getState().statsOpen).toBe(false);
    expect(focusOnTile).toHaveBeenCalledWith(building);
    expect(flash).toHaveBeenCalledOnce();
    expect(uiStore.getState().locator).toEqual({ x: 4.5, y: 2, z: 5.5 });
    sceneHandle.current = null;
  });

  it('does nothing for an unknown building', () => {
    const flash = vi.fn();
    sceneHandle.current = { focusOnTile: vi.fn(), flash } as never;
    uiStore.getState().showBuilding(-1);
    expect(uiStore.getState().statsOpen).toBe(true);
    expect(flash).not.toHaveBeenCalled();
    sceneHandle.current = null;
  });
});

describe('analytics view', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => {} });
    uiStore.getState().exitAnalytics();
    uiStore.getState().cancelTool();
    uiStore.setState({ flyout: null, statsOpen: false, settingsOpen: false });
  });

  it('enters a layer, closing panels and the construction tool', () => {
    uiStore.getState().chooseTool(shop);
    uiStore.getState().enterAnalytics('data.pollution');
    expect(uiStore.getState()).toMatchObject({ analyticsLayer: 'data.pollution', lastAnalyticsLayer: 'data.pollution', tool: null, flyout: null });
  });

  it('leaves when another menu entry opens', () => {
    uiStore.getState().enterAnalytics('movement.cars');
    uiStore.getState().openFlyout('land');
    expect(uiStore.getState().analyticsLayer).toBeNull();
  });

  it('leaves when a tool is chosen, and from exitAnalytics', () => {
    uiStore.getState().enterAnalytics('movement.all');
    uiStore.getState().chooseTool(shop);
    expect(uiStore.getState().analyticsLayer).toBeNull();
    uiStore.getState().cancelTool();
    uiStore.getState().enterAnalytics('data.odor');
    uiStore.getState().exitAnalytics();
    expect(uiStore.getState().analyticsLayer).toBeNull();
  });
});

describe('analytics probe', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => {} });
    uiStore.getState().exitAnalytics();
    uiStore.getState().cancelTool();
  });

  it('reads the tapped tile instead of selecting a building', () => {
    uiStore.getState().enterAnalytics('data.odor');
    uiStore.getState().tapTile({ x: 5, y: 6 }, 1);
    expect(uiStore.getState()).toMatchObject({ analyticsProbe: { x: 5, y: 6 }, selectedBuildingId: null });
  });

  it('picks the tapped building in the flows of a building, without reading the tile', () => {
    uiStore.getState().enterAnalytics('movement.flows');
    uiStore.getState().tapTile({ x: 5, y: 6 }, 7);
    expect(uiStore.getState()).toMatchObject({ analyticsBuildingId: 7, analyticsProbe: null, selectedBuildingId: null });
    uiStore.getState().setPointerKind('mouse');
    uiStore.getState().hoverTile({ x: 2, y: 3 });
    expect(uiStore.getState().analyticsProbe).toBeNull();
    uiStore.getState().exitAnalytics();
    expect(uiStore.getState().analyticsBuildingId).toBeNull();
  });

  it('opens the flows of a given building', () => {
    uiStore.getState().select(7);
    uiStore.getState().showBuildingFlows(7);
    expect(uiStore.getState()).toMatchObject({ analyticsLayer: 'movement.flows', analyticsBuildingId: 7, selectedBuildingId: null });
  });

  it('keeps the building of the flows selected when the view is left', () => {
    const building = gameStore.getState().state.buildings[0]!;
    uiStore.getState().showBuildingFlows(building.id);
    uiStore.getState().exitAnalytics();
    expect(uiStore.getState()).toMatchObject({ analyticsLayer: null, selectedBuildingId: building.id });
  });

  it('selects nothing on leaving the flows when no building was picked', () => {
    uiStore.getState().enterAnalytics('movement.flows');
    uiStore.getState().exitAnalytics();
    expect(uiStore.getState().selectedBuildingId).toBeNull();
  });

  it('follows the mouse, but not a touch', () => {
    uiStore.getState().enterAnalytics('data.odor');
    uiStore.getState().setPointerKind('touch');
    uiStore.getState().hoverTile({ x: 1, y: 1 });
    expect(uiStore.getState().analyticsProbe).toBeNull();
    uiStore.getState().setPointerKind('mouse');
    uiStore.getState().hoverTile({ x: 2, y: 3 });
    expect(uiStore.getState().analyticsProbe).toEqual({ x: 2, y: 3 });
  });

  it('forgets the probe when the view is left', () => {
    uiStore.getState().enterAnalytics('data.odor');
    uiStore.getState().tapTile({ x: 5, y: 6 });
    uiStore.getState().exitAnalytics();
    expect(uiStore.getState().analyticsProbe).toBeNull();
  });
});

describe('move mode', () => {
  beforeEach(() => {
    uiStore.getState().cancelTool();
    uiStore.setState({ moveMode: false, selectedBuildingId: null });
  });

  it('starts moving the tapped building without selecting it, and stays on after the move', () => {
    const state = gameStore.getState().state;
    const building = createBuilding(7, 'shop', 10, 10, 0);
    gameStore.getState().replaceState({ ...state, buildings: [building] });
    uiStore.getState().toggleMoveMode();
    uiStore.getState().tapTile({ x: 10, y: 10 });
    expect(uiStore.getState()).toMatchObject({ tool: { kind: 'move', buildingId: building.id }, selectedBuildingId: null, moveMode: true });
    uiStore.getState().cancelTool();
    expect(uiStore.getState().moveMode).toBe(true);
  });

  it('selects on tap when off, and cancels a move in progress when turned off', () => {
    uiStore.getState().tapTile({ x: 10, y: 10 });
    expect(uiStore.getState().tool).toBeNull();
    uiStore.getState().toggleMoveMode();
    uiStore.getState().tapTile({ x: 10, y: 10 });
    uiStore.getState().toggleMoveMode();
    expect(uiStore.getState()).toMatchObject({ tool: null, moveMode: false });
  });
});

describe('editing a transit line', () => {
  beforeEach(() => {
    uiStore.getState().cancelTool();
    uiStore.setState({ statsOpen: false, lineToEdit: null, socialOpen: false, flyout: null });
  });

  it('opens City management with the line to edit, closing the other panels', () => {
    uiStore.setState({ flyout: 'build' });
    uiStore.getState().editTransitLine(12);
    expect(uiStore.getState()).toMatchObject({ statsOpen: true, lineToEdit: 12, flyout: null });
  });

  it('points City management at the transit group, whatever it was left on', () => {
    uiStore.setState({ managementView: { tab: 'cities', group: 'tourism', scroll: 300 } });
    uiStore.getState().editTransitLine(12);
    expect(uiStore.getState().managementView).toEqual({ tab: 'dashboard', group: 'transit', scroll: 0 });
  });

  it('forgets the line once the editor took it', () => {
    uiStore.getState().editTransitLine(12);
    uiStore.getState().clearLineToEdit();
    expect(uiStore.getState()).toMatchObject({ statsOpen: true, lineToEdit: null });
  });
});

describe('City management view', () => {
  it('keeps where it was left across closing and opening from the menu', () => {
    uiStore.setState({ statsOpen: false, managementView: { tab: 'dashboard', group: 'overview', scroll: 0 } });
    uiStore.getState().toggleStats();
    uiStore.getState().setManagementView({ group: 'environment' });
    uiStore.getState().setManagementView({ scroll: 240 });
    uiStore.getState().toggleStats();
    uiStore.getState().toggleStats();
    expect(uiStore.getState().managementView).toEqual({ tab: 'dashboard', group: 'environment', scroll: 240 });
  });
});

describe('Link to a City management section', () => {
  it('opens City management on the group of the section, and asks it to scroll there', () => {
    uiStore.setState({ statsOpen: false, flyout: 'build', managementView: { tab: 'cities', group: 'tourism', scroll: 300 }, managementSection: null });
    uiStore.getState().showManagementSection('eco-waste');
    expect(uiStore.getState()).toMatchObject({ statsOpen: true, flyout: null, managementSection: 'eco-waste', managementView: { tab: 'dashboard', group: 'environment', scroll: 0 } });
    uiStore.getState().clearManagementSection();
    expect(uiStore.getState().managementSection).toBeNull();
  });
});

describe('building search and the flyout menus', () => {
  beforeEach(() => uiStore.setState({ flyout: null, buildingSearchOpen: false }));

  it('closes the open flyout when the search opens', () => {
    uiStore.getState().openFlyout('build');
    uiStore.getState().toggleBuildingSearch();
    expect(uiStore.getState()).toMatchObject({ buildingSearchOpen: true, flyout: null });
  });

  it('closes the search when a flyout opens, since both sit in the same place', () => {
    uiStore.getState().toggleBuildingSearch();
    uiStore.getState().openFlyout('land');
    expect(uiStore.getState()).toMatchObject({ buildingSearchOpen: false, flyout: 'land' });
  });

  it('does not reopen anything when a flyout or the search is closed', () => {
    uiStore.getState().openFlyout('land');
    uiStore.getState().openFlyout('land');
    expect(uiStore.getState()).toMatchObject({ buildingSearchOpen: false, flyout: null });
    uiStore.getState().toggleBuildingSearch();
    uiStore.getState().toggleBuildingSearch();
    expect(uiStore.getState()).toMatchObject({ buildingSearchOpen: false, flyout: null });
  });
});

describe('settings window', () => {
  const everythingOpen = { statsOpen: true, politicsOpen: true, socialOpen: true, marketOpen: true, serviceCoverageOpen: true, buildingSearchOpen: true, flyout: 'build' as const, selectedBuildingId: 1, settingsOpen: false };
  const allClosed = { statsOpen: false, politicsOpen: false, socialOpen: false, marketOpen: false, serviceCoverageOpen: false, buildingSearchOpen: false, flyout: null, selectedBuildingId: null };

  beforeEach(() => uiStore.setState({ ...allClosed, settingsOpen: false, signInFromSocial: false }));

  it('closes every other window when it opens', () => {
    uiStore.setState(everythingOpen);
    uiStore.getState().toggleSettings();
    expect(uiStore.getState()).toMatchObject({ ...allClosed, settingsOpen: true });
  });

  it('closes every other window when it opens from the Social window or for the sign-in prompt', () => {
    uiStore.setState(everythingOpen);
    uiStore.getState().openSettingsFromSocial(false);
    expect(uiStore.getState()).toMatchObject({ ...allClosed, settingsOpen: true });
    uiStore.setState(everythingOpen);
    uiStore.getState().openSettingsForSignIn();
    expect(uiStore.getState()).toMatchObject({ ...allClosed, settingsOpen: true, signInFromSocial: true });
  });

  it('closes alone and leaves the others closed', () => {
    uiStore.getState().toggleSettings();
    uiStore.getState().toggleSettings();
    expect(uiStore.getState()).toMatchObject({ ...allClosed, settingsOpen: false });
  });

  it('is closed by the other windows', () => {
    vi.spyOn(gameStore, 'getState').mockReturnValue({ ...gameStore.getState(), state: { ...gameStore.getState().state, marketUnlocked: true } });
    uiStore.setState({ settingsOpen: true });
    uiStore.getState().toggleMarket();
    expect(uiStore.getState()).toMatchObject({ marketOpen: true, settingsOpen: false });
    uiStore.setState({ settingsOpen: true });
    uiStore.getState().toggleStats();
    expect(uiStore.getState()).toMatchObject({ statsOpen: true, settingsOpen: false });
    vi.restoreAllMocks();
  });
});

describe('openMarket', () => {
  afterEach(() => vi.restoreAllMocks());

  it('keeps the market open when it is already on the requested tab', () => {
    vi.spyOn(gameStore, 'getState').mockReturnValue({ ...gameStore.getState(), state: { ...gameStore.getState().state, marketUnlocked: true } });
    uiStore.setState({ marketOpen: true, marketTab: 'market' });
    uiStore.getState().openMarket('market');
    expect(uiStore.getState()).toMatchObject({ marketOpen: true, marketTab: 'market' });
  });
});

describe('one window at a time', () => {
  const none = { statsOpen: false, politicsOpen: false, socialOpen: false, marketOpen: false, settingsOpen: false, flyout: null };

  afterEach(() => vi.restoreAllMocks());

  beforeEach(() => {
    uiStore.setState({ ...none, buildingSearchOpen: false });
    vi.spyOn(gameStore, 'getState').mockReturnValue({ ...gameStore.getState(), state: { ...gameStore.getState().state, marketUnlocked: true } });
  });

  it('opens a flyout menu by closing every window', () => {
    uiStore.setState({ statsOpen: true, socialOpen: true, settingsOpen: true, marketOpen: true, politicsOpen: true });
    uiStore.getState().openFlyout('build');
    expect(uiStore.getState()).toMatchObject({ ...none, flyout: 'build' });
  });

  it.each([
    ['toggleStats', 'statsOpen'],
    ['toggleSocial', 'socialOpen'],
    ['toggleMarket', 'marketOpen'],
    ['openPolitics', 'politicsOpen'],
    ['toggleSettings', 'settingsOpen'],
  ] as const)('%s opens its window and closes the others, the flyout included', (action, flag) => {
    uiStore.setState({ statsOpen: true, socialOpen: true, settingsOpen: true, marketOpen: true, politicsOpen: true, flyout: 'land', [flag]: false });
    uiStore.getState()[action]();
    const windows = ['statsOpen', 'politicsOpen', 'socialOpen', 'marketOpen', 'settingsOpen'] as const;
    for (const key of windows) expect(uiStore.getState()[key]).toBe(key === flag);
    expect(uiStore.getState().flyout).toBeNull();
  });

  it('closes a window by toggling it again, and leaves the others closed', () => {
    uiStore.getState().toggleSocial();
    uiStore.getState().toggleSocial();
    expect(uiStore.getState()).toMatchObject(none);
  });
});

describe('Levels', () => {
  const homes = (count: number) => Array.from({ length: count }, (_, index) => createBuilding(index + 1, 'home', index * 4, 0, 0));
  const city = (citizens: number) => ({ ...gameStore.getState().state, buildings: homes(citizens) });

  beforeEach(() => {
    uiStore.setState({ level: 0, tool: null, flyout: null });
  });

  it('stays on the Surface while the underground is locked', () => {
    gameStore.getState().replaceState({ ...gameStore.getState().state, buildings: [] });
    uiStore.getState().setLevel(-1);
    expect(uiStore.getState().level).toBe(0);
  });

  it('takes the player to the Level of a tool, and drops the tool when the Level changes', () => {
    gameStore.getState().replaceState(city(400));
    uiStore.getState().chooseTool(shop);
    uiStore.getState().setLevel(-1);
    expect(uiStore.getState()).toMatchObject({ level: -1, tool: null });
    uiStore.getState().chooseTool(shop);
    expect(uiStore.getState()).toMatchObject({ level: 0, tool: shop });
    const walkway = { kind: 'walkway', start: null, horizontalFirst: true } as const;
    uiStore.getState().chooseTool(walkway);
    expect(uiStore.getState()).toMatchObject({ level: -1, tool: walkway });
  });

  it('steps down and up the stack and stops at both ends', () => {
    gameStore.getState().replaceState(city(400));
    uiStore.getState().stepLevel(-1);
    expect(uiStore.getState().level).toBe(0);
    uiStore.getState().stepLevel(1);
    uiStore.getState().stepLevel(1);
    uiStore.getState().stepLevel(1);
    expect(uiStore.getState().level).toBe(-2);
    uiStore.getState().stepLevel(-1);
    expect(uiStore.getState().level).toBe(-1);
  });

  it('selects no Surface building while on an underground Level', () => {
    const state = city(400);
    gameStore.getState().replaceState(state);
    uiStore.getState().setLevel(-1);
    uiStore.getState().tapTile({ x: 0, y: 0 }, 1);
    expect(uiStore.getState().selectedBuildingId).toBeNull();
  });
});

describe('Pedestrian access selection', () => {
  const access = { x: 20, y: 21 };

  beforeEach(() => {
    uiStore.setState({ level: 0, tool: null, flyout: null, selectedBuildingId: null, selectedAccess: null, moveMode: false });
    gameStore.getState().replaceState({ ...gameStore.getState().state, buildings: [], pedestrianAccesses: [{ ...access, rotation: 1 }] });
  });

  it('picks a stair by tapping it and drops it when something else is picked', () => {
    uiStore.getState().tapTile(access);
    expect(uiStore.getState().selectedAccess).toEqual(access);
    uiStore.getState().select(7);
    expect(uiStore.getState()).toMatchObject({ selectedAccess: null, selectedBuildingId: 7 });
  });

  it('taps empty ground to drop the pick', () => {
    uiStore.getState().tapTile(access);
    uiStore.getState().tapTile({ x: 1, y: 1 });
    expect(uiStore.getState().selectedAccess).toBeNull();
  });

  it('moves the picked stair with the move tool, which closes the pick', () => {
    uiStore.getState().tapTile(access);
    uiStore.getState().moveSelectedAccess();
    expect(uiStore.getState().tool).toEqual({ kind: 'movePedestrianAccess', from: access });
    expect(uiStore.getState().selectedAccess).toBeNull();
  });
});
