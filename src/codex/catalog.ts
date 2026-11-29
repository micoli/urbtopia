import { constructionPhasesOf } from '../core/buildings/construction';
import { BUILDING_ENTRIES, isRetired } from '../core/buildings/buildingDefinitions';
import { BUILDING_SPECS, CROPS, CROP_IDS, ECOLOGY, ECOLOGY_UNLOCKS, isCrop, isHomeType, maxTierOf, type BuildingType, type CropId } from '../core';
import { MESSAGES, type MessageKey } from '../i18n/messages';
import { FR } from '../i18n/fr';
import { BUILDING_SECTIONS, type BuildSection } from './buildingSections';
import { ROAD_CONSTRUCTIONS, type RoadConstructionId } from './construction';
import { WATER_CONSTRUCTIONS, type WaterConstructionId } from './waterConstructions';
import type { ColorVariant } from '../core';

export const HOME_COLOR_VARIANTS: readonly ColorVariant[] = ['default', 'a', 'b', 'c'];

export type SolarHomeCodexId = `solar-${BuildingType}`;
export type CodexId = BuildingType | 'solarHome' | SolarHomeCodexId | RoadConstructionId | WaterConstructionId | CropId;
export type CodexSection = BuildSection | 'codex.roads' | 'codex.water' | 'codex.crops' | 'codex.trade';

const DESCRIPTIONS = {
  ...Object.fromEntries(BUILDING_ENTRIES.map(({ id, family }) => [id, family ? `codex.description.nature.${family}` : `codex.description.${id}`])) as Record<BuildingType, MessageKey>,
  solarHome: 'codex.description.solarHome',
  ...Object.fromEntries(BUILDING_ENTRIES.map(({ id }) => [`solar-${id}`, 'codex.description.solarHome'])) as Record<SolarHomeCodexId, MessageKey>,
  road: 'codex.description.road',
  crossing: 'codex.description.crossing',
  pedestrianWay: 'codex.description.pedestrianWay',
  pedestrianAccess: 'codex.description.pedestrianAccess',
  roundabout: 'codex.description.roundabout',
  brt: 'codex.description.brt',
  rail: 'codex.description.rail',
  water: 'codex.description.water',
  bridge: 'codex.description.bridge',
  ...Object.fromEntries(CROP_IDS.map(id => [id, 'codex.description.crop'])) as Record<CropId, 'codex.description.crop'>,
} as const satisfies Record<CodexId, MessageKey>;

export interface CodexEntry {
  id: CodexId;
  section: CodexSection;
  name: MessageKey;
  description: MessageKey;
  unlockCitizens: number;
  levels: readonly number[];
}

export interface CodexManifest {
  fingerprint: string;
  images: Record<string, string>;
}

export const solarCodexIdOf = (type: BuildingType): SolarHomeCodexId => `solar-${type}`;

const levelsOf = (type: BuildingType) => Array.from({ length: maxTierOf(type) }, (_, i) => i + 1);

export const CROP_CODEX_LEVELS: readonly number[] = [1, 2, 3, 4, 5];

const DECORATION_SECTION = 'build.decoration';
const GREEN_SPACES_SECTION = 'build.greenSpaces';

export const CODEX_SECTIONS: readonly CodexSection[] = [
  ...BUILDING_SECTIONS.map(section => section.title).filter(title => title !== DECORATION_SECTION && title !== GREEN_SPACES_SECTION),
  'codex.crops',
  'codex.roads',
  'codex.water',
  'codex.trade',
  DECORATION_SECTION,
  GREEN_SPACES_SECTION,
];

export const CODEX_ENTRIES: readonly CodexEntry[] = [
  ...BUILDING_SECTIONS.flatMap(section => {
    const entries: CodexEntry[] = section.types.map(type => ({
      id: type, section: section.title, name: `building.${type}`, description: DESCRIPTIONS[type],
      unlockCitizens: ECOLOGY_UNLOCKS[type] ?? 0, levels: levelsOf(type),
    }));
    if (section.title === 'build.housing') entries.push({
      id: 'solarHome', section: section.title, name: 'eco.solarHome', description: DESCRIPTIONS.solarHome,
      unlockCitizens: ECOLOGY.solarUnlockCitizens, levels: levelsOf('home'),
    }, ...section.types.filter(type => isHomeType(type) && type !== 'home').map((type): CodexEntry => ({
      id: solarCodexIdOf(type), section: section.title, name: `building.solar-${type}` as MessageKey, description: DESCRIPTIONS.solarHome,
      unlockCitizens: ECOLOGY.solarUnlockCitizens, levels: levelsOf(type),
    })));
    return entries;
  }),
  ...CROP_IDS.map((id): CodexEntry => ({
    id, section: 'codex.crops', name: `item.${id}`, description: DESCRIPTIONS[id],
    unlockCitizens: CROPS[id].unlockCitizens, levels: CROP_CODEX_LEVELS,
  })),
  ...ROAD_CONSTRUCTIONS.map(item => ({
    id: item.id, section: 'codex.roads' as const, name: item.name, description: DESCRIPTIONS[item.id],
    unlockCitizens: item.unlockCitizens, levels: [1],
  })),
  ...WATER_CONSTRUCTIONS.map(item => ({
    id: item.id, section: 'codex.water' as const, name: item.name, description: DESCRIPTIONS[item.id],
    unlockCitizens: item.unlockCitizens, levels: [1],
  })),
];

// The Home a solar codex page shows, or null for any other page.
export function solarBaseOf(id: string): BuildingType | null {
  if (id === 'solarHome') return 'home';
  return id.startsWith('solar-') ? id.slice('solar-'.length) as BuildingType : null;
}

export const isHomeCodexId = (id: string): boolean => solarBaseOf(id) !== null || isHomeType(id);

export const codexConstructionPhasesOf = (id: CodexId) =>
  Object.hasOwn(BUILDING_SPECS, id) ? constructionPhasesOf(id as BuildingType) : undefined;

export const codexConstructionImageKey = (id: CodexId, phase: number): string => `${id}:construction:${phase}`;

export function codexImageKey(id: CodexId, level: number, colorVariant?: ColorVariant): string {
  const key = `${id}:${level}`;
  if (!isHomeCodexId(id)) return key;
  return `${key}:${colorVariant ?? 'default'}`;
}

export function validateCodex(entries: readonly CodexEntry[] = CODEX_ENTRIES): void {
  const constructible = Object.keys(BUILDING_SPECS).filter(type => !isRetired(type as BuildingType));
  const expected = [...constructible, 'solarHome', ...constructible.filter(type => isHomeType(type) && type !== 'home').map(type => solarCodexIdOf(type as BuildingType)), ...ROAD_CONSTRUCTIONS.map(item => item.id), ...WATER_CONSTRUCTIONS.map(item => item.id), ...CROP_IDS];
  const counts = new Map<string, number>();
  for (const entry of entries) counts.set(entry.id, (counts.get(entry.id) ?? 0) + 1);
  if (entries.length !== expected.length || expected.some(id => counts.get(id) !== 1)) {
    throw new Error('Every constructible must have exactly one codex entry');
  }
  for (const entry of entries) {
    if (!CODEX_SECTIONS.includes(entry.section)) throw new Error(`Missing codex section: ${entry.id}`);
    for (const key of [entry.name, entry.section, entry.description]) {
      if (!MESSAGES[key]?.trim() || !FR[key]?.trim()) throw new Error(`Missing codex translation: ${key}`);
    }
    const buildingType = solarBaseOf(entry.id) ?? entry.id;
    const levels = buildingType in BUILDING_SPECS ? levelsOf(buildingType as BuildingType) : isCrop(entry.id) ? CROP_CODEX_LEVELS : [1];
    if (JSON.stringify(entry.levels) !== JSON.stringify(levels)) throw new Error(`Missing codex levels: ${entry.id}`);
    if (!Number.isInteger(entry.unlockCitizens) || entry.unlockCitizens < 0) throw new Error(`Invalid codex unlock: ${entry.id}`);
  }
}

export function validateCodexManifest(manifest: CodexManifest): void {
  validateCodex();
  validateCodexImages(manifest);
}

// Every level of every entry has its image, one per color for the Homes.
export function validateCodexImages(manifest: CodexManifest): void {
  if (!manifest.fingerprint || !manifest.images) throw new Error('Invalid codex manifest');
  for (const entry of CODEX_ENTRIES) {
    for (const [phase] of (codexConstructionPhasesOf(entry.id) ?? []).entries()) {
      const image = manifest.images[codexConstructionImageKey(entry.id, phase)];
      if (!image || !/^[a-zA-Z0-9-]+\.png$/.test(image)) throw new Error(`Missing codex image: ${entry.id}, construction phase ${phase + 1}`);
    }
    for (const level of entry.levels) {
      const variants = isHomeCodexId(entry.id) ? HOME_COLOR_VARIANTS : [undefined];
      for (const colorVariant of variants) {
        const image = manifest.images[codexImageKey(entry.id, level, colorVariant)];
        if (!image || !/^[a-zA-Z0-9-]+\.png$/.test(image)) throw new Error(`Missing codex image: ${entry.id}, level ${level}, color ${colorVariant ?? 'default'}`);
      }
    }
  }
}
