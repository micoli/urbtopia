import { useState } from 'react';
import type { ItemId } from '../../core/economy/items';
import { itemName } from '../../i18n/itemName';
import { t } from '../../i18n/t';
import { ActionButton } from '../common/ActionButton';
import { NumberStepper } from '../common/NumberStepper';

interface ConstructionSupplyRowProps {
  item: ItemId;
  required: number;
  delivered: number;
  stock: number;
  onDeliver: (quantity: number) => void;
}

export function ConstructionSupplyRow({ item, required, delivered, stock, onDeliver }: ConstructionSupplyRowProps) {
  const [quantity, setQuantity] = useState(1);
  const maximum = Math.min(required - delivered, stock);
  const amount = Math.min(quantity, maximum);
  const name = itemName(item);

  return <form className="flex flex-wrap items-center justify-between gap-2 py-1" onSubmit={event => {
    event.preventDefault();
    if (amount > 0) onDeliver(amount);
  }}>
    <div className="min-w-28 flex-1">
      <strong>{name} · {delivered}/{required}</strong>
      <div className="text-sm">{t('construction.stock').replace('{quantity}', String(stock))}</div>
    </div>
    {maximum > 0 && <div className="ml-auto flex flex-wrap items-center justify-end gap-2 [&>.eco-number-field]:my-0">
      <NumberStepper label={t('construction.quantity').replace('{item}', name)} hideLabel value={amount} min={1} max={maximum}
        onChange={setQuantity} maxLabel={t('construction.deliverTotal')} />
      <ActionButton size="sm" type="submit">{t('construction.deliver')}</ActionButton>
    </div>}
  </form>;
}
