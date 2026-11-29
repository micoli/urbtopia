import { hasCounter } from './counterSlots';
import { BUILDING_ENTRIES, definitionOf, tiersOf } from '../buildings/buildingDefinitions';
import type { ShopType } from '../buildings/buildingTypes.generated';
import type { Building } from '../engine/state';
import { interiorBonusOfBuilding } from '../factory/interiorBonus';
import { SHOP, SLOT_PRICES } from './economy';
import { PACK_IDS, GOODS, type GoodId, type ItemId } from './items';

export const SHOP_TYPES: readonly ShopType[] = BUILDING_ENTRIES.filter(({ kind }) => kind === 'shop').map(({ id }) => id as ShopType);

export const sellsInParallel = (type: Building['type']): boolean => definitionOf(type).parallelSales === true;

export const isShopType = (type: string): type is ShopType => (SHOP_TYPES as readonly string[]).includes(type);

const counterOf = (type: string) => BUILDING_ENTRIES.find(({ id }) => id === type)?.counter;

export { hasCounter, stackCountOf } from './counterSlots';

export const sellsGoods = (type: string): boolean => isShopType(type) || hasCounter(type);

type ShopGoodCategory = NonNullable<ReturnType<typeof definitionOf>['goodCategory']>;

type ShopBuilding = Pick<Building, 'type' | 'tier'> & Partial<Pick<Building, 'interior'>>;

export interface ShopTier {
  maxSlots: number;
  sells: readonly GoodId[];
  saleIntervalFactor: number;
  jobs: number;
}

export function shopTierOf(building: ShopBuilding): ShopTier {
  const tiers = tiersOf(building.type as ShopType);
  const { maxSlots, sells, saleIntervalFactor, jobs } = tiers[building.tier - 1] ?? tiers[0]!;
  return { maxSlots: maxSlots!, sells: sells as GoodId[], saleIntervalFactor: saleIntervalFactor!, jobs: jobs! };
}

// The seller of a Bakery sells faster over its Counter, in proportion to what its linked display counters add.
export const saleIntervalOf = (building: ShopBuilding, good?: ItemId | null): number =>
  (SHOP.saleIntervalMs * (counterOf(building.type)?.saleIntervalFactor ?? shopTierOf(building).saleIntervalFactor)) / (1 + (interiorBonusOfBuilding({ type: building.type, tier: building.tier, interior: building.interior }, good ?? undefined).sales ?? 0));

// Packed Crops are Food Goods, always sold by a Shop that sells Food.
export function sellableGoodsOf(building: ShopBuilding): readonly GoodId[] {
  const counter = counterOf(building.type);
  if (counter) return counter.sells as GoodId[];
  const { goodCategory } = definitionOf(building.type as ShopType);
  const packs = goodCategory === 'food' || goodCategory === 'all' ? PACK_IDS : [];
  return [...shopTierOf(building).sells, ...packs];
}

export const goodCategoryOf = (building: ShopBuilding): ShopGoodCategory => definitionOf(building.type as ShopType).goodCategory!;

// The base Goods the next Tier adds to those the Shop already sells.
export function newGoodsAtNextTier(building: ShopBuilding): readonly GoodId[] {
  const next = tiersOf(building.type as ShopType)[building.tier];
  if (!next) return [];
  const current = shopTierOf(building).sells;
  return (next.sells as GoodId[]).filter((good) => !current.includes(good));
}

export const canSell = (building: ShopBuilding, good: GoodId): boolean => Object.hasOwn(GOODS, good) && sellableGoodsOf(building).includes(good);

export function slotPriceOf(building: ShopBuilding, slotNumber: number): number {
  const price = SLOT_PRICES[slotNumber] ?? 0;
  return Math.round(price * (definitionOf(building.type as ShopType).slotPriceFactor ?? 1));
}
