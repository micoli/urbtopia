import { useState } from 'react';
import { marketQuote, type GoodId } from '../../core';
import { itemName } from '../../i18n/itemName';
import { t } from '../../i18n/t';
import { ActionButton } from '../common/ActionButton';
import { ButtonRow } from '../common/ButtonRow';
import { useGame, useReadOnly } from '../common/hooks';
import { UrbsAmount } from '../common/UrbsAmount';
import { sellMarketGood } from './marketSale';

export function MarketSaleEditor({ good, close }: { good: GoodId; close: () => void }) {
  const state = useGame((store) => store.state);
  const readOnly = useReadOnly();
  const [quantity, setQuantity] = useState('1');
  const available = state.storage.goods[good] ?? 0;
  const amount = Number(quantity);
  const valid = Number.isSafeInteger(amount) && amount >= 1 && amount <= available;
  const total = valid ? marketQuote(state, good, amount, state.lastSeen).total : null;
  return (
    <form className="market-sale-editor" onSubmit={(event) => {
      event.preventDefault();
      if (valid && !readOnly && sellMarketGood(good, amount)) close();
    }}>
      <h3>{itemName(good)}</h3>
      <label>{t('market.sale.quantity')}
        <input className="text-field" type="number" inputMode="numeric" min={1} max={available} step={1}
          value={quantity} disabled={readOnly} onChange={(event) => setQuantity(event.currentTarget.value)} />
      </label>
      <ButtonRow spaced>
        {[1, 10].map((value) => <ActionButton key={value} disabled={readOnly || available < value}
          onClick={() => setQuantity(String(value))}>{value}</ActionButton>)}
        <ActionButton disabled={readOnly || available === 0} onClick={() => setQuantity(String(available))}>{t('market.sale.max')}</ActionButton>
      </ButtonRow>
      <p aria-live="polite">
        {total === null ? t('market.sale.invalid') : <>{t('market.sale.total')} <UrbsAmount value={total} /></>}
      </p>
      <ButtonRow spaced>
        <ActionButton onClick={close}>{t('market.sale.back')}</ActionButton>
        <ActionButton type="submit" variant="primary" disabled={!valid || readOnly}>{t('market.sale.confirm')}</ActionButton>
      </ButtonRow>
    </form>
  );
}
