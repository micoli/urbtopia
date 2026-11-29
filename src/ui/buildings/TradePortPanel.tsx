import { constructionStockOf } from '../../core/buildings/construction';
import type { ItemId } from '../../core/economy/items';
import { CARGO_CAPACITY, cargoLines, cargoQuote, cargoSize, isExportItem } from '../../core/economy/tradePort';
import type { Building } from '../../core/engine/state';
import { itemName } from '../../i18n/itemName';
import { t } from '../../i18n/t';
import { gameStore } from '../../store/gameStore';
import { ActionButton } from '../common/ActionButton';
import { ButtonRow } from '../common/ButtonRow';
import { DrawerPanel } from '../common/DrawerPanel';
import { Dropdown } from '../common/Dropdown';
import { formatTimeLeft } from '../common/formatDuration';
import { useGame, useReadOnly } from '../common/hooks';
import { IconButton } from '../common/IconButton';
import { NumberStepper } from '../common/NumberStepper';
import { UrbsAmount } from '../common/UrbsAmount';
import { useNow } from '../common/useNow';

export function TradePortPanel({ building }: { building: Building }) {
  const state = useGame(store => store.state);
  const readOnly = useReadOnly();
  const now = Math.max(useNow(1000), state.lastSeen);
  const { send } = gameStore.getState();
  const buildingId = building.id;
  const cargo = building.tradePort?.cargo ?? {};
  const lines = cargoLines(cargo);
  const space = CARGO_CAPACITY - cargoSize(cargo);
  const wait = (building.tradePort?.nextShipAt ?? 0) - now;
  const stockShort = lines.some(([item, quantity]) => quantity > constructionStockOf(state.storage, item));
  const setQuantity = (item: ItemId, quantity: number) => send({ type: 'SetExportCargoQuantity', buildingId, item, quantity });
  const options = [...Object.keys(state.storage.materials), ...Object.keys(state.storage.goods)]
    .filter(isExportItem)
    .filter(item => !cargo[item] && constructionStockOf(state.storage, item) >= 1)
    .map(item => ({ value: item, label: itemName(item) }))
    .sort((a, b) => a.label.localeCompare(b.label));

  return <DrawerPanel>
    <strong>{t('tradePort.cargo')}</strong>
    <p className="text-sm">{CARGO_CAPACITY - space}/{CARGO_CAPACITY} {t('tradePort.units')}</p>
    <p className="text-sm">{wait > 0 ? t('tradePort.nextShip').replace('{time}', formatTimeLeft(wait)) : t('tradePort.shipReady')}</p>
    {lines.map(([item, quantity]) => <div key={item} className="flex flex-wrap items-center justify-between gap-2">
      <span>{itemName(item)}</span>
      {readOnly ? <span>{quantity}</span> : <div className="ml-auto flex items-center gap-1 [&>.eco-number-field]:my-0">
        <NumberStepper label={itemName(item)} hideLabel value={quantity} min={1}
          max={Math.max(quantity, Math.min(quantity + space, Math.floor(constructionStockOf(state.storage, item))))}
          maxLabel={t('construction.deliverTotal')} onChange={value => setQuantity(item, value)} />
        <IconButton label={t('tradePort.removeItem').replace('{item}', itemName(item))} onClick={() => setQuantity(item, 0)}>×</IconButton>
      </div>}
    </div>)}
    {!readOnly && <Dropdown label={t('tradePort.addItem')} placeholder={t('tradePort.addItem')} options={options} disabled={!space || !options.length}
      onChange={item => setQuantity(item, 1)} />}
    {stockShort && <p className="text-sm" role="status">{t('error.exportCargoStock')}</p>}
    <p>{t('tradePort.estimate')} <UrbsAmount value={cargoQuote(state, cargo, now)} /></p>
    <ButtonRow spaced>
      <ActionButton variant="primary" disabled={readOnly || !lines.length || stockShort || wait > 0}
        onClick={() => send({ type: 'DepartExportCargo', buildingId })}>{t('tradePort.depart')}</ActionButton>
      <ActionButton disabled={readOnly || !lines.length}
        onClick={() => send({ type: 'ClearExportCargo', buildingId })}>{t('tradePort.clear')}</ActionButton>
    </ButtonRow>
  </DrawerPanel>;
}
