import { useStore } from 'zustand';
import { prefsStore } from '../../i18n/prefsStore';
import { buildingName } from '../../i18n/buildingName';
import { t } from '../../i18n/t';
import { buildingSelectionSummary } from '../buildings/buildingSelectionSummary';
import { BuildingIcon } from '../buildings/BuildingIcon';
import { useSelectedBuilding } from '../buildings/useSelectedBuilding';
import { useGame } from '../common/hooks';
import { Icon } from '../common/Icon';
import { MiniBar } from './MiniBar';

interface SelectionMiniBarProps {
  onExpand: () => void;
  showSummary?: boolean;
}

export function SelectionMiniBar({ onExpand, showSummary = false }: SelectionMiniBarProps) {
  const building = useSelectedBuilding();
  const language = useStore(prefsStore, (store) => store.language);
  const summary = useGame(({ state }) => showSummary && building ? buildingSelectionSummary(state, building, language) : undefined);
  const seed = useGame(({ state }) => state.seed);
  if (!building) return <MiniBar icon={<Icon name="map" />} title={t('access.title')} onExpand={onExpand} />;
  return <MiniBar icon={<BuildingIcon building={building} />} title={buildingName(seed, building)} subtitle={summary} onExpand={onExpand} />;
}
