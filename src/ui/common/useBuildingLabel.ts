import type { BuildingType } from '../../core';
import { buildingLabel } from '../../i18n/placeLabel';
import { t } from '../../i18n/t';
import { useGame } from './hooks';

// Names a building from what a list knows about it, even when it has just been removed.
export function useBuildingLabel(): (id: number, type: BuildingType) => string {
  const state = useGame((store) => store.state);
  return (id, type) => {
    const building = state.buildings.find((candidate) => candidate.id === id);
    return building ? buildingLabel(state, building) : t(`building.${type}`);
  };
}
