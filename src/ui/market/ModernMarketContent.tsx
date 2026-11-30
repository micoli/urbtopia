import { useId, useState } from 'react';
import type { GoodId } from '../../core';
import { t } from '../../i18n/t';
import { ActionButton } from '../common/ActionButton';
import { useUi } from '../common/hooks';
import { Tabs } from '../common/Tabs';
import { useCompactInterface } from '../layout/useCompactInterface';
import { MarketGoodRow } from './MarketGoodRow';
import { MarketMaterialRow } from './MarketMaterialRow';
import { MarketSaleEditor } from './MarketSaleEditor';
import { SolidarityStatus } from './SolidarityStatus';
import { useMarketInventory } from './useMarketInventory';

type Page = 'stock' | 'donations';

export function ModernMarketContent({ sideBySide }: { sideBySide: boolean }) {
  const id = useId();
  const [page, setPage] = useState<Page>('stock');
  const [selected, setSelected] = useState<GoodId | null>(null);
  const { goods, materials } = useMarketInventory();
  const compact = useCompactInterface();
  const openCodex = useUi((store) => store.openCodex);
  const editor = selected && <MarketSaleEditor key={selected} good={selected} close={() => setSelected(null)} />;
  const displayedGoods = selected && !sideBySide && !goods.includes(selected) ? [...goods, selected] : goods;
  return (
    <>
      <Tabs label={t('market.title')} idPrefix={id} panelId={id + '-panel'} selected={page} onSelect={(next) => {
        setPage(next);
        setSelected(null);
      }} tabs={[
        { id: 'stock', icon: 'market', label: t('market.tab.stock') },
        { id: 'donations', icon: 'medal', label: t('solidarity.title') },
      ]} />
      <div id={id + '-panel'} role="tabpanel" aria-labelledby={id + '-' + page}>
        {page === 'donations' ? <>
          <SolidarityStatus />
          <ul className="market-list">
            {goods.map((good) => <MarketGoodRow key={good} good={good} variant="donation" />)}
            {materials.map((material) => <MarketMaterialRow key={material} material={material} />)}
          </ul>
        </> : <div className="market-stocks" data-side-by-side={sideBySide && !compact && selected !== null}>
          {(!compact || !sideBySide || !selected) && <div>
            {displayedGoods.length === 0 && <p>{t('market.empty')}</p>}
            <ul className="market-list">
              {displayedGoods.map((good) => <MarketGoodRow key={good} good={good} variant="stock"
                onChoose={() => setSelected(good)} editor={!sideBySide && selected === good ? editor : undefined} />)}
            </ul>
          </div>}
          {sideBySide && editor}
        </div>}
        <ActionButton className="market-rules" onClick={() => openCodex(undefined, 'market')}>{t('codex.market.open')}</ActionButton>
      </div>
    </>
  );
}
