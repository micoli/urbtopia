import { t } from '../../i18n/t';
import { openBuildingCodexLazily } from '../codex/openCodexLazily';
import { gameStore } from '../../store/gameStore';
import type { VenuePanelId } from '../../store/venueStore';
import type { NavAction } from '../layout/useNavActions';
import type { Building, BuildingType } from '../../core';
import type { IconName } from '../common/iconRegistry';

export function toggleInteriorBreaker(building: Building) {
  gameStore.getState().send({ type: 'SetInteriorBreaker', buildingId: building.id, off: !building.breakerOff });
}

// The main menu of the interior of a Venue, with the same buttons as the main menu of the city.
export function venueActionsOf(panel: VenuePanelId | null, toggle: (panel: VenuePanelId) => void, back: () => void, type?: BuildingType, kind: 'venue' | 'interior' | 'home' = 'venue'): NavAction[] {
  const entry = (id: VenuePanelId, icon: IconName, label: string, image?: string): NavAction => ({
    id, icon, label, ...(image ? { image } : {}), pressed: panel === id, disabled: false, guided: false, onClick: () => toggle(id),
  });
  const staff = entry('staff', 'citizens', t('venue.staff'));
  const management = entry('management', 'book', t('venue.management'));
  const parquet = entry('parquet', 'sparkles', t('home.interior.parquet'));
  const contextual = kind === 'home' ? [parquet] : kind === 'interior' ? [staff, parquet, management] : [
    staff,
    ...(type === 'restaurant' ? [entry('menu', 'book', t('venue.menu'))] : []),
    entry('events', 'trophy', t('venue.events')),
    type === 'hotel' || type === 'arcade' ? management : type === 'restaurant'
      ? entry('takings', 'book', t('venue.management'))
      : entry('takings', 'money', t('venue.takings'), 'market.png'),
  ];
  return [
    entry('build', 'build', t('dock.build')),
    ...contextual,
    { id: 'codex', icon: 'book', image: 'codex.png', label: t('codex.title'), pressed: false, disabled: false, guided: false, onClick: () => void openBuildingCodexLazily(type) },
    { id: 'back', icon: 'undo', label: t('venue.menu.back'), pressed: false, disabled: false, guided: false, onClick: back },
  ];
}
