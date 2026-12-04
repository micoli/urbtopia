import { createStore } from 'zustand/vanilla';
import { interfacePinsOf, type InterfaceDestination } from './interfacePins';
import { DEFAULT_CONTEXT_LEVEL, isContextLevel, type ContextLevel } from '../advisor/contextLevel';
import { isFacilityType, type FacilityType } from '../core/services/facilities';

export type Language = 'en' | 'fr';
export type Layout = 'C' | 'A' | 'B';
export const INTERFACE_MODES = ['legacy', 'belvedere', 'control-center'] as const;
export type InterfaceMode = (typeof INTERFACE_MODES)[number];
export const INTERFACE_THEMES = ['light', 'dark'] as const;
export type InterfaceTheme = (typeof INTERFACE_THEMES)[number];
export const INTERFACE_NAVIGATIONS = ['rail', 'radial'] as const;
export type InterfaceNavigation = (typeof INTERFACE_NAVIGATIONS)[number];
export const INTERFACE_HANDS = ['right', 'left'] as const;
export type InterfaceHand = (typeof INTERFACE_HANDS)[number];
// How the pedestrians of the map are drawn: as stick figures, or as the avatars of the players.
export type PedestrianModel = 'stickman' | 'avatar';

// How many vehicles or pedestrians the map shows for the same city.
export type CrowdDensity = 'low' | 'normal' | 'high';

export interface Prefs {
  language: Language;
  layout: Layout;
  interfaceMode: InterfaceMode;
  interfaceTheme: InterfaceTheme;
  interfaceNavigation: InterfaceNavigation;
  interfaceHand: InterfaceHand;
  interfacePins: InterfaceDestination[];
  traffic: boolean;
  pedestrians: boolean;
  pedestrianModel: PedestrianModel;
  trafficDensity: CrowdDensity;
  pedestrianDensity: CrowdDensity;
  confirmSale: boolean;
  showReach: boolean;
  autoOpenSelection: boolean;
  floatingMenu: boolean;
  floatingMove: boolean;
  floatingRotate: boolean;
  floatingRepair: boolean;
  floatingFill: boolean;
  floatingSell: boolean;
  floatingSellBuilding: boolean;
  floatingCollect: boolean;
  floatingInterior: boolean;
  floatingRadial: boolean;
  floatingShowDisabled: boolean;
  showProductionPreview: boolean;
  showRecipeStock: boolean;
  showAutoProductionBadge: boolean;
  showTaxBadges: boolean;
  managementTabs: boolean;
  taxBadgeThreshold: TaxBadgeThreshold;
  debug: boolean;
  pickMode: PickMode;
  // How many pixels a click or a touch is moved before it picks a tile, to adjust the selection of buildings.
  debugOffsetX: number;
  debugOffsetY: number;
  alwaysDay: boolean;
  fineRotation: boolean;
  sunShadows: boolean;
  shinyModels: boolean;
  objectShadows: boolean;
  signInPrompt: boolean;
  advisor: boolean;
  advisorSuggestionsOpen: boolean;
  advisorContextLevel: ContextLevel;
  serviceCoverageType: FacilityType;
  matchSpeed: MatchSpeed;
  // Keys of the Codex pages the player pinned, see `favoriteKeyOf`.
  codexFavorites: string[];
}

export const TAX_BADGE_THRESHOLDS = [1, 20, 30, 50] as const;
export type TaxBadgeThreshold = (typeof TAX_BADGE_THRESHOLDS)[number];

export const PREFS_KEY = 'urbtopia-prefs';

const LANGUAGES: Language[] = ['en', 'fr'];
const LAYOUTS: Layout[] = ['C', 'A', 'B'];
const PEDESTRIAN_MODELS: PedestrianModel[] = ['stickman', 'avatar'];
export const CROWD_DENSITIES: CrowdDensity[] = ['low', 'normal', 'high'];
// How a click or a touch finds a building: on the 3D model it hits, or on the tile of the ground it lands on, which the X and Y offset can move.
export type PickMode = 'base' | '3d';
export const PICK_MODES: PickMode[] = ['3d', 'base'];
export const DEBUG_OFFSET_LIMIT = 60;
export const MATCH_SPEEDS = [0.25, 0.5, 1, 2, 4, 8] as const;
export type MatchSpeed = (typeof MATCH_SPEEDS)[number];

export function defaultLanguage(browserLanguage: string | undefined): Language {
  return browserLanguage?.toLowerCase().startsWith('fr') ? 'fr' : 'en';
}

export function parsePrefs(raw: string | null, browserLanguage?: string): Prefs {
  const fallback: Prefs = { language: defaultLanguage(browserLanguage), layout: 'C', interfaceMode: 'legacy', interfaceTheme: 'dark', interfaceNavigation: 'rail', interfaceHand: 'right', interfacePins: interfacePinsOf(undefined), traffic: true, pedestrians: true, pedestrianModel: 'stickman', trafficDensity: 'normal', pedestrianDensity: 'normal', confirmSale: true, showReach: true, autoOpenSelection: true, floatingMenu: true, floatingMove: true, floatingRotate: true, floatingRepair: true, floatingFill: true, floatingSell: true, floatingSellBuilding: true, floatingCollect: true, floatingInterior: true, floatingRadial: false, floatingShowDisabled: false, showProductionPreview: true, showRecipeStock: false, showAutoProductionBadge: false, showTaxBadges: true, taxBadgeThreshold: 20, managementTabs: true, debug: false, pickMode: '3d', debugOffsetX: 0, debugOffsetY: 0, alwaysDay: false, fineRotation: false, sunShadows: true, shinyModels: true, objectShadows: false, signInPrompt: true, advisor: false, advisorSuggestionsOpen: true, advisorContextLevel: DEFAULT_CONTEXT_LEVEL, serviceCoverageType: 'school', matchSpeed: 1, codexFavorites: [] };
  if (raw === null) return fallback;
  try {
    const parsed = JSON.parse(raw) as Partial<Prefs>;
    return {
      language: LANGUAGES.includes(parsed.language as Language) ? (parsed.language as Language) : fallback.language,
      layout: LAYOUTS.includes(parsed.layout as Layout) ? (parsed.layout as Layout) : fallback.layout,
      interfaceMode: INTERFACE_MODES.find(mode => mode === parsed.interfaceMode) ?? fallback.interfaceMode,
      interfaceTheme: INTERFACE_THEMES.find(theme => theme === parsed.interfaceTheme) ?? fallback.interfaceTheme,
      interfaceNavigation: INTERFACE_NAVIGATIONS.find(mode => mode === parsed.interfaceNavigation) ?? fallback.interfaceNavigation,
      interfaceHand: INTERFACE_HANDS.find(hand => hand === parsed.interfaceHand) ?? fallback.interfaceHand,
      interfacePins: interfacePinsOf(parsed.interfacePins),
      traffic: typeof parsed.traffic === 'boolean' ? parsed.traffic : fallback.traffic,
      pedestrians: typeof parsed.pedestrians === 'boolean' ? parsed.pedestrians : fallback.pedestrians,
      pedestrianModel: PEDESTRIAN_MODELS.includes(parsed.pedestrianModel as PedestrianModel) ? (parsed.pedestrianModel as PedestrianModel) : fallback.pedestrianModel,
      trafficDensity: CROWD_DENSITIES.includes(parsed.trafficDensity as CrowdDensity) ? (parsed.trafficDensity as CrowdDensity) : fallback.trafficDensity,
      pedestrianDensity: CROWD_DENSITIES.includes(parsed.pedestrianDensity as CrowdDensity) ? (parsed.pedestrianDensity as CrowdDensity) : fallback.pedestrianDensity,
      confirmSale: typeof parsed.confirmSale === 'boolean' ? parsed.confirmSale : fallback.confirmSale,
      showReach: typeof parsed.showReach === 'boolean' ? parsed.showReach : fallback.showReach,
      autoOpenSelection: typeof parsed.autoOpenSelection === 'boolean' ? parsed.autoOpenSelection : fallback.autoOpenSelection,
      floatingMenu: typeof parsed.floatingMenu === 'boolean' ? parsed.floatingMenu : fallback.floatingMenu,
      floatingMove: typeof parsed.floatingMove === 'boolean' ? parsed.floatingMove : fallback.floatingMove,
      floatingRotate: typeof parsed.floatingRotate === 'boolean' ? parsed.floatingRotate : fallback.floatingRotate,
      floatingRepair: typeof parsed.floatingRepair === 'boolean' ? parsed.floatingRepair : fallback.floatingRepair,
      floatingFill: typeof parsed.floatingFill === 'boolean' ? parsed.floatingFill : fallback.floatingFill,
      floatingSell: typeof parsed.floatingSell === 'boolean' ? parsed.floatingSell : fallback.floatingSell,
      floatingSellBuilding: typeof parsed.floatingSellBuilding === 'boolean' ? parsed.floatingSellBuilding : fallback.floatingSellBuilding,
      floatingCollect: typeof parsed.floatingCollect === 'boolean' ? parsed.floatingCollect : fallback.floatingCollect,
      floatingInterior: typeof parsed.floatingInterior === 'boolean' ? parsed.floatingInterior : fallback.floatingInterior,
      floatingRadial: typeof parsed.floatingRadial === 'boolean' ? parsed.floatingRadial : fallback.floatingRadial,
      floatingShowDisabled: typeof parsed.floatingShowDisabled === 'boolean' ? parsed.floatingShowDisabled : fallback.floatingShowDisabled,
      showProductionPreview: typeof parsed.showProductionPreview === 'boolean' ? parsed.showProductionPreview : fallback.showProductionPreview,
      showRecipeStock: typeof parsed.showRecipeStock === 'boolean' ? parsed.showRecipeStock : fallback.showRecipeStock,
      showAutoProductionBadge: typeof parsed.showAutoProductionBadge === 'boolean' ? parsed.showAutoProductionBadge : fallback.showAutoProductionBadge,
      showTaxBadges: typeof parsed.showTaxBadges === 'boolean' ? parsed.showTaxBadges : fallback.showTaxBadges,
      managementTabs: typeof parsed.managementTabs === 'boolean' ? parsed.managementTabs : fallback.managementTabs,
      taxBadgeThreshold: TAX_BADGE_THRESHOLDS.includes(parsed.taxBadgeThreshold as TaxBadgeThreshold) ? (parsed.taxBadgeThreshold as TaxBadgeThreshold) : fallback.taxBadgeThreshold,
      pickMode: PICK_MODES.includes(parsed.pickMode as PickMode) ? (parsed.pickMode as PickMode) : fallback.pickMode,
      debug: typeof parsed.debug === 'boolean' ? parsed.debug : fallback.debug,
      debugOffsetX: offsetOf(parsed.debugOffsetX),
      debugOffsetY: offsetOf(parsed.debugOffsetY),
      alwaysDay: typeof parsed.alwaysDay === 'boolean' ? parsed.alwaysDay : fallback.alwaysDay,
      fineRotation: typeof parsed.fineRotation === 'boolean' ? parsed.fineRotation : fallback.fineRotation,
      sunShadows: typeof parsed.sunShadows === 'boolean' ? parsed.sunShadows : fallback.sunShadows,
      shinyModels: typeof parsed.shinyModels === 'boolean' ? parsed.shinyModels : fallback.shinyModels,
      objectShadows: typeof parsed.objectShadows === 'boolean' ? parsed.objectShadows : fallback.objectShadows,
      signInPrompt: typeof parsed.signInPrompt === 'boolean' ? parsed.signInPrompt : fallback.signInPrompt,
      advisor: typeof parsed.advisor === 'boolean' ? parsed.advisor : fallback.advisor,
      advisorSuggestionsOpen: typeof parsed.advisorSuggestionsOpen === 'boolean' ? parsed.advisorSuggestionsOpen : fallback.advisorSuggestionsOpen,
      advisorContextLevel: isContextLevel(parsed.advisorContextLevel) ? parsed.advisorContextLevel : fallback.advisorContextLevel,
      serviceCoverageType: typeof parsed.serviceCoverageType === 'string' && isFacilityType(parsed.serviceCoverageType) ? parsed.serviceCoverageType : fallback.serviceCoverageType,
      matchSpeed: MATCH_SPEEDS.includes(parsed.matchSpeed as MatchSpeed) ? (parsed.matchSpeed as MatchSpeed) : fallback.matchSpeed,
      codexFavorites: Array.isArray(parsed.codexFavorites) ? parsed.codexFavorites.filter((key): key is string => typeof key === 'string') : fallback.codexFavorites,
    };
  } catch {
    return fallback;
  }
}

function offsetOf(value: unknown): number {
  return typeof value === 'number' && Number.isInteger(value) ? Math.max(-DEBUG_OFFSET_LIMIT, Math.min(DEBUG_OFFSET_LIMIT, value)) : 0;
}

function readStored(): string | null {
  try {
    return localStorage.getItem(PREFS_KEY);
  } catch {
    return null;
  }
}

function writeStored({ language, layout, interfaceMode, interfaceTheme, interfaceNavigation, interfaceHand, interfacePins, traffic, pedestrians, pedestrianModel, trafficDensity, pedestrianDensity, confirmSale, showReach, autoOpenSelection, floatingMenu, floatingMove, floatingRotate, floatingRepair, floatingFill, floatingSell, floatingSellBuilding, floatingCollect, floatingInterior, floatingRadial, floatingShowDisabled, showProductionPreview, showRecipeStock, showAutoProductionBadge, showTaxBadges, taxBadgeThreshold, managementTabs, debug, pickMode, debugOffsetX, debugOffsetY, alwaysDay, fineRotation, sunShadows, shinyModels, objectShadows, signInPrompt, advisor, advisorSuggestionsOpen, advisorContextLevel, serviceCoverageType, matchSpeed, codexFavorites }: Prefs): void {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify({ language, layout, interfaceMode, interfaceTheme, interfaceNavigation, interfaceHand, interfacePins, traffic, pedestrians, pedestrianModel, trafficDensity, pedestrianDensity, confirmSale, showReach, autoOpenSelection, floatingMenu, floatingMove, floatingRotate, floatingRepair, floatingFill, floatingSell, floatingSellBuilding, floatingCollect, floatingInterior, floatingRadial, floatingShowDisabled, showProductionPreview, showRecipeStock, showAutoProductionBadge, showTaxBadges, taxBadgeThreshold, managementTabs, debug, pickMode, debugOffsetX, debugOffsetY, alwaysDay, fineRotation, sunShadows, shinyModels, objectShadows, signInPrompt, advisor, advisorSuggestionsOpen, advisorContextLevel, serviceCoverageType, matchSpeed, codexFavorites }));
  } catch {
    // Preferences are a convenience: the game works without storing them.
  }
}

// Preferences that describe the device (screen layout, graphics quality, crowd, pointer calibration): they stay on it and never ride in the save.
export const DEVICE_PREF_KEYS = ['layout', 'interfaceMode', 'interfaceTheme', 'interfaceNavigation', 'interfaceHand', 'interfacePins', 'traffic', 'pedestrians', 'trafficDensity', 'pedestrianDensity', 'sunShadows', 'shinyModels', 'objectShadows', 'pickMode', 'debug', 'debugOffsetX', 'debugOffsetY'] as const satisfies readonly (keyof Prefs)[];

export function isDevicePref(key: string): boolean {
  return (DEVICE_PREF_KEYS as readonly string[]).includes(key);
}

// Every preference that follows the City, as a plain key and value, the form in which the save keeps them.
export function savedPrefsOf(prefs: Prefs): Record<string, unknown> {
  return Object.fromEntries(Object.entries(prefs).filter(([key, value]) => typeof value !== 'function' && !isDevicePref(key)));
}

export interface PrefsStore extends Prefs {
  applySavedPrefs: (saved: Record<string, unknown>) => void;
  setLanguage: (language: Language) => void;
  setLayout: (layout: Layout) => void;
  setInterfaceMode: (mode: InterfaceMode) => void;
  setInterfaceTheme: (theme: InterfaceTheme) => void;
  setInterfaceNavigation: (navigation: InterfaceNavigation) => void;
  setInterfaceHand: (hand: InterfaceHand) => void;
  setInterfacePins: (pins: InterfaceDestination[]) => void;
  setTraffic: (traffic: boolean) => void;
  setPedestrians: (pedestrians: boolean) => void;
  setPedestrianModel: (model: PedestrianModel) => void;
  setPickMode: (pickMode: PickMode) => void;
  setTrafficDensity: (density: CrowdDensity) => void;
  setPedestrianDensity: (density: CrowdDensity) => void;
  setConfirmSale: (confirmSale: boolean) => void;
  setShowReach: (showReach: boolean) => void;
  setAutoOpenSelection: (autoOpenSelection: boolean) => void;
  setFloatingMenu: (floatingMenu: boolean) => void;
  setFloatingMove: (floatingMove: boolean) => void;
  setFloatingRotate: (floatingRotate: boolean) => void;
  setFloatingRepair: (floatingRepair: boolean) => void;
  setFloatingFill: (floatingFill: boolean) => void;
  setFloatingSell: (floatingSell: boolean) => void;
  setFloatingSellBuilding: (floatingSellBuilding: boolean) => void;
  setFloatingCollect: (floatingCollect: boolean) => void;
  setFloatingInterior: (floatingInterior: boolean) => void;
  setFloatingRadial: (floatingRadial: boolean) => void;
  setFloatingShowDisabled: (floatingShowDisabled: boolean) => void;
  setShowProductionPreview: (showProductionPreview: boolean) => void;
  setShowRecipeStock: (showRecipeStock: boolean) => void;
  setShowAutoProductionBadge: (showAutoProductionBadge: boolean) => void;
  setShowTaxBadges: (showTaxBadges: boolean) => void;
  setManagementTabs: (managementTabs: boolean) => void;
  setTaxBadgeThreshold: (taxBadgeThreshold: TaxBadgeThreshold) => void;
  setDebug: (debug: boolean) => void;
  setDebugOffset: (axis: 'x' | 'y', pixels: number) => void;
  setAlwaysDay: (alwaysDay: boolean) => void;
  setFineRotation: (fineRotation: boolean) => void;
  setSunShadows: (sunShadows: boolean) => void;
  setShinyModels: (shinyModels: boolean) => void;
  setObjectShadows: (objectShadows: boolean) => void;
  setSignInPrompt: (signInPrompt: boolean) => void;
  setAdvisor: (advisor: boolean) => void;
  setAdvisorSuggestionsOpen: (open: boolean) => void;
  setAdvisorContextLevel: (level: ContextLevel) => void;
  setServiceCoverageType: (type: FacilityType) => void;
  setMatchSpeed: (matchSpeed: MatchSpeed) => void;
  toggleCodexFavorite: (key: string) => void;
}

const browserLanguage = typeof navigator === 'undefined' ? undefined : navigator.language;

export const prefsStore = createStore<PrefsStore>((set, get) => ({
  ...parsePrefs(readStored(), browserLanguage),
  applySavedPrefs: (saved) => {
    const valid = parsePrefs(JSON.stringify(saved), browserLanguage);
    const applied = Object.keys(saved).filter((key) => Object.hasOwn(valid, key) && !isDevicePref(key));
    if (applied.length === 0) return;
    set(Object.fromEntries(applied.map((key) => [key, valid[key as keyof Prefs]])));
    writeStored(get());
  },
  setLanguage: (language) => {
    set({ language });
    writeStored(get());
  },
  setLayout: (layout) => {
    set({ layout });
    writeStored(get());
  },
  setInterfaceMode: (interfaceMode) => {
    set({ interfaceMode });
    writeStored(get());
  },
  setInterfaceTheme: (interfaceTheme) => {
    set({ interfaceTheme });
    writeStored(get());
  },
  setInterfaceNavigation: (interfaceNavigation) => {
    set({ interfaceNavigation });
    writeStored(get());
  },
  setInterfaceHand: (interfaceHand) => {
    set({ interfaceHand });
    writeStored(get());
  },
  setInterfacePins: (pins) => {
    set({ interfacePins: interfacePinsOf(pins) });
    writeStored(get());
  },
  setTraffic: (traffic) => {
    set({ traffic });
    writeStored(get());
  },  setPedestrians: (pedestrians) => {
    set({ pedestrians });
    writeStored(get());
  },

  setPickMode: (pickMode) => {
    set({ pickMode });
    writeStored(get());
  },
  setPedestrianModel: (pedestrianModel) => {
    set({ pedestrianModel });
    writeStored(get());
  },
  setTrafficDensity: (trafficDensity) => {
    set({ trafficDensity });
    writeStored(get());
  },
  setPedestrianDensity: (pedestrianDensity) => {
    set({ pedestrianDensity });
    writeStored(get());
  },
  setConfirmSale: (confirmSale) => {
    set({ confirmSale });
    writeStored(get());
  },
  setShowReach: (showReach) => {
    set({ showReach });
    writeStored(get());
  },
  setAutoOpenSelection: (autoOpenSelection) => {
    set({ autoOpenSelection });
    writeStored(get());
  },
  setFloatingMenu: (floatingMenu) => {
    set({ floatingMenu });
    writeStored(get());
  },
  setFloatingMove: (floatingMove) => {
    set({ floatingMove });
    writeStored(get());
  },
  setFloatingRotate: (floatingRotate) => {
    set({ floatingRotate });
    writeStored(get());
  },
  setFloatingRepair: (floatingRepair) => {
    set({ floatingRepair });
    writeStored(get());
  },
  setFloatingFill: (floatingFill) => {
    set({ floatingFill });
    writeStored(get());
  },
  setFloatingSell: (floatingSell) => {
    set({ floatingSell });
    writeStored(get());
  },
  setFloatingSellBuilding: (floatingSellBuilding) => {
    set({ floatingSellBuilding });
    writeStored(get());
  },
  setFloatingCollect: (floatingCollect) => {
    set({ floatingCollect });
    writeStored(get());
  },
  setFloatingInterior: (floatingInterior) => {
    set({ floatingInterior });
    writeStored(get());
  },
  setFloatingRadial: (floatingRadial) => {
    set({ floatingRadial });
    writeStored(get());
  },
  setFloatingShowDisabled: (floatingShowDisabled) => {
    set({ floatingShowDisabled });
    writeStored(get());
  },
  setShowProductionPreview: (showProductionPreview) => {
    set({ showProductionPreview });
    writeStored(get());
  },
  setShowRecipeStock: (showRecipeStock) => {
    set({ showRecipeStock });
    writeStored(get());
  },
  setShowAutoProductionBadge: (showAutoProductionBadge) => {
    set({ showAutoProductionBadge });
    writeStored(get());
  },
  setShowTaxBadges: (showTaxBadges) => {
    set({ showTaxBadges });
    writeStored(get());
  },
  setManagementTabs: (managementTabs) => {
    set({ managementTabs });
    writeStored(get());
  },
  setTaxBadgeThreshold: (taxBadgeThreshold) => {
    set({ taxBadgeThreshold });
    writeStored(get());
  },
  setDebug: (debug) => {
    set({ debug });
    writeStored(get());
  },
  setDebugOffset: (axis, pixels) => {
    set(axis === 'x' ? { debugOffsetX: offsetOf(pixels) } : { debugOffsetY: offsetOf(pixels) });
    writeStored(get());
  },
  setAlwaysDay: (alwaysDay) => {
    set({ alwaysDay });
    writeStored(get());
  },
  setFineRotation: (fineRotation) => {
    set({ fineRotation });
    writeStored(get());
  },
  setSunShadows: (sunShadows) => {
    set({ sunShadows });
    writeStored(get());
  },
  setShinyModels: (shinyModels) => {
    set({ shinyModels });
    writeStored(get());
  },
  setObjectShadows: (objectShadows) => {
    set({ objectShadows });
    writeStored(get());
  },
  setSignInPrompt: (signInPrompt) => {
    set({ signInPrompt });
    writeStored(get());
  },
  setAdvisor: (advisor) => {
    set({ advisor });
    writeStored(get());
  },
  setAdvisorSuggestionsOpen: (advisorSuggestionsOpen) => {
    set({ advisorSuggestionsOpen });
    writeStored(get());
  },
  setAdvisorContextLevel: (advisorContextLevel) => {
    set({ advisorContextLevel });
    writeStored(get());
  },
  setServiceCoverageType: (serviceCoverageType) => {
    set({ serviceCoverageType });
    writeStored(get());
  },
  setMatchSpeed: (matchSpeed) => {
    set({ matchSpeed });
    writeStored(get());
  },
  toggleCodexFavorite: (key) => {
    const favorites = get().codexFavorites;
    set({ codexFavorites: favorites.includes(key) ? favorites.filter(item => item !== key) : [...favorites, key] });
    writeStored(get());
  },
}));
