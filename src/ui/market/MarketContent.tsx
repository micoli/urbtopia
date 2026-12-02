import { t } from '../../i18n/t';
import { useUi } from '../common/hooks';
import { ActionButton } from '../common/ActionButton';
import { MarketGoodRow } from './MarketGoodRow';
import { MarketMaterialRow } from './MarketMaterialRow';
import { SolidarityStatus } from './SolidarityStatus';
import { useMarketInventory } from './useMarketInventory';

export function MarketContent() {
  const { goods, materials } = useMarketInventory();
  const openCodex = useUi((store) => store.openCodex);

  return (
    <>
      <SolidarityStatus />
      {goods.length === 0 && materials.length === 0 ? <p>{t('market.empty')}</p> : null}
      <ul className="market-list">
        {goods.map(good => <MarketGoodRow key={good} good={good} />)}
        {materials.map(material => <MarketMaterialRow key={material} material={material} />)}
      </ul>
      <ActionButton className="market-rules" onClick={() => openCodex(undefined, 'market')}>{t('codex.market.open')}</ActionButton>
    </>
  );
}
