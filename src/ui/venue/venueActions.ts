import { t } from '../../i18n/t';
import { hasProductionInterior, type Building, type BuildingType } from '../../core';
import { openBuildingCodexLazily } from '../codex/openCodexLazily';
import { gameStore } from '../../store/gameStore';
import type { VenuePanelId } from '../../store/venueStore';
import type { NavAction } from '../layout/useNavActions';
import type { IconName } from '../common/iconRegistry';

export function toggleInteriorBreaker(building: Building) {
  gameStore.getState().send({ type: 'SetInteriorBreaker', buildingId: building.id, off: !building.breakerOff });
}

export function interiorBreakerImage(building: Building): string {
  const kind = hasProductionInterior(building) ? 'industrial' : 'domestic';
  return `interior-${kind}-switch-${building.breakerOff ? 'off' : 'on'}.png`;
}

export function venueActionsOf(
  panel: VenuePanelId | null,
  toggle: (panel: VenuePanelId) => void,
  back: () => void,
  type?: BuildingType,
  kind: 'venue' | 'interior' | 'home' = 'venue',
): NavAction[] {
  const panelAction = (id: VenuePanelId, icon: IconName, label: string, image: string): NavAction => ({
    id,
    icon,
    label,
    image,
    pressed: panel === id,
    disabled: false,
    guided: false,
    onClick: () => toggle(id),
  });

  const build = panelAction('build', 'build', t('dock.build'), 'interior-build-place.png');
  const codex: NavAction = {
    id: 'codex',
    icon: 'book',
    label: t('codex.title'),
    image: 'codex.png',
    pressed: false,
    disabled: false,
    guided: false,
    onClick: () => void openBuildingCodexLazily(type),
  };
  const returnToCity: NavAction = {
    id: 'back',
    icon: 'undo',
    label: t('venue.menu.back'),
    image: 'interior-back-to-town.png',
    pressed: false,
    disabled: false,
    guided: false,
    onClick: back,
  };
  const withCommonActions = (...actions: NavAction[]): NavAction[] => [build, ...actions, codex, returnToCity];

  const parquet = panelAction('parquet', 'sparkles', t('home.interior.parquet'), 'interior-floor.png');
  const staff = panelAction('staff', 'citizens', t('venue.staff'), 'interior-employee.png');
  const management = panelAction('management', 'book', t('venue.management'), 'interior-management2.png');
  const events = panelAction('events', 'trophy', t('venue.events'), 'interior-trophy.png');
  const menu = panelAction('menu', 'book', t('venue.menu'), 'interior-restaurant-menu.png');
  const restaurantManagement = panelAction('takings', 'book', t('venue.management'), 'interior-management2.png');
  const takings = panelAction('takings', 'money', t('venue.takings'), 'interior-book.png');

  if (kind === 'home') return withCommonActions(parquet);
  if (kind === 'interior') return withCommonActions(staff, parquet, management);
  if (type === 'hotel' || type === 'arcade') return withCommonActions(staff, events, management);
  if (type === 'restaurant') return withCommonActions(staff, menu, events, restaurantManagement);

  return withCommonActions(staff, events, takings);
}
