import { buildingNameRoll, generatedNameSection, isTransitStopType, type Building } from '../core';
import { NAME_COMPLEMENTS, NAME_PATTERNS } from './buildingNameWords';
import { prefsStore } from './prefsStore';
import { t } from './t';

type NamedBuilding = Pick<Building, 'id' | 'type' | 'name'>;

export function stopName(stop: NamedBuilding): string {
  return stop.name ?? `${t(`building.${stop.type}`)} #${stop.id}`;
}

function generatedName(seed: string, building: NamedBuilding): string | null {
  const section = generatedNameSection(building.type);
  if (section === null) return null;
  const language = prefsStore.getState().language === 'fr' ? 1 : 0;
  const complement = NAME_COMPLEMENTS[Math.floor(buildingNameRoll(seed, building.id) * NAME_COMPLEMENTS.length)]!;
  return NAME_PATTERNS[section][language].replace('{name}', complement[language]);
}

// The name the building bears when the player typed none.
export function defaultBuildingName(seed: string, { id, type }: NamedBuilding): string {
  if (isTransitStopType(type)) return stopName({ id, type });
  return generatedName(seed, { id, type }) ?? t(`building.${type}`);
}

export function buildingName(seed: string, building: NamedBuilding): string {
  return building.name ?? defaultBuildingName(seed, building);
}

// For the lists that mix types, where a name alone does not tell a bakery from a dairy.
export function buildingNameWithType(seed: string, building: NamedBuilding): string {
  const name = buildingName(seed, building);
  const saysItsType = building.name === undefined && generatedNameSection(building.type) === null;
  return saysItsType ? name : `${name} (${t(`building.${building.type}`)})`;
}
