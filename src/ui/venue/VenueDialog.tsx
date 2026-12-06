import { useRegisterDialog } from '../common/useRegisterDialog';
import { useEffect } from 'react';
import { useStore } from 'zustand';
import { fixtureVenueOf, hasFloorEngine, hasServiceInterior, isHomeType } from '../../core';
import { prefsStore } from '../../i18n/prefsStore';
import { t } from '../../i18n/t';
import { sceneHandle } from '../../store/sceneHandle';
import { venueSceneHandle } from '../../store/venueSceneHandle';
import { venueStore } from '../../store/venueStore';
import { useGame } from '../common/hooks';
import { VenueCanvas } from './VenueCanvas';
import { InteriorMenus } from '../factory/InteriorMenus';
import { HomeMenus } from '../home/HomeMenus';
import { VenueMenus } from './VenueMenus';
import { VenueFixtureToolbar } from './VenueFixtureToolbar';
import { VenueRotateButtons } from './VenueRotateButtons';
import { ModernVenueLayout } from './ModernVenueLayout';
import { DemonstrationPrompt } from '../demonstrations/DemonstrationPrompt';

export function VenueDialog() {  useRegisterDialog();

  const venueId = useStore(venueStore, store => store.venueId);
  const venue = useGame(store => (venueId === null ? undefined : store.state.buildings.find(building => building.id === venueId)));
  const mode = useStore(prefsStore, (store) => store.interfaceMode);
  const modern = mode !== 'legacy';
  const open = venueId !== null && venue !== undefined;

  useEffect(() => {
    if (!open) return;
    sceneHandle.current?.setPaused(true);
    return () => sceneHandle.current?.setPaused(false);
  }, [open]);

  // Escape closes what is open, one thing at a time, then leaves the Venue.
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (modern && (event.defaultPrevented || (event.target instanceof Element && event.target.closest('[role="dialog"], [role="alertdialog"]')?.matches(':not(.venue-view)')))) return;
      const typing = event.target instanceof HTMLElement && (event.target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(event.target.tagName));
      if (event.key === 'q' && !typing) return venueSceneHandle.current?.rotate(-1);
      if (event.key === 'e' && !typing) return venueSceneHandle.current?.rotate(1);
      if (event.key !== 'Escape') return;
      const { movingId, placedId, selectedFixture, panel, stopMove, selectPlaced, selectFixture, closePanel, close } = venueStore.getState();
      if (movingId !== null) return stopMove();
      if (placedId !== null) return selectPlaced(null);
      if (selectedFixture) return selectFixture(null);
      if (panel) return closePanel();
      close();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, modern]);

  if (!open) return null;
  return (
    <div className={modern ? 'venue-view modern-venue' : 'venue-view'} role="dialog" aria-modal="true" aria-label={t('venue.manage')}>
      <VenueCanvas venueId={venueId} venueType={fixtureVenueOf(venue)} modern={modern} />
      {modern ? <ModernVenueLayout key={`layout-${venueId}`} venue={venue} mode={mode} /> : (
        <>
          <h2 className="venue-view__title">{t(`building.${venue.type}`)}</h2>
          {hasFloorEngine(venue) || hasServiceInterior(venue) ? <InteriorMenus factory={venue} /> : isHomeType(venue.type) ? <HomeMenus home={venue} /> : <VenueMenus venue={venue} />}
        </>
      )}
      <VenueFixtureToolbar venueId={venueId} />
      <VenueRotateButtons />
      <DemonstrationPrompt key={venueId} type={venue.type} />
    </div>
  );
}
