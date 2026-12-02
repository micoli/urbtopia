import { useId, useState } from 'react';
import { isGood, type ItemId } from '../../core';
import { itemName } from '../../i18n/itemName';
import { t } from '../../i18n/t';
import { ActionButton } from '../common/ActionButton';
import { useUi } from '../common/hooks';
import { Tabs } from '../common/Tabs';
import { UrbsAmount } from '../common/UrbsAmount';
import { useCompactInterface } from '../layout/useCompactInterface';
import { DonationForm } from './DonationForm';
import { MarketInventoryRow } from './MarketInventoryRow';
import { MarketSaleEditor } from './MarketSaleEditor';
import { SolidarityStatus } from './SolidarityStatus';
import { useMarketInventory } from './useMarketInventory';

type Page = 'stock' | 'donations';
type Receipt = { item: ItemId; quantity: number; total?: number };

export function ModernMarketContent({ sideBySide }: { sideBySide: boolean }) {
  const id = useId();
  const [page, setPage] = useState<Page>('stock');
  const [selected, setSelected] = useState<ItemId | null>(null);
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const { goods, materials } = useMarketInventory();
  const compact = useCompactInterface();
  const openCodex = useUi((store) => store.openCodex);
  const selling = page === 'stock';
  const items: ItemId[] = selling ? goods : [...goods, ...materials];
  const displayedItems = selected && !items.includes(selected) ? [...items, selected] : items;
  const separateEditor = sideBySide && selected !== null;
  const showInventory = !separateEditor || !compact;
  const closeEditor = () => setSelected(null);
  const editor = selected && (selling && isGood(selected)
    ? <MarketSaleEditor key={selected} good={selected} close={closeEditor} onSold={(quantity, total) => setReceipt({ item: selected, quantity, total })} />
    : <DonationForm key={selected} item={selected} modern onClose={closeEditor} onDonated={(quantity) => setReceipt({ item: selected, quantity })} />);

  return (
    <>
      <Tabs label={t('market.title')} idPrefix={id} panelId={id + '-panel'} selected={page} onSelect={(next) => {
        setPage(next);
        closeEditor();
        setReceipt(null);
      }} tabs={[
        { id: 'stock', icon: 'stock', label: t('market.tab.stock') },
        { id: 'donations', icon: 'solidarity', label: t('solidarity.title') },
      ]} />
      <div className="modern-market" id={id + '-panel'} role="tabpanel" aria-labelledby={id + '-' + page}>
        {!selling && showInventory && <SolidarityStatus modern />}
        <div className="market-stocks" data-side-by-side={separateEditor && !compact}>
          {showInventory && (
            displayedItems.length === 0 ? <p>{t('market.empty')}</p> : <ul className="market-list">
              {displayedItems.map((item) => <MarketInventoryRow key={item} item={item} selling={selling} selected={selected === item}
                onChoose={() => {
                  setReceipt(null);
                  setSelected(current => current === item ? null : item);
                }} editor={!separateEditor && selected === item ? editor : undefined} />)}
            </ul>
          )}
          {separateEditor && editor}
        </div>
        <ActionButton className="market-rules" onClick={() => openCodex(undefined, 'market')}>{t('codex.market.open')}</ActionButton>
        {receipt && <p className="market-receipt" role="status">{t(receipt.total === undefined ? 'market.donation.receipt' : 'market.sale.receipt')
          .replace('{count}', String(receipt.quantity)).replace('{item}', itemName(receipt.item))}
          {receipt.total !== undefined && <> · +<UrbsAmount value={receipt.total} /></>}
        </p>}
      </div>
    </>
  );
}
