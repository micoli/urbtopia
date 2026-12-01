import type { ReactNode } from 'react';
import { isGood, marketQuote, type ItemId } from '../../core';
import { itemName } from '../../i18n/itemName';
import { t } from '../../i18n/t';
import { ActionButton } from '../common/ActionButton';
import { useGame, useReadOnly } from '../common/hooks';
import { ItemIcon } from '../common/ItemIcon';
import { UrbsAmount } from '../common/UrbsAmount';

interface MarketInventoryRowProps {
  item: ItemId;
  selling?: boolean;
  selected: boolean;
  onChoose: () => void;
  editor?: ReactNode;
}

export function MarketInventoryRow({ item, selling = false, selected, onChoose, editor }: MarketInventoryRowProps) {
  const amount = useGame(({ state }) => (isGood(item) ? state.storage.goods[item] : state.storage.materials[item]) ?? 0);
  const price = useGame(({ state }) => selling && isGood(item) ? marketQuote(state, item, 1, state.lastSeen).total : null);
  const readOnly = useReadOnly();
  return (
    <li className="market-row market-inventory-row">
      <div className="market-inventory-line" data-priced={price !== null}>
        <div className="market-inventory-item">
          <span className="market-inventory-icon"><ItemIcon item={item} /></span>
          <div>
            <strong>{itemName(item)}</strong>
            <small>{t('panel.inStock').replace('{count}', String(amount))}</small>
          </div>
        </div>
        {price !== null && <small className="market-inventory-price" title={t('market.price')}>
          <UrbsAmount value={price} /> / {t('market.unit')}
        </small>}
        <ActionButton size="xs" disabled={readOnly || amount === 0} aria-expanded={selected} onClick={onChoose}>
          {t(selling ? 'market.sale.choose' : 'solidarity.donate')}
        </ActionButton>
      </div>
      {editor}
    </li>
  );
}
