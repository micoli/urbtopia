import { useStore } from 'zustand';
import { fixtureWallOf, FIXTURES } from '../../core';
import { t } from '../../i18n/t';
import { venueStore } from '../../store/venueStore';
import { ActionButton } from '../common/ActionButton';
import { UrbsAmount } from '../common/UrbsAmount';
import { useGame } from '../common/hooks';

// A reminder, while an item is being placed and the menu is closed: what to do and how to cancel.
export function VenuePlacementHint({ modern = false }: { modern?: boolean }) {
  const selected = useStore(venueStore, store => store.selectedFixture);
  const moving = useStore(venueStore, store => store.movingId);
  const venueId = useStore(venueStore, store => store.venueId);
  const movingType = useGame(store => {
    const building = store.state.buildings.find(candidate => candidate.id === venueId);
    return (building?.interior?.fixtures ?? building?.venue?.fixtures)?.find(fixture => fixture.id === moving)?.type;
  });
  const type = selected ?? movingType;
  const wall = type ? fixtureWallOf(type) : undefined;
  if (!selected && moving === null) return null;
  const cancel = () => moving !== null ? venueStore.getState().stopMove() : venueStore.getState().selectFixture(null);
  if (modern) return (
    <div className="venue-hint modern-venue-hint">
      <div role="status">
        {type && <strong>{t(`venue.fixture.${type}`)}{selected && <> · <UrbsAmount value={FIXTURES[selected].price} /></>}</strong>}
        <span>{t(moving !== null ? 'venue.moveHint' : 'venue.placeHint')}</span>
        {wall && <span className="venue-hint__constraint">{t(`venue.placeWall.${wall}`)}</span>}
      </div>
      <ActionButton size="xs" onClick={cancel}>{t('venue.cancel')}</ActionButton>
    </div>
  );
  return (
    <p className="venue-hint" role="status">
      <span>
        {selected ? `${t(`venue.fixture.${selected}`)} · ${FIXTURES[selected].price} ` : ''}
        {moving !== null ? t('venue.moveHint') : t('venue.placeHint')}
        {wall ? <span className="venue-hint__constraint">{t(`venue.placeWall.${wall}`)}</span> : null}
      </span>
      {' '}
      <ActionButton size="xs" onClick={cancel}>{t('venue.cancel')}</ActionButton>
    </p>
  );
}
