import { useState } from 'react';
import { useStore } from 'zustand';
import { constructionPhasesOf, constructionStockOf, phaseSupplies, sumSupplies } from '../../core/buildings/construction';
import { placementCost } from '../../core/buildings/buildingSpecs';
import type { Building } from '../../core/engine/state';
import type { ItemId } from '../../core/economy/items';
import { itemName } from '../../i18n/itemName';
import { prefsStore } from '../../i18n/prefsStore';
import { t } from '../../i18n/t';
import { gameStore } from '../../store/gameStore';
import { DrawerPanel } from '../common/DrawerPanel';
import { useGame, useUi } from '../common/hooks';
import { InlineConfirm } from '../common/InlineConfirm';
import { ConstructionSupplyRow } from './ConstructionSupplyRow';
import { PanelSection } from './PanelSection';

export function ConstructionSitePanel({ building, modern = false }: { building: Building; modern?: boolean }) {
  const storage = useGame(store => store.state.storage);
  const language = useStore(prefsStore, store => store.language);
  const select = useUi(store => store.select);
  const [confirming, setConfirming] = useState(false);
  const { send } = gameStore.getState();
  const site = building.construction;
  const phases = constructionPhasesOf(building.type);
  const active = site && phases?.[site.phase];
  if (!active || !site || !phases) return null;

  const phaseLabel = t('construction.phase').replace('{current}', String(site.phase + 1)).replace('{total}', String(phases.length));
  const deliveries = sumSupplies([...phases.slice(0, site.phase).map(phase => phase.supplies), site.delivered]);
  const deliver = (item: ItemId, quantity: number) => {
    setConfirming(false);
    send({ type: 'DeliverConstructionSupplies', buildingId: building.id, phase: site.phase, item, quantity });
  };
  return (
    <PanelSection id="usage" title={phaseLabel} presentation={modern ? 'heading' : 'accordion'}>
      <DrawerPanel>
        <strong>{active.name[language]}</strong>
        {phaseSupplies(active.supplies).map(([item, required]) => (
          <ConstructionSupplyRow key={`${site.phase}-${item}`} item={item} required={required} delivered={site.delivered[item] ?? 0}
            stock={constructionStockOf(storage, item)} onDeliver={quantity => deliver(item, quantity)} />
        ))}
        {confirming && deliveries.length > 0 && <div>
          <strong>{t('construction.abandonSupplies')}</strong>
          <p>{deliveries.map(([item, amount]) => `${itemName(item)} × ${amount}`).join(', ')}</p>
        </div>}
        <InlineConfirm confirming={confirming} triggerLabel={t('construction.abandon')} confirmLabel={t('construction.abandon')}
          message={t('construction.abandonLoss').replace('{cost}', new Intl.NumberFormat(language).format(placementCost(building.type)))} onRequest={() => setConfirming(true)} onCancel={() => setConfirming(false)}
          onConfirm={() => {
            send({ type: 'AbandonConstruction', buildingId: building.id });
            if (!gameStore.getState().state.buildings.some(candidate => candidate.id === building.id)) select(null);
          }} />
      </DrawerPanel>
    </PanelSection>
  );
}
