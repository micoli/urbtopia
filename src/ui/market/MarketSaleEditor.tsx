import { useId, useState } from 'react';
import { marketQuote, type GoodId } from '../../core';
import { itemName } from '../../i18n/itemName';
import { t } from '../../i18n/t';
import { ActionButton } from '../common/ActionButton';
import { CloseButton } from '../common/CloseButton';
import { NumberStepper } from '../common/NumberStepper';
import { useGame, useReadOnly } from '../common/hooks';
import { UrbsAmount } from '../common/UrbsAmount';
import { sellMarketGood } from './marketSale';

const SALE_PRESETS = [1, 10] as const;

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
  const [quantity, setQuantity] = useState(() => Math.max(1, Math.min(10, available)));
  const amount = Math.min(quantity, available);
  const valid = amount >= 1;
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
      <NumberStepper label={t('market.sale.quantity')} value={amount} min={1} max={available} disabled={readOnly}
        onChange={setQuantity} presets={SALE_PRESETS} maxLabel={t('market.sale.max')} />
      <p className="market-sale-total" aria-live="polite">
        {total === null ? t('market.sale.invalid') : <><span>{t('market.sale.total')}</span><strong><UrbsAmount value={total} /></strong></>}
      </p>
      <ActionButton type="submit" variant="primary" disabled={!valid || readOnly}>{t('market.sale.confirm')}</ActionButton>
    </form>
  );
}
