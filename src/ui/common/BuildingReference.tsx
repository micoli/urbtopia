import type { Building } from '../../core';
import { buildingNameWithType } from '../../i18n/buildingName';
import { CoordinatesLink } from './CoordinatesLink';
import { useGame } from './hooks';

interface BuildingReferenceProps {
  building: Building | undefined;
  id: number;
}

export function BuildingReference({ building, id }: BuildingReferenceProps) {
  const seed = useGame((store) => store.state.seed);
  if (!building) return <>#{id}</>;
  return <>{buildingNameWithType(seed, building)} · <CoordinatesLink x={building.x} y={building.y} /></>;
}
