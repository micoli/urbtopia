import { createStore } from 'zustand/vanilla';
import { SURFACE, levelOfLayer, pedestrianAccessesOf, bridgeAt, footprintTiles, isInfrastructureBridge, levelAbove, levelBelow, levelUnlocked, nextFront, type AnalyticsLayerId, type Coord, type CropId, type Level, type Rotation, type ServiceCategory } from '../core';
import { readAnalyticsCategory, readAnalyticsLayer, writeAnalyticsCategory, writeAnalyticsLayer } from '../ui/analytics/analyticsLayerPref';
import { prefsStore } from '../i18n/prefsStore';
import { aimTile, type PointerKind } from '../tools/aim';
import { confirmTool, evaluateTool, extendBrush, isPathTool, selectionGhost, toolLevel, type Evaluation, type GhostSpec, type Tool } from '../tools/tools';
import { defaultSocialTab } from '../social/defaultSocialTab';
import { pendingSocialCount } from '../social/pendingCount';
import { cloudStore } from './cloudStore';
import { sendAchievementSignal } from './achievementSignal';
import { gameStore } from './gameStore';
import { sceneHandle } from './sceneHandle';
import { socialStore } from './socialStore';
import { groupOfSection } from '../ui/stats/management/managementSections';
import { toastStore } from './toastStore';
import type { CodexId } from '../codex/catalog';
import type { CodexPage } from '../codex/pages';

export interface LocatorPosition { x: number; y: number; z: number }

const LOCATOR_DURATION_MS = 2000;

export type Flyout = 'build' | 'roads' | 'land' | null;
export type MarketTab = 'market' | 'events';
export type SocialTab = 'inbox' | 'friends' | 'groups' | 'exchanges' | 'hall' | 'profile';
export type SettingsTab = 'game' | 'display' | 'saves' | 'app' | 'reports';

export interface UiStore {
  level: Level;
  setLevel: (level: Level) => void;
  stepLevel: (direction: 1 | -1) => void;
  tool: Tool | null;
  rotation: Rotation | null;
  centerTile: Coord;
  pointerKind: PointerKind;
  hovered: Coord | null;
  pinnedTile: Coord | null;
  selectedBuildingId: number | null;
  // A Pedestrian access picked on the Surface, to turn, move or demolish.
  selectedAccess: Coord | null;
  moveSelectedAccess: () => void;
  flyout: Flyout;
  statsOpen: boolean;
  toggleStats: () => void;
  // Where City management was left, so a menu opens it back there.
  managementView: ManagementView;
  setManagementView: (view: Partial<ManagementView>) => void;
  // The section City management scrolls to once open, set by a link to it.
  managementSection: string | null;
  showManagementSection: (id: string) => void;
  clearManagementSection: () => void;
  lineToEdit: number | null;
  editTransitLine: (lineId: number) => void;
  clearLineToEdit: () => void;
  politicsOpen: boolean;
  openPolitics: () => void;
  closePolitics: () => void;
  serviceCoverageOpen: boolean;
  openServiceCoverage: () => void;
  closeServiceCoverage: () => void;
  locator: LocatorPosition | null;
  buildingSearchOpen: boolean;
  openBuildingSearch: () => void;
  toggleBuildingSearch: () => void;
  closeBuildingSearch: () => void;
  socialOpen: boolean;
  socialTab: SocialTab;
  signInFromSocial: boolean;
  openSettingsFromSocial: (forSignIn: boolean) => void;
  openSettingsForSignIn: () => void;
  toggleSocial: () => void;
  setSocialTab: (tab: SocialTab) => void;
  settingsTab: SettingsTab;
  setSettingsTab: (tab: SettingsTab) => void;
  tradeWith: string | null;
  startTrade: (userId: string) => void;
  clearTradeWith: () => void;
  showTile: (tile: Coord) => void;
  showBuilding: (id: number) => void;
  marketOpen: boolean;
  marketTab: MarketTab;
  setMarketTab: (tab: MarketTab) => void;
  settingsOpen: boolean;
  analyticsLayer: AnalyticsLayerId | null;
  lastAnalyticsLayer: AnalyticsLayerId | null;
  analyticsCategory: ServiceCategory;
  analyticsProbe: Coord | null;
  analyticsBuildingId: number | null;
  enterAnalytics: (layer: AnalyticsLayerId, category?: ServiceCategory) => void;
  exitAnalytics: () => void;
  showBuildingFlows: (id: number) => void;
  streetView: boolean;
  streetViewPicking: boolean;
  pickStreetView: () => void;
  cancelPickStreetView: () => void;
  dropStreetView: (tile: Coord) => void;
  exitStreetView: () => void;
  codexOpen: boolean;
  codexEntryId: CodexId;
  codexShowDetail: boolean;
  codexPage: CodexPage | null;
  // The page of the Fixture that the Codex opens on.
  codexFixture: string | null;
  openCodex: (entry?: CodexId, page?: CodexPage, fixture?: string) => void;
  closeCodex: () => void;
  pendingSaleId: number | null;
  evaluation: Evaluation | null;
  openFlyout: (flyout: Flyout) => void;
  openMarket: (destination?: MarketTab) => void;
  toggleMarket: (destination?: MarketTab) => void;
  toggleSettings: () => void;
  chooseTool: (tool: Tool) => void;
  cancelTool: () => void;
  rotate: () => void;
  confirm: (keepTool?: boolean) => void;
  setCenterTile: (tile: Coord) => void;
  setPointerKind: (kind: PointerKind) => void;
  selectedCrop: CropId | null;
  selectCrop: (crop: CropId) => void;
  brushStart: (tile: Coord) => void;
  brushMove: (tile: Coord) => void;
  brushEnd: () => void;
  brushCancel: () => void;
  hoverTile: (tile: Coord) => void;
  pinTile: (tile: Coord) => void;
  grabGhost: (tile: Coord) => boolean;
  dragGhost: (tile: Coord) => void;
  clickTile: (tile: Coord, keepTool?: boolean) => void;
  tapTile: (tile: Coord, buildingId?: number | null) => void;
  select: (id: number | null) => void;
  sellSelected: () => void;
  confirmSale: () => void;
  cancelSale: () => void;
  moveSelected: () => void;
  moveMode: boolean;
  toggleMoveMode: () => void;
}

const INITIAL_CENTER: Coord = { x: 64, y: 64 };

const GRAB_MARGIN = 1;

function ghostContains(ghost: GhostSpec, tile: Coord): boolean {
  const x = tile.x + 0.5, y = tile.y + 0.5;
  const near = (left: number, top: number, width: number, depth: number) =>
    x >= left - GRAB_MARGIN && x <= left + width + GRAB_MARGIN && y >= top - GRAB_MARGIN && y <= top + depth + GRAB_MARGIN;
  return ghost.tiles.some((t) => near(t.x, t.y, 1, 1)) || ghost.rects.some((r) => r.tone !== 'hint' && near(r.x, r.y, r.width, r.depth));
}

function evaluate(tool: Tool | null, tile: Coord, rotation: Rotation | null): Evaluation | null {
  if (!tool) return null;
  return evaluateTool(tool, { state: gameStore.getState().state, tile, rotation });
}

// One window at a time: opening a window, or a flyout menu, closes the others.
export type ManagementGroup = 'overview' | 'production' | 'city' | 'environment' | 'transport' | 'transit' | 'tourism';
export type ManagementTab = 'dashboard' | 'achievements' | 'cities' | 'shipments';
export interface ManagementView {
  tab: ManagementTab;
  group: ManagementGroup;
  scroll: number;
}

const INITIAL_MANAGEMENT_VIEW: ManagementView = { tab: 'dashboard', group: 'overview', scroll: 0 };

const NO_WINDOW_OPEN = { statsOpen: false, politicsOpen: false, socialOpen: false, marketOpen: false, settingsOpen: false } as const;
// The settings window is modal, so opening it also closes the panels around the map.
const WINDOWS_CLOSED = { ...NO_WINDOW_OPEN, serviceCoverageOpen: false, buildingSearchOpen: false, flyout: null, selectedBuildingId: null, selectedAccess: null } as const;

export const uiStore = createStore<UiStore>((set, get) => {
  const reevaluate = (patch: Partial<Pick<UiStore, 'tool' | 'rotation' | 'centerTile' | 'pointerKind' | 'hovered' | 'pinnedTile'>> = {}) => {
    const merged = { ...get(), ...patch };
    set({ ...patch, evaluation: evaluate(merged.tool, aimTile(merged.pointerKind, merged.hovered, merged.centerTile, merged.pinnedTile), merged.rotation) });
  };
  const clearIssue = () => {
    const { evaluation } = get();
    if (evaluation?.issue) set({ evaluation: { ...evaluation, issue: null } });
  };
  const leaveParcelMode = () => {
    if (get().tool?.kind === 'parcel') get().cancelTool();
  };
  let locatorTimer: ReturnType<typeof setTimeout> | undefined;
  const showLocator = (locator: LocatorPosition) => {
    clearTimeout(locatorTimer);
    set({ locator });
    locatorTimer = setTimeout(() => set({ locator: null }), LOCATOR_DURATION_MS);
  };
  let grabOffset: Coord = { x: 0, y: 0 };
  const startMove = (tool: Extract<Tool, { kind: 'move' | 'moveBridge' | 'movePedestrianAccess' }>, tile: Coord) => {
    if (tool.kind === 'move' && gameStore.getState().state.buildings.some(building => building.id === tool.buildingId && building.construction)) {
      return toastStore.getState().show('error.siteUnderConstruction');
    }
    grabOffset = { x: 0, y: 0 };
    set({ selectedBuildingId: null, selectedAccess: null });
    sceneHandle.current?.focusOnTile(tile);
    reevaluate({ tool, rotation: null, centerTile: tile, hovered: null, pinnedTile: null });
  };
  let stopWaitingForSignIn = () => {};

  return {
    level: SURFACE,
    setLevel: (level) => {
      if (level === get().level) return;
      if (!levelUnlocked(gameStore.getState().state, level)) return;
      get().cancelTool();
      set({ level, flyout: null, selectedBuildingId: null, moveMode: false });
    },
    stepLevel: (direction) => {
      const next = direction === 1 ? levelBelow(get().level) : levelAbove(get().level);
      if (next !== null) get().setLevel(next);
    },
    tool: null,
    rotation: null,
    centerTile: INITIAL_CENTER,
    pointerKind: 'touch',
    hovered: null,
    pinnedTile: null,
    selectedBuildingId: null,
    selectedAccess: null,
    moveSelectedAccess: () => {
      const access = get().selectedAccess;
      if (access) startMove({ kind: 'movePedestrianAccess', from: access }, access);
    },
    flyout: null,
    statsOpen: false,
    managementView: INITIAL_MANAGEMENT_VIEW,
    setManagementView: (view) => set({ managementView: { ...get().managementView, ...view } }),
    managementSection: null,
    showManagementSection: (id) => {
      get().cancelTool();
      set({ ...NO_WINDOW_OPEN, statsOpen: true, flyout: null, selectedBuildingId: null, managementSection: id, managementView: { tab: 'dashboard', group: groupOfSection(id) ?? get().managementView.group, scroll: 0 } });
    },
    clearManagementSection: () => set({ managementSection: null }),
    lineToEdit: null,
    editTransitLine: (lineId) => {
      get().cancelTool();
      set({ ...NO_WINDOW_OPEN, statsOpen: true, lineToEdit: lineId, flyout: null, managementView: { tab: 'dashboard', group: 'transit', scroll: 0 } });
    },
    clearLineToEdit: () => set({ lineToEdit: null }),
    politicsOpen: false,
    openPolitics: () => {
      get().cancelTool();
      set({ ...NO_WINDOW_OPEN, politicsOpen: true, flyout: null });
    },
    closePolitics: () => set({ politicsOpen: false }),
    serviceCoverageOpen: false,
    openServiceCoverage: () => set({ serviceCoverageOpen: true, statsOpen: false, flyout: null }),
    closeServiceCoverage: () => set({ serviceCoverageOpen: false }),
    locator: null,
    buildingSearchOpen: false,
    openBuildingSearch: () => set({ buildingSearchOpen: true, flyout: null }),
    toggleBuildingSearch: () => {
      if (get().buildingSearchOpen) return get().closeBuildingSearch();
      get().openBuildingSearch();
    },
    closeBuildingSearch: () => set({ buildingSearchOpen: false }),
    toggleStats: () => {
      const opening = !get().statsOpen;
      if (opening) get().cancelTool();
      set(opening ? { ...NO_WINDOW_OPEN, statsOpen: true, flyout: null } : { statsOpen: false, flyout: null });
    },
    socialOpen: false,
    socialTab: 'friends',
    toggleSocial: () => {
      const opening = !get().socialOpen;
      if (opening) get().cancelTool();
      const landing = opening ? { socialTab: defaultSocialTab({ hasEmail: Boolean(cloudStore.getState().account?.email), status: socialStore.getState().status, pending: pendingSocialCount(socialStore.getState().profile, socialStore.getState().groups) }) } : {};
      set(opening ? { ...landing, ...NO_WINDOW_OPEN, socialOpen: true, flyout: null } : { socialOpen: false, flyout: null });
    },
    setSocialTab: (socialTab) => set({ socialTab }),
    signInFromSocial: false,
    openSettingsFromSocial: (forSignIn) => {
      leaveParcelMode();
      stopWaitingForSignIn();
      get().cancelTool();
      set({ ...WINDOWS_CLOSED, settingsOpen: true, settingsTab: 'saves', signInFromSocial: forSignIn });
      if (!forSignIn) return;
      stopWaitingForSignIn = cloudStore.subscribe((store) => {
        if (!store.account?.email) return;
        stopWaitingForSignIn();
        if (!get().signInFromSocial || !get().settingsOpen) return;
        set({ signInFromSocial: false });
        get().toggleSocial();
      });
    },
    openSettingsForSignIn: () => {
      leaveParcelMode();
      stopWaitingForSignIn();
      get().cancelTool();
      set({ ...WINDOWS_CLOSED, settingsOpen: true, settingsTab: 'saves', signInFromSocial: true });
    },
    settingsTab: 'game',
    setSettingsTab: (settingsTab) => set({ settingsTab }),
    tradeWith: null,
    startTrade: (userId) => set({ tradeWith: userId, socialTab: 'exchanges' }),
    clearTradeWith: () => set({ tradeWith: null }),
    marketOpen: false,
    marketTab: 'market',
    setMarketTab: (marketTab) => set({ marketTab }),
    settingsOpen: false,
    analyticsLayer: null,
    lastAnalyticsLayer: readAnalyticsLayer(),
    analyticsCategory: readAnalyticsCategory(),
    analyticsProbe: null,
    analyticsBuildingId: null,
    enterAnalytics: (layer, category = get().analyticsCategory) => {
      get().cancelTool();
      sendAchievementSignal('analyticsOpened');
      if (layer === 'data.landValue') sendAchievementSignal('landValueOpened');
      get().setLevel(levelOfLayer(layer));
      writeAnalyticsLayer(layer);
      writeAnalyticsCategory(category);
      set({ analyticsLayer: layer, lastAnalyticsLayer: layer, analyticsCategory: category, analyticsProbe: null, analyticsBuildingId: null, flyout: null, selectedBuildingId: null, statsOpen: false, socialOpen: false, marketOpen: false, settingsOpen: false });
    },
    showBuildingFlows: (id) => {
      get().enterAnalytics('movement.flows');
      set({ analyticsBuildingId: id });
    },
    exitAnalytics: () => {
      const { analyticsLayer, analyticsBuildingId } = get();
      const kept = analyticsLayer === 'movement.flows' && gameStore.getState().state.buildings.some((building) => building.id === analyticsBuildingId) ? analyticsBuildingId : null;
      get().setLevel(SURFACE);
      set({ analyticsLayer: null, analyticsProbe: null, analyticsBuildingId: null, selectedBuildingId: kept });
    },
    streetView: false,
    streetViewPicking: false,
    pickStreetView: () => {
      if (get().streetViewPicking) return get().cancelPickStreetView();
      get().cancelTool();
      get().setLevel(SURFACE);
      set({ streetViewPicking: true, flyout: null, statsOpen: false, socialOpen: false, marketOpen: false, settingsOpen: false, selectedBuildingId: null });
    },
    cancelPickStreetView: () => set({ streetViewPicking: false }),
    dropStreetView: (tile) => {
      if (!sceneHandle.current?.enterStreetView(tile)) return toastStore.getState().show('streetView.noSidewalk');
      set({ streetView: true, streetViewPicking: false });
    },
    exitStreetView: () => {
      sceneHandle.current?.exitStreetView();
      set({ streetView: false });
    },
    codexOpen: false,
    codexEntryId: 'home',
    codexShowDetail: false,
    codexPage: null,
    codexFixture: null,
    // The Codex is a modal above everything: it leaves the open windows, the menus and the selection where they are.
    openCodex: (entry, page, fixture) => {
      sendAchievementSignal('codexOpened');
      get().cancelTool();
      set({ codexOpen: true, codexEntryId: entry ?? 'home', codexShowDetail: entry !== undefined || page !== undefined, codexPage: page ?? null, codexFixture: fixture ?? null });
    },
    closeCodex: () => set({ codexOpen: false }),
    pendingSaleId: null,
    evaluation: null,
    openFlyout: (flyout) => {
      leaveParcelMode();
      const next = get().flyout === flyout ? null : flyout;
      set(next === null ? { flyout: null } : { ...NO_WINDOW_OPEN, flyout: next, buildingSearchOpen: false });
    },
    toggleSettings: () => {
      leaveParcelMode();
      const opening = !get().settingsOpen;
      if (opening) get().cancelTool();
      set(opening ? { ...WINDOWS_CLOSED, settingsOpen: true, settingsTab: 'game', signInFromSocial: false } : { settingsOpen: false, signInFromSocial: false });
    },
    openMarket: (destination) => {
      if (!gameStore.getState().state.marketUnlocked) return toastStore.getState().show('error.marketLocked');
      leaveParcelMode();
      set({ ...NO_WINDOW_OPEN, marketOpen: true, marketTab: destination ?? get().marketTab, flyout: null });
    },
    toggleMarket: (destination) => {
      const { marketOpen, marketTab } = get();
      const closing = marketOpen && (destination === undefined || destination === marketTab);
      if (!closing) return get().openMarket(destination);
      set({ marketOpen: false, flyout: null });
    },
    chooseTool: (tool) => {
      // A tool of another Level takes the player to that Level first.
      if (toolLevel(tool) !== get().level) get().setLevel(toolLevel(tool));
      if (toolLevel(tool) !== get().level) return;
      set({ flyout: null, selectedBuildingId: null, selectedAccess: null });
      reevaluate({ tool, rotation: null, pinnedTile: null });
    },
    cancelTool: () => reevaluate({ tool: null, rotation: null, pinnedTile: null }),
    rotate: () => {
      const { tool, evaluation } = get();
      if (isPathTool(tool)) return reevaluate({ tool: { ...tool, horizontalFirst: !tool.horizontalFirst } });
      if (evaluation?.rotation == null) return;
      if (!evaluation.fronts) return reevaluate({ rotation: ((evaluation.rotation + 1) % 4) as Rotation });
      reevaluate({ rotation: nextFront(evaluation.fronts, evaluation.rotation) });
    },
    confirm: (keepTool = false) => {
      const { tool, evaluation, pointerKind, hovered, centerTile, pinnedTile } = get();
      if (!tool || !evaluation) return;
      const outcome = confirmTool(tool, aimTile(pointerKind, hovered, centerTile, pinnedTile), evaluation, keepTool);
      if (!outcome.command && !evaluation.valid && evaluation.issue) return toastStore.getState().show(evaluation.issue);
      if (outcome.command) gameStore.getState().send(outcome.command);
      reevaluate({ tool: outcome.nextTool, rotation: outcome.nextTool?.kind === 'building' ? get().rotation : null, ...(outcome.nextTool ? {} : { pinnedTile: null }) });
      if (outcome.command && tool.kind === 'brush') clearIssue();
    },
    setCenterTile: (tile) => reevaluate({ centerTile: tile }),
    setPointerKind: (kind) => {
      if (kind !== get().pointerKind) reevaluate({ pointerKind: kind });
    },
    selectedCrop: null,
    selectCrop: (crop) => {
      const { tool } = get();
      set({ selectedCrop: crop });
      if (tool?.kind === 'brush' && tool.action === 'plant') reevaluate({ tool: { ...tool, crop } });
    },
    brushStart: (tile) => {
      const { tool } = get();
      if (tool?.kind !== 'brush') return;
      reevaluate({ tool: extendBrush({ ...tool, tiles: [] }, tile), hovered: tile });
    },
    brushMove: (tile) => {
      const { tool } = get();
      if (tool?.kind !== 'brush') return;
      reevaluate({ tool: extendBrush(tool, tile), hovered: tile });
    },
    brushEnd: () => {
      if (get().tool?.kind !== 'brush') return;
      get().confirm();
    },
    brushCancel: () => {
      const { tool } = get();
      if (tool?.kind === 'brush') reevaluate({ tool: { ...tool, tiles: [] } });
    },
    hoverTile: (tile) => {
      const { hovered, analyticsLayer, pointerKind } = get();
      if (analyticsLayer && analyticsLayer !== 'movement.flows' && pointerKind === 'mouse') set({ analyticsProbe: tile });
      if (hovered?.x === tile.x && hovered.y === tile.y) return;
      reevaluate({ hovered: tile });
    },
    pinTile: (tile) => reevaluate({ pinnedTile: tile }),
    grabGhost: (tile) => {
      const { tool, evaluation, pointerKind, hovered, centerTile, pinnedTile } = get();
      if (!tool || tool.kind === 'brush' || !evaluation || pointerKind === 'mouse' || !ghostContains(evaluation.ghost, tile)) return false;
      const aim = aimTile(pointerKind, hovered, centerTile, pinnedTile);
      grabOffset = { x: aim.x - tile.x, y: aim.y - tile.y };
      return true;
    },
    dragGhost: (tile) => {
      const next = { x: tile.x + grabOffset.x, y: tile.y + grabOffset.y };
      const { pinnedTile } = get();
      if (pinnedTile?.x === next.x && pinnedTile.y === next.y) return;
      reevaluate({ pinnedTile: next });
    },
    clickTile: (tile, keepTool = false) => {
      reevaluate({ hovered: tile });
      get().confirm(keepTool);
    },
    tapTile: (tile, buildingId = null) => {
      const state = gameStore.getState().state;
      const building = state.buildings.find((candidate) => footprintTiles(candidate).some((t) => t.x === tile.x && t.y === tile.y));
      if (get().analyticsLayer === 'movement.flows') return set({ analyticsBuildingId: buildingId ?? building?.id ?? null });
      if (get().analyticsLayer) return set({ analyticsProbe: tile });
      if (get().tool) return;
      if (state.replan) return;
      if (get().level !== SURFACE) return;
      if (get().moveMode) {
        const movedId = buildingId ?? building?.id ?? null;
        if (movedId !== null) return startMove({ kind: 'move', buildingId: movedId }, tile);
        const bridge = bridgeAt(state, tile);
        if (bridge && isInfrastructureBridge(bridge)) return startMove({ kind: 'moveBridge', bridge }, tile);
        if (pedestrianAccessesOf(state).some((access) => access.x === tile.x && access.y === tile.y)) return startMove({ kind: 'movePedestrianAccess', from: tile }, tile);
        return;
      }
      const access = building || buildingId !== null ? undefined : pedestrianAccessesOf(state).find((candidate) => candidate.x === tile.x && candidate.y === tile.y);
      if (access) return set({ selectedAccess: { x: access.x, y: access.y }, selectedBuildingId: null, flyout: null });
      set({ selectedBuildingId: buildingId ?? building?.id ?? null, selectedAccess: null, flyout: null });
    },
    select: (id) => {
      if (id !== null && gameStore.getState().state.replan) return;
      set({ selectedBuildingId: id, selectedAccess: null });
    },
    sellSelected: () => {
      const id = get().selectedBuildingId;
      if (id === null) return;
      if (prefsStore.getState().confirmSale) return set({ pendingSaleId: id });
      gameStore.getState().send({ type: 'SellBuilding', id });
      set({ selectedBuildingId: null });
    },
    confirmSale: () => {
      const id = get().pendingSaleId;
      set({ pendingSaleId: null });
      if (id === null) return;
      gameStore.getState().send({ type: 'SellBuilding', id });
      set({ selectedBuildingId: null });
    },
    cancelSale: () => set({ pendingSaleId: null }),
    showTile: (tile) => {
      set({ statsOpen: false });
      const scene = sceneHandle.current;
      if (!scene) return;
      scene.focusOnTile(tile);
      scene.flash({ tiles: [tile], rects: [], valid: true, front: null });
      showLocator(scene.arrowAnchorOfTile(tile));
    },
    showBuilding: (id) => {
      const state = gameStore.getState().state;
      const building = state.buildings.find((candidate) => candidate.id === id);
      if (!building) return;
      set({ statsOpen: false });
      const scene = sceneHandle.current;
      if (!scene) return;
      scene.focusOnTile(building);
      scene.flash(selectionGhost(state, id, false, scene.drawnExtentOf(building)));
      showLocator(scene.arrowAnchorOf(building));
    },
    moveSelected: () => {
      const id = get().selectedBuildingId;
      const building = gameStore.getState().state.buildings.find((candidate) => candidate.id === id);
      if (!building) return;
      startMove({ kind: 'move', buildingId: building.id }, { x: building.x, y: building.y });
    },
    moveMode: false,
    toggleMoveMode: () => {
      const { moveMode, tool } = get();
      if (moveMode && (tool?.kind === 'move' || tool?.kind === 'moveBridge' || tool?.kind === 'movePedestrianAccess')) get().cancelTool();
      set({ moveMode: !moveMode, selectedBuildingId: null, flyout: null });
    },
  };
});

gameStore.subscribe((store, previous) => {
  const { tool, centerTile, pointerKind, hovered, pinnedTile, rotation } = uiStore.getState();
  if (!tool || store.state === previous.state) return;
  uiStore.setState({ evaluation: evaluate(tool, aimTile(pointerKind, hovered, centerTile, pinnedTile), rotation) });
});

const leavesAnalytics = (store: UiStore, previous: UiStore) =>
  store.analyticsLayer !== null && previous.analyticsLayer === store.analyticsLayer &&
  ((store.flyout && !previous.flyout) || (store.tool && !previous.tool) || (store.statsOpen && !previous.statsOpen) || (store.socialOpen && !previous.socialOpen) ||
    (store.marketOpen && !previous.marketOpen) || (store.settingsOpen && !previous.settingsOpen) || (store.codexOpen && !previous.codexOpen) ||
    (store.politicsOpen && !previous.politicsOpen) || (store.streetViewPicking && !previous.streetViewPicking));

uiStore.subscribe((store, previous) => {
  if (leavesAnalytics(store, previous)) store.exitAnalytics();
});
