import { GOODS, MATERIALS, donationValue, type GoodId, type MaterialId } from '../../core';
import { useGame } from '../common/hooks';

export function useMarketInventory() {
  const storage = useGame((store) => store.state.storage);
  const goods = (Object.keys(GOODS) as GoodId[]).filter((good) => (storage.goods[good] ?? 0) > 0);
  const materials = (Object.keys(MATERIALS) as MaterialId[]).filter((material) => donationValue(material, storage.materials[material] ?? 0) > 0);
  return { goods, materials };
}
