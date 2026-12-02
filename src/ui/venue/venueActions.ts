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

export function venueActionsOf(panel: VenuePanelId | null, toggle: (panel: VenuePanelId) => void, back: () => void, type?: BuildingType, kind: 'venue' | 'interior' | 'home' = 'venue'): NavAction[] {
  const entry = (id: VenuePanelId, icon: IconName, label: string, image: string): NavAction => ({
    id, icon, label, image, pressed: panel === id, disabled: false, guided: false, onClick: () => toggle(id),
  });
  const staff = entry('staff', 'citizens', t('venue.staff'), 'interior-employee.png');
  const managementImage = kind === 'interior' ? 'interior-management.png' : 'interior-management2.png';
  const management = entry('management', 'book', t('venue.management'), managementImage);
  const parquet = entry('parquet', 'sparkles', t('home.interior.parquet'), 'interior-floor.png');
  const contextual = kind === 'home' ? [parquet] : kind === 'interior' ? [staff, parquet, management] : [
    staff,
    ...(type === 'restaurant' ? [entry('menu', 'book', t('venue.menu'), 'interior-restaurant-menu.png')] : []),
    entry('events', 'trophy', t('venue.events'), 'interior-trophy.png'),
    type === 'hotel' || type === 'arcade' ? management : type === 'restaurant'
      ? entry('takings', 'book', t('venue.management'), managementImage)
      : entry('takings', 'money', t('venue.takings'), 'interior-book.png'),
  ];
  return [
    entry('build', 'build', t('dock.build'), 'interior-build-place.png'),
    ...contextual,
    { id: 'codex', icon: 'book', image: 'codex.png', label: t('codex.title'), pressed: false, disabled: false, guided: false, onClick: () => void openBuildingCodexLazily(type) },
    { id: 'back', icon: 'undo', image: 'interior-back-to-town.png', label: t('venue.menu.back'), pressed: false, disabled: false, guided: false, onClick: back },
  ];
}
