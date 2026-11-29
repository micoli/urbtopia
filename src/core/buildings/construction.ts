import { isGood, isMaterial, type ItemId } from '../economy/items';
import type { BuildingType, Storage } from '../engine/state';
import { definitionOf } from './buildingDefinitions';

export const constructionPhasesOf = (type: BuildingType) => definitionOf(type).constructionPhases;

export const stockKindOf = (item: string): keyof Storage | undefined => {
  if (isGood(item)) return 'goods';
  if (isMaterial(item)) return 'materials';
  return undefined;
};

export function phaseSupplies(supplies: Readonly<Record<string, number>>): [ItemId, number][] {
  return Object.entries(supplies) as [ItemId, number][];
}

export function constructionStockOf(storage: Storage, item: ItemId): number {
  if (isGood(item)) return storage.goods[item] ?? 0;
  if (isMaterial(item)) return storage.materials[item] ?? 0;
  return 0;
}

export function sumSupplies(phases: readonly Readonly<Record<string, number>>[]): [ItemId, number][] {
  const totals = new Map<ItemId, number>();
  for (const supplies of phases) {
    for (const [item, quantity] of phaseSupplies(supplies)) totals.set(item, (totals.get(item) ?? 0) + quantity);
  }
  return [...totals];
}
