import { designCostOf, housePlanTypeOf, type BuildingType } from '../../core';
import { t } from '../../i18n/t';
import { useGame, useUi } from '../common/hooks';
import { UrbsAmount } from '../common/UrbsAmount';
import { FlyoutItem } from '../layout/FlyoutItem';
import type { CatalogItem } from './ToolCatalog';

export function useHousePlanItems(): CatalogItem[] {
  const plans = useGame(store => store.state.housePlans);
  const chooseTool = useUi(store => store.chooseTool);
  return (plans ?? []).map(({ id, name, plan }) => {
    const design = { name, plan, planId: id };
    return {
      id: 'house-plan-' + id,
      label: name,
      cost: <UrbsAmount value={designCostOf(design)} />,
      onChoose: () => chooseTool({ kind: 'building', buildingType: housePlanTypeOf(plan) as BuildingType, design }),
    };
  });
}

export function HousePlanItems() {
  const items = useHousePlanItems();
  if (items.length === 0) return null;
  return (
    <>
      <h4 className="build-category">{t('architect.build.plans')}</h4>
      {items.map(item => <FlyoutItem key={item.id} {...item} />)}
    </>
  );
}
