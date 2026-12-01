import { WATER } from '../../core';
import { t } from '../../i18n/t';
import { FlyoutItem } from '../layout/FlyoutItem';
import { useUi } from '../common/hooks';
import { UrbsAmount } from '../common/UrbsAmount';
import type { CatalogItem } from './ToolCatalog';

export function useWaterItem(): CatalogItem {
  const chooseTool = useUi((store) => store.chooseTool);
  const openCodex = useUi((store) => store.openCodex);
  return {
    id: 'lay-water',
    icon: 'lac.png',
    codexId: 'water',
    onInfo: () => openCodex('water'),
    label: t('water.lay'),
    cost: <UrbsAmount value={WATER.tileCost} />,
    onChoose: () => chooseTool({ kind: 'brush', action: 'layWater', tiles: [] }),
  };
}

export function WaterTools() {
  const item = useWaterItem();
  return <FlyoutItem {...item} />;
}
