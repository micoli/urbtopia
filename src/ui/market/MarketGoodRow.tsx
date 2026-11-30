import { useState, type ReactNode } from 'react';
import { marketQuote, type GoodId } from '../../core';
import { itemName } from '../../i18n/itemName';
import { t } from '../../i18n/t';
import { sellMarketGood } from './marketSale';
import { ActionButton } from '../common/ActionButton';
import { ButtonRow } from '../common/ButtonRow';
import { ItemIcon } from '../common/ItemIcon';
import { UrbsAmount } from '../common/UrbsAmount';
import { useGame, useReadOnly } from '../common/hooks';
import { DonationForm } from './DonationForm';

interface MarketGoodRowProps {
  good: GoodId;
  variant?: 'legacy' | 'stock' | 'donation';
  onChoose?: () => void;
  editor?: ReactNode;
}

export function MarketGoodRow({ good, variant = 'legacy', onChoose, editor }: MarketGoodRowProps) {
  const state = useGame(store => store.state);
  const readOnly = useReadOnly();
  const [donating, setDonating] = useState(false);
  const amount = state.storage.goods[good] ?? 0;
  const one = marketQuote(state, good, 1, state.lastSeen).total;
  const all = variant === 'legacy' ? marketQuote(state, good, amount, state.lastSeen).total : 0;
  return <li className="market-row">
    <div className="market-item">
      <ItemIcon item={good} />
      <div>
        <strong>{itemName(good)} × {amount}</strong>
        {variant !== 'donation' && <div className="market-price">{t('market.price')}: <UrbsAmount value={one} /></div>}
      </div>
    </div>
    <ButtonRow align="stretch" spaced>
      {variant === 'legacy' && <>
        <ActionButton disabled={readOnly} onClick={() => sellMarketGood(good, 1)}>{t('market.sellOne')} +<UrbsAmount value={one} /></ActionButton>
        <ActionButton disabled={readOnly} onClick={() => sellMarketGood(good, amount)}>{t('market.sellAll')} +<UrbsAmount value={all} /></ActionButton>
      </>}
      {variant === 'stock'
        ? <ActionButton disabled={readOnly || amount === 0} onClick={onChoose}>{t('market.sale.choose')}</ActionButton>
        : <ActionButton disabled={readOnly} aria-expanded={donating} onClick={() => setDonating(value => !value)}>{t('solidarity.donate')}</ActionButton>}
    </ButtonRow>
    {editor}
    {donating && <DonationForm item={good} onClose={() => setDonating(false)} />}
  </li>;
}
