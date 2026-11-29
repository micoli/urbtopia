import type { ReactNode } from 'react';
import { attractionPowerOf, cityAttractiveness, gatheringCapacityOf, isArenaType, isAttractionType, isHomeType, isRepeatable, isStandsType, maxCopies, nextCopyCost, ownedCopies, buildLimitReached, seatsOfStands, type BuildingType, type ColorVariant, type GameState } from '../../core';
import { t } from '../../i18n/t';
import { Icon } from '../common/Icon';
import { FlyoutItem } from '../layout/FlyoutItem';
import { useGame, useUi } from '../common/hooks';
import { UrbsAmount } from '../common/UrbsAmount';
import { constructionPhasesOf } from '../../core/buildings/construction';
import { ConstructionRequirements } from './ConstructionRequirements';
import { guideOf } from '../tutorial/tutorialGuide';

interface BuildTypeItemProps {
  type: BuildingType;
  homeColor: ColorVariant;
  preview: string | undefined;
}

function badgeOf(state: GameState, type: BuildingType): ReactNode {
  if (isRepeatable(type) || constructionPhasesOf(type)) return `${ownedCopies(state, type)}/${maxCopies(type)}`;
  if (isAttractionType(type)) return <span title={t('attraction.tourists')}><Icon name="ticket" /> +{Math.round(attractionPowerOf({ type, tier: 1 }) * cityAttractiveness(state))}</span>;
  if (isStandsType(type)) return <span title={t('attraction.seats')}><Icon name="ticket" /> {seatsOfStands(type)}</span>;
  if (isArenaType(type)) return <span title={t('attraction.seats')}><Icon name="ticket" /> {gatheringCapacityOf({ type, tier: 1 })}</span>;
  return undefined;
}

export function BuildTypeItem({ type, homeColor, preview }: BuildTypeItemProps) {
  const state = useGame(store => store.state);
  const chooseTool = useUi(store => store.chooseTool);
  const openCodex = useUi(store => store.openCodex);
  const guide = guideOf(state.tutorial);
  const phases = constructionPhasesOf(type);
  return (
    <>
    <FlyoutItem
      label={t(`building.${type}`)}
      labelTone={phases ? 'gold' : undefined}
      badge={badgeOf(state, type)}
      disabled={buildLimitReached(state, type)}
      cost={<UrbsAmount value={nextCopyCost(state, type)} />}
      guided={guide.buildings.includes(type)}
      onChoose={() => chooseTool({ kind: 'building', buildingType: type, ...(isHomeType(type) ? { colorVariant: homeColor } : {}) })}
      onChooseRepeat={() => chooseTool({ kind: 'building', buildingType: type, repeat: true, ...(isHomeType(type) ? { colorVariant: homeColor } : {}) })}
      codexId={type}
      choiceId={type}
      preview={preview}
      onInfo={() => openCodex(type)}
    />
    {phases && <ConstructionRequirements phases={phases} />}
    </>
  );
}
