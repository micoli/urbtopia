import { FIELD_COST, fieldCap } from '../../core';
import { t } from '../../i18n/t';
import type { Tool } from '../../tools/tools';
import { FlyoutItem } from '../layout/FlyoutItem';
import { useGame, useUi } from '../common/hooks';
import { UrbsAmount } from '../common/UrbsAmount';
import type { CatalogItem } from './ToolCatalog';

export function useFieldItems(): CatalogItem[] {
  const hasFarm = useGame((store) => store.state.buildings.some((building) => building.type === 'farm'));
  const canLay = useGame((store) => store.state.fields.length < fieldCap(store.state));
  const hasFields = useGame((store) => store.state.fields.length > 0);
  const selectedCrop = useUi((store) => store.selectedCrop);
  const chooseTool = useUi((store) => store.chooseTool);
  if (!hasFarm) return [];
  const brush = (action: 'layField' | 'removeField'): Tool => ({ kind: 'brush', action, tiles: [] });
  const items: CatalogItem[] = [];
  if (canLay) items.push({ id: 'lay-fields', label: t('farm.layFields'), cost: <UrbsAmount value={FIELD_COST} />, onChoose: () => chooseTool(brush('layField')) });
  if (hasFields) items.push({ id: 'remove-fields', label: t('farm.removeFields'), onChoose: () => chooseTool(brush('removeField')) });
  if (selectedCrop) items.push({
    id: 'plant-' + selectedCrop,
    label: `${t('farm.plant')} · ${t(`item.${selectedCrop}`)}`,
    onChoose: () => chooseTool({ kind: 'brush', action: 'plant', crop: selectedCrop, tiles: [] }),
  });
  return items;
}

export function FieldTools() {
  return useFieldItems().map(item => <FlyoutItem key={item.id} {...item} />);
}
