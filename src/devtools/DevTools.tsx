import { useState } from 'react';
import { GOODS, MATERIALS, forceAnnualEventDay, type ItemId } from '../core';
import { itemName } from '../i18n/itemName';
import { gameStore } from '../store/gameStore';
import { readOnlyStore } from '../store/readOnlyStore';
import { ActionButton } from '../ui/common/ActionButton';
import { useReadOnly } from '../ui/common/hooks';
import { useForcedAnnualEventDay } from '../ui/common/useForcedAnnualEventDay';
import { AdvisorContextSection } from './AdvisorContextSection';
import { AnnualEventDateButtons } from './AnnualEventDateButtons';
import { dayOfIsoDate, isoDateOfDay } from './annualEventDate';
import { clearGoods, clearMaterials, clearWarehouse } from './clearItems';
import { DevPuzzleButtons } from './DevPuzzleButtons';
import { DevToolsSection } from './DevToolsSection';
import { DevToolsWindow } from './DevToolsWindow';
import { FeatureFlagSwitches } from './FeatureFlagSwitches';
import { ItemButtons } from './ItemButtons';
import { ReleaseNotesDevButton } from './ReleaseNotesDevButton';
import { ReturnSummaryDevButton } from './ReturnSummaryDevButton';
import { giveItem } from './giveItem';
import { giveAllItems, MAX_DEV_ITEM_QUANTITY } from './giveAllItems';
import './devtools.css';
import {ButtonRow} from "../ui/common/ButtonRow.tsx";

export default function DevTools() {
  const [open, setOpen] = useState(false);
  const [quantity, setQuantity] = useState('10');
  const [granted, setGranted] = useState<number | null>(null);
  const [filter, setFilter] = useState('');
  const [grantedItem, setGrantedItem] = useState<string | null>(null);
  const [cleared, setCleared] = useState<string | null>(null);
  const readOnly = useReadOnly();
  const forcedDay = useForcedAnnualEventDay();
  const amount = Number(quantity);
  const valid = Number.isSafeInteger(amount) && amount > 0 && amount <= MAX_DEV_ITEM_QUANTITY;

  const grant = () => {
    if (!valid || readOnlyStore.getState().readOnly) return;
    const store = gameStore.getState();
    store.replaceState(giveAllItems(store.state, amount), 'command');
    setGranted(amount);
    setCleared(null);
    setGrantedItem(null);
  };

  const grantOne = (item: ItemId) => {
    if (!valid || readOnlyStore.getState().readOnly) return;
    const store = gameStore.getState();
    store.replaceState(giveItem(store.state, item, amount), 'command');
    setGranted(null);
    setCleared(null);
    setGrantedItem(`+${amount} ${itemName(item)}`);
  };

  const clear = (clearItems: typeof clearGoods, message: string) => {
    if (readOnlyStore.getState().readOnly) return;
    const store = gameStore.getState();
    store.replaceState(clearItems(store.state), 'command');
    setGranted(null);
    setGrantedItem(null);
    setCleared(message);
  };

  return (
    <aside className="devtools" aria-label="Outils de développement">
      {open ? (
        <DevToolsWindow onClose={() => setOpen(false)}>
          {readOnly ? <p role="status">Cette partie est en lecture seule.</p> : granted !== null ? <p role="status">+{granted} de chaque matériau et bien ajoutés.</p> : cleared ? <p role="status">{cleared}</p> : grantedItem ? <p role="status">{grantedItem}</p> : null}
          <DevToolsSection id="flags" title="Fonctionnalités en cours" icon="settings">
            <FeatureFlagSwitches />
          </DevToolsSection>
          <AdvisorContextSection />
          <DevToolsSection id="warehouse" title="Entrepôt" icon="production">
            <p>{Object.keys(MATERIALS).length} matériaux · {Object.keys(GOODS).length} biens</p>
            <ButtonRow align="stretch" spaced>
              <ActionButton variant="primary" disabled={!valid || readOnly} onClick={grant}>Tout ajouter à l’entrepôt</ActionButton>
              <ActionButton variant="danger" disabled={readOnly} onClick={() => clear(clearWarehouse, 'L’entrepôt a été vidé.')}>Vider l’entrepôt</ActionButton>
              <ActionButton variant="danger" disabled={readOnly} onClick={() => clear(clearMaterials, 'Tous les matériaux ont été vidés.')}>Vider tous les matériaux</ActionButton>
              <ActionButton variant="danger" disabled={readOnly} onClick={() => clear(clearGoods, 'Tous les biens ont été vidés.')}>Vider tous les biens</ActionButton>
            </ButtonRow>
            <label htmlFor="devtools-quantity">Quantité à ajouter par objet</label>
            <input id="devtools-quantity" type="number" min="1" max={MAX_DEV_ITEM_QUANTITY} step="1" value={quantity} onChange={(event) => { setQuantity(event.target.value); setGranted(null); setCleared(null); setGrantedItem(null); }} />
            <small>Inclut les objets verrouillés, sans limite de capacité.</small>
            <label htmlFor="devtools-filter">Filtrer les matériaux et biens</label>
            <input id="devtools-filter" type="search" placeholder="Nom…" value={filter} onChange={(event) => setFilter(event.target.value)} />
            <ItemButtons title="Matériaux" items={Object.keys(MATERIALS) as ItemId[]} filter={filter} disabled={!valid || readOnly} onGive={grantOne} />
            <ItemButtons title="Biens" items={Object.keys(GOODS) as ItemId[]} filter={filter} disabled={!valid || readOnly} onGive={grantOne} />
          </DevToolsSection>
          <DevToolsSection id="annualEvents" title="Événements annuels" icon="calendar">
            <label htmlFor="devtools-annual-event-date">Date des événements annuels</label>
            <input id="devtools-annual-event-date" type="date" value={forcedDay === undefined ? '' : isoDateOfDay(forcedDay)} onChange={(event) => forceAnnualEventDay(dayOfIsoDate(event.target.value))} />
            <AnnualEventDateButtons year={new Date().getFullYear()} forcedDay={forcedDay} />
            <small>{forcedDay === undefined ? 'Date réelle de l’appareil.' : 'Date forcée pour les fenêtres des événements annuels.'}</small>
            <ActionButton variant="danger" disabled={forcedDay === undefined} onClick={() => forceAnnualEventDay(undefined)}>Revenir à la date réelle</ActionButton>
          </DevToolsSection>
          <DevToolsSection id="puzzle" title="Puzzle du jour" icon="play">
            <DevPuzzleButtons onDone={() => setOpen(false)} />
          </DevToolsSection>
          <DevToolsSection id="releaseNotes" title="Notes de release" icon="info">
            <ReleaseNotesDevButton onDone={() => setOpen(false)} />
          </DevToolsSection>
          <DevToolsSection id="returnSummary" title="Résumé de retour" icon="info">
            <ReturnSummaryDevButton onDone={() => setOpen(false)} />
          </DevToolsSection>
        </DevToolsWindow>
      ) : null}
      <button type="button" className="devtools-trigger" aria-expanded={open} aria-controls={open ? 'devtools-panel' : undefined} onClick={() => setOpen(!open)}>DEV</button>
    </aside>
  );
}
