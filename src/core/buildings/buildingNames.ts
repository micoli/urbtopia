import { hashSeed, nextRandom } from '../engine/random';
import { isTransitStopType } from '../transit/stopNames';
import type { BuildSection } from './buildSections';
import { definitionOf, kindOf } from './buildingDefinitions';
import type { BuildingId } from './buildingTypes.generated';

export const BUILDING_NAME_MAX_LENGTH = 40;

const DECORATION_KINDS: readonly string[] = ['nature', 'green', 'seaScenery'];

export type NamedSection = Exclude<BuildSection, 'build.transport' | 'build.annualEvents' | 'build.decoration' | 'build.greenSpaces'>;

export function canBeNamed(type: string): boolean {
  const kind = kindOf(type);
  if (kind === undefined || DECORATION_KINDS.includes(kind)) return false;
  return definitionOf(type as BuildingId).section !== 'build.annualEvents';
}

// The section whose prefix opens the generated name, or null for a building that has none: a decoration, or a stop, which keeps its type and number.
export function generatedNameSection(type: string): NamedSection | null {
  if (!canBeNamed(type) || isTransitStopType(type)) return null;
  return definitionOf(type as BuildingId).section as NamedSection;
}

// Derived, never saved: the same building of the same City always draws the same number, in [0, 1).
export function buildingNameRoll(seed: string, buildingId: number): number {
  return nextRandom(hashSeed(`${seed}#${buildingId}`)).value;
}
