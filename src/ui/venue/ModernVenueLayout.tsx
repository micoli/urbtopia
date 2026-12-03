import { useRef } from 'react';
import { useStore } from 'zustand';
import { FIXTURES, conditionOf, fixtureFootprint, hasFloorEngine, hasProductionInterior, hasServiceInterior, isHomeType, isVenue, type Building } from '../../core';
import { prefsStore, type InterfaceMode } from '../../i18n/prefsStore';
import { t } from '../../i18n/t';
import { venueStore } from '../../store/venueStore';
import { PanelHeader } from '../common/PanelHeader';
import { ModernRadialMenu } from '../layout/ModernRadialMenu';
import { NavActionButton } from '../layout/NavActionButton';
import { NavIcon } from '../layout/NavIcon';
import { useCompactInterface } from '../layout/useCompactInterface';
import { ModernVenueHud } from './ModernVenueHud';
import { VenueCatalog } from './VenueCatalog';
import { VenueFixtureMiniBar } from './VenueFixtureMiniBar';
import { VenueFixturePanel } from './VenueFixturePanel';
import { VenuePanelContent } from './VenuePanelContent';
import { VenuePlacementHint } from './VenuePlacementHint';
import { interiorBreakerImage, toggleInteriorBreaker, venueActionsOf } from './venueActions';
import { useVenueFixtureExpansion } from './useVenueFixtureExpansion';
import { useVenueFraming } from './useVenueFraming';

interface ModernVenueLayoutProps {
  venue: Building;
  mode: Exclude<InterfaceMode, 'legacy'>;
}

export function ModernVenueLayout({ venue, mode }: ModernVenueLayoutProps) {
  const compact = useCompactInterface();
  const navigation = useStore(prefsStore, (store) => store.interfaceNavigation);
  const hand = useStore(prefsStore, (store) => store.interfaceHand);
  const primaryRef = useRef<HTMLElement>(null);
  const inspectorRef = useRef<HTMLElement>(null);
  const panel = useStore(venueStore, (store) => store.panel);
  const selectedFixture = useStore(venueStore, (store) => store.selectedFixture);
  const movingId = useStore(venueStore, (store) => store.movingId);
  const { fixture, open: fixtureOpen, expand } = useVenueFixtureExpansion(venue.id);
  const { togglePanel, closePanel, close } = venueStore.getState();
  const home = isHomeType(venue.type);
  const service = hasServiceInterior(venue);
  const kind = home ? 'home' : hasFloorEngine(venue) || service ? 'interior' : 'venue';
  const actions = venueActionsOf(panel, togglePanel, close, venue.type, kind);
  if (hasProductionInterior(venue) || isVenue(venue)) {
    actions.splice(-2, 0, {
      id: 'breaker', icon: 'power', image: interiorBreakerImage(venue), label: t('interior.breaker'), pressed: !venue.breakerOff, disabled: false, guided: false,
      onClick: () => toggleInteriorBreaker(venue),
    });
  }
  const panelAction = actions.find((action) => action.id === panel);
  const placing = selectedFixture !== null || movingId !== null;
  const showInspector = !!fixture && fixtureOpen && !placing;
  const showMini = !!fixture && !fixtureOpen && !placing;
  const sideBySide = mode === 'control-center' && !compact;
  const showPanel = !!panelAction && !placing && (!fixture || sideBySide);
  useVenueFraming(primaryRef, inspectorRef, compact, hand, movingId !== null, showPanel, showInspector);
  const footprint = fixture && fixtureFootprint(fixture.type, fixture.rotation);
  const summary = footprint && fixture
    ? (home || service || FIXTURES[fixture.type].partition ? footprint.width + ' × ' + footprint.depth : t('venue.condition') + ' · ' + Math.floor(conditionOf(fixture)) + ' %')
    : undefined;

  return (
    <>
      <ModernVenueHud venue={venue} />
      {navigation === 'rail' ? (
        <nav className="modern-rail modern-venue-rail" aria-label={t('interface.navigation')}>
          {actions.map((action) => <NavActionButton key={action.id} action={action} variant="dock" />)}
        </nav>
      ) : <ModernRadialMenu actions={actions} wheel={mode === 'belvedere'} />}
      {panelAction && (
        <aside ref={primaryRef} className="modern-venue-panel modern-venue-panel--primary" aria-label={panelAction.label} hidden={!showPanel} data-beside={(showInspector || showMini) && sideBySide}>
          <PanelHeader
            icon={<span className="modern-header-stamp" aria-hidden="true"><NavIcon action={panelAction} /></span>}
            title={panelAction.label}
            subtitle={panel === 'build' ? t('venue.catalog.subtitle') : t(`building.${venue.type}`)}
            onClose={closePanel}
          />
          {panel === 'build' ? <VenueCatalog venue={venue} /> : <div className="modern-venue-panel__body"><VenuePanelContent venue={venue} /></div>}
        </aside>
      )}
      {showInspector && (
        <aside ref={inspectorRef} className="modern-venue-panel modern-venue-panel--inspector" aria-label={t('venue.fixture.panel')} data-beside={showPanel && sideBySide}>
          <VenueFixturePanel key={fixture.id} venueId={venue.id} modern returnToPanel={!!panelAction && !showPanel} />
        </aside>
      )}
      {showMini && (
        <div className="modern-selection-mini modern-venue-mini window-surface">
          <VenueFixtureMiniBar fixtureType={fixture.type} subtitle={summary} onExpand={expand} />
        </div>
      )}
      <VenuePlacementHint modern />
    </>
  );
}
