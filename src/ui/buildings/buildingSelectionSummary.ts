import {
  citizensOf, compartmentOf, energyStats, hasStorage, homeLevelOf, isHomeType, isIndustryType,
  isMaterial, isProductionType, isStorageType, maxTierOf, officeYieldMultiplierOf, producibleItems,
  storageCapacity, storageTierOf, storageUsed, taxDue, type Building, type GameState,
} from '../../core';
import { constructionPhasesOf } from '../../core/buildings/construction';
import { itemName } from '../../i18n/itemName';
import type { Language } from '../../i18n/prefsStore';
import { t } from '../../i18n/t';
import { collectBadgeLabel } from '../collect/CollectBadge';

export function productionCollectionStatus(state: GameState, building: Building) {
  const ready = building.queue.filter(entry => entry.done);
  const first = ready[0];
  if (!first) return null;

  const capacity = storageCapacity(state);
  const used = storageUsed(state.storage);
  const collectable = ready.find(entry => {
    const compartment = compartmentOf(entry.item);
    return used[compartment] + entry.quantity <= capacity[compartment];
  });
  const status = !hasStorage(state) ? 'noStorage' : collectable ? 'ready' : 'stockFull';
  const item = (status === 'ready' && collectable ? collectable : first).item;
  const quantity = ready.reduce((total, entry) => entry.item === item ? total + entry.quantity : total, 0);
  return { status, item, quantity } as const;
}

function productionSummary(state: GameState, building: Building): string {
  const collection = productionCollectionStatus(state, building);
  if (collection) return t(`interface.selection.${collection.status}`) + ' · ' + itemName(collection.item) + ' × ' + collection.quantity;

  const running = building.queue.find(entry => entry.startedAt !== null);
  const next = running ?? building.queue[0];
  if (next) {
    const ratio = isIndustryType(building.type) && (state.adaptationUntil ?? 0) <= state.lastSeen ? energyStats(state).economicRatio : 1;
    const status = !running ? t('panel.waiting')
      : ratio === 0 ? t('interface.selection.powerHalted')
      : ratio < 1 ? t('interface.selection.powerSlowed') : t('interface.selection.producing');
    return status + ' · ' + itemName(next.item) + ' × ' + next.quantity;
  }

  const item = producibleItems(building.type)[0];
  const idle = t('interface.selection.idle');
  if (!item) return idle;
  const stock = (isMaterial(item) ? state.storage.materials[item] : state.storage.goods[item]) ?? 0;
  return idle + ' · ' + itemName(item) + ' : ' + t('panel.inStock').replace('{count}', String(stock));
}

export function buildingSelectionSummary(state: GameState, building: Building, language: Language): string | undefined {
  if (building.construction) {
    const phases = constructionPhasesOf(building.type);
    const active = phases?.[building.construction.phase];
    if (phases && active) {
      const phase = t('construction.phase')
        .replace('{current}', String(building.construction.phase + 1)).replace('{total}', String(phases.length));
      return phase + ' · ' + active.name[language];
    }
  }

  if (isHomeType(building.type)) {
    const residents = t('home.citizens') + ' : ' + citizensOf(homeLevelOf(building));
    const due = taxDue(building);
    return due > 0 ? residents + ' · ' + t('home.tax') + ' : ' + due : residents;
  }

  if (isStorageType(building.type)) {
    const capacity = storageCapacity(state);
    const used = storageUsed(state.storage);
    const tier = storageTierOf(building.type, building.tier);
    return (['goods', 'materials', 'crops'] as const).filter(compartment => tier[compartment] > 0)
      .map(compartment => t(`panel.${compartment}`) + ' : ' + used[compartment] + '/' + capacity[compartment]).join(' · ');
  }

  if (isProductionType(building.type) || building.queue.length > 0) return productionSummary(state, building);
  const due = collectBadgeLabel(building, officeYieldMultiplierOf(state));
  if (typeof due === 'number') return t('interface.selection.urbsReady').replace('{count}', String(due));
  if (maxTierOf(building.type) > 1) return t('home.tier') + ' ' + building.tier;
  return undefined;
}
