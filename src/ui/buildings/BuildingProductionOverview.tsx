import { compartmentOf, economicPower, energySavingOf, energyStats, isMaterial, producibleItems, storageCapacity, storageUsed, type Building } from '../../core';
import { itemName } from '../../i18n/itemName';
import { t } from '../../i18n/t';
import { ActionButton } from '../common/ActionButton';
import { DrawerPanel } from '../common/DrawerPanel';
import { useGame, useUi } from '../common/hooks';
import { Icon } from '../common/Icon';
import { productionCollectionStatus } from './buildingSelectionSummary';

export function BuildingProductionOverview({ building }: { building: Building }) {
  const state = useGame((store) => store.state);
  const openMarket = useUi((store) => store.openMarket);
  const collection = productionCollectionStatus(state, building);
  const item = collection?.item ?? building.queue[0]?.item ?? producibleItems(building.type)[0];
  if (!item) return null;

  const stock = (isMaterial(item) ? state.storage.materials[item] : state.storage.goods[item]) ?? 0;
  const compartment = compartmentOf(item);
  const powerDemand = economicPower(building, energySavingOf(state));
  const supplied = powerDemand > 0 ? (energyStats(state).supplied.get(building.id) ?? 0) : null;
  const warning = collection?.status === 'stockFull' || collection?.status === 'noStorage';
  return (
    <>
      {collection && (
        <div className="building-panel-status" data-warning={warning}>
          <Icon name={warning ? 'warning' : 'check'} size={18} />
          <div>
            <h3>{t(`interface.selection.${collection.status}`)}</h3>
            <p>{itemName(item)} × {collection.quantity}</p>
            {collection.status === 'noStorage' && <p>{t('error.noStorehouse')}</p>}
            {collection.status === 'stockFull' && state.marketUnlocked && compartment === 'goods' && (
              <ActionButton size="xs" onClick={() => openMarket('market')}>
                {t('interface.selection.viewStock')} <Icon name="arrowRight" />
              </ActionButton>
            )}
          </div>
        </div>
      )}
      <DrawerPanel>
        <DrawerPanel.LabelValue icon="stock" label={t('interface.selection.itemStock').replace('{item}', () => itemName(item))} value={stock} />
        <DrawerPanel.LabelValue icon="stock" label={t(`panel.${compartment}`)} value={`${storageUsed(state.storage)[compartment]} / ${storageCapacity(state)[compartment]}`} />
        {supplied !== null && <DrawerPanel.LabelValue icon="power" label={t('stat.power')}
          value={`${Math.round(100 * supplied / powerDemand)} %`} tone={supplied < powerDemand - 1e-6 ? 'warn' : undefined} />}
      </DrawerPanel>
    </>
  );
}
