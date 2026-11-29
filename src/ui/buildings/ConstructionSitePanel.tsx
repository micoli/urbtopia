import { useState, type FormEvent } from 'react';
import { useStore } from 'zustand';
import { constructionPhasesOf, constructionStockOf, phaseSupplies, sumSupplies } from '../../core/buildings/construction';
import { placementCost } from '../../core/buildings/buildingSpecs';
import type { Building } from '../../core/engine/state';
import type { ItemId } from '../../core/economy/items';
import { itemName } from '../../i18n/itemName';
import { prefsStore } from '../../i18n/prefsStore';
import { t } from '../../i18n/t';
import { gameStore } from '../../store/gameStore';
import { ActionButton } from '../common/ActionButton';
import { DrawerPanel } from '../common/DrawerPanel';
import { useGame, useUi } from '../common/hooks';
import { InlineConfirm } from '../common/InlineConfirm';
import { PanelSection } from './PanelSection';

export function ConstructionSitePanel({ building }: { building: Building }) {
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
  const deliver = (event: FormEvent<HTMLFormElement>, item: ItemId) => {
    event.preventDefault();
    const quantity = Number(new FormData(event.currentTarget).get('quantity'));
    setConfirming(false);
    send({ type: 'DeliverConstructionSupplies', buildingId: building.id, phase: site.phase, item, quantity });
  };
  return (
    <PanelSection id="usage" title={phaseLabel}>
      <DrawerPanel>
        <strong>{active.name[language]}</strong>
        {phaseSupplies(active.supplies).map(([item, required]) => {
          const delivered = site.delivered[item] ?? 0;
          const stock = constructionStockOf(storage, item);
          const maximum = Math.min(required - delivered, stock);
          return (
            <form key={`${site.phase}-${item}`} className="flex flex-wrap items-center justify-between gap-2 py-1" onSubmit={event => deliver(event, item)}>
              <div className="min-w-28 flex-1">
                <strong>{itemName(item)} · {delivered}/{required}</strong>
                <div className="text-sm">{t('construction.stock').replace('{quantity}', String(stock))}</div>
              </div>
              {maximum > 0 && <div className="ml-auto flex items-center gap-2">
                <input className="w-14 rounded-ui-md border border-ui-edge bg-ui-muted px-2 py-2 text-ui-text" name="quantity" type="number" inputMode="numeric" min={1} max={maximum} step={1} defaultValue={1} required aria-label={t('construction.quantity').replace('{item}', itemName(item))} />
                <ActionButton size="sm" type="submit">{t('construction.deliver')}</ActionButton>
              </div>}
            </form>
          );
        })}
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
