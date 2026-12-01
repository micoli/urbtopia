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
import type { UiStore } from '../../store/uiStore';
import type { CatalogItem } from './ToolCatalog';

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

export function buildTypeCatalogItem(
  state: GameState,
  { type, homeColor, preview }: BuildTypeItemProps,
  { chooseTool, openCodex }: Pick<UiStore, 'chooseTool' | 'openCodex'>,
): CatalogItem {
  const guide = guideOf(state.tutorial);
  const phases = constructionPhasesOf(type);
  const tool = { kind: 'building' as const, buildingType: type, ...(isHomeType(type) ? { colorVariant: homeColor } : {}) };
  return {
    id: type,
    label: t(`building.${type}`),
    labelTone: phases ? 'gold' : undefined,
    badge: badgeOf(state, type),
    disabled: buildLimitReached(state, type),
    cost: <UrbsAmount value={nextCopyCost(state, type)} />,
    guided: guide.buildings.includes(type),
    onChoose: () => chooseTool(tool),
    onChooseRepeat: () => chooseTool({ ...tool, repeat: true }),
    codexId: type,
    choiceId: type,
    preview,
    onInfo: () => openCodex(type),
    detail: phases && <ConstructionRequirements phases={phases} />,
  };
}

export function BuildTypeItem(props: BuildTypeItemProps) {
  const state = useGame(store => store.state);
  const chooseTool = useUi(store => store.chooseTool);
  const openCodex = useUi(store => store.openCodex);
  const { detail, ...item } = buildTypeCatalogItem(state, props, { chooseTool, openCodex });
  return <><FlyoutItem {...item} />{detail}</>;
}
