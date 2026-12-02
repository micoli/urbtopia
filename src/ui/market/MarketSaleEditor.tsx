import { useId, useState } from 'react';
import { marketQuote, type GoodId } from '../../core';
import { itemName } from '../../i18n/itemName';
import { t } from '../../i18n/t';
import { ActionButton } from '../common/ActionButton';
import { CloseButton } from '../common/CloseButton';
import { useGame, useReadOnly } from '../common/hooks';
import { UrbsAmount } from '../common/UrbsAmount';
import { sellMarketGood } from './marketSale';

interface MarketSaleEditorProps {
  good: GoodId;
  close: () => void;
  onSold: (quantity: number, total: number) => void;
}

export function MarketSaleEditor({ good, close, onSold }: MarketSaleEditorProps) {
  const id = useId();
  const state = useGame((store) => store.state);
  const readOnly = useReadOnly();
  const available = state.storage.goods[good] ?? 0;
  const [quantity, setQuantity] = useState(() => String(Math.max(1, Math.min(10, available))));
  const amount = Number(quantity);
  const valid = Number.isSafeInteger(amount) && amount >= 1 && amount <= available;
  const total = valid ? marketQuote(state, good, amount, state.lastSeen).total : null;
  return (
    <form className="market-sale-editor" aria-labelledby={id + '-title'} onSubmit={(event) => {
      event.preventDefault();
      if (total === null || readOnly || !sellMarketGood(good, amount)) return;
      onSold(amount, total);
      close();
    }}>
      <header className="market-editor-head">
        <h3 id={id + '-title'}>{t('market.sale.title').replace('{item}', itemName(good))}</h3>
        <CloseButton label={t('market.sale.back')} onClick={close} />
      </header>
      <label htmlFor={id}>{t('market.sale.quantity')}</label>
      <div className="market-editor-quantity">
        <input id={id} className="text-field" type="number" inputMode="numeric" min={1} max={available} step={1}
          value={quantity} disabled={readOnly} onChange={(event) => setQuantity(event.currentTarget.value)} />
        {[1, 10].map((value) => <ActionButton key={value} size="xs" disabled={readOnly || available === 0}
          onClick={() => setQuantity(String(Math.min(value, available)))}>{value}</ActionButton>)}
        <ActionButton size="xs" disabled={readOnly || available === 0} onClick={() => setQuantity(String(available))}>{t('market.sale.max')}</ActionButton>
      </div>
      <p className="market-sale-total" aria-live="polite">
        {total === null ? t('market.sale.invalid') : <><span>{t('market.sale.total')}</span><strong><UrbsAmount value={total} /></strong></>}
      </p>
      <ActionButton type="submit" variant="primary" disabled={!valid || readOnly}>{t('market.sale.confirm')}</ActionButton>
    </form>
  );
}
