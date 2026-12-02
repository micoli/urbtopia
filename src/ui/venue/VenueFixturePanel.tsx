import { useStore } from 'zustand';
import { fixtureFootprint } from '../../core';
import { t } from '../../i18n/t';
import { venueStore } from '../../store/venueStore';
import { PanelHeader } from '../common/PanelHeader';
import { fixturePageIdOf } from '../../codex/fixturePages';
import { CodexLinkButton } from '../buildings/CodexLinkButton';
import { useGame, useUi } from '../common/hooks';
import { VenueFixtureActions } from './VenueFixtureActions';
import { VenueFixtureThumbnail } from './VenueFixtureThumbnail';
import {PanelSection} from "../buildings/PanelSection.tsx";

interface VenueFixturePanelProps {
  venueId: number;
  modern?: boolean;
  returnToPanel?: boolean;
}

// Shown only while a Fixture of the interior is selected, as the panel of a building is in the city.
export function useVenueFixtureSelected(venueId: number): boolean {
  const placedId = useStore(venueStore, store => store.placedId);
  const movingId = useStore(venueStore, store => store.movingId);
  return useGame(store => {
    const building = store.state.buildings.find(candidate => candidate.id === venueId);
    return Boolean((building?.venue?.fixtures ?? building?.interior?.fixtures)?.some(fixture => fixture.id === (movingId ?? placedId)));
  });
}

export function VenueFixturePanel({ venueId, modern = false, returnToPanel = false }: VenueFixturePanelProps) {
  const selectPlaced = useStore(venueStore, store => store.selectPlaced);
  const stopMove = useStore(venueStore, store => store.stopMove);
  const placedId = useStore(venueStore, store => store.placedId);
  const movingId = useStore(venueStore, store => store.movingId);
  const openCodex = useUi(store => store.openCodex);
  const fixture = useGame(store => {
    const building = store.state.buildings.find(candidate => candidate.id === venueId);
    return (building?.venue?.fixtures ?? building?.interior?.fixtures)?.find(candidate => candidate.id === (movingId ?? placedId));
  });
  const name = fixture ? t(`venue.fixture.${fixture.type}`) : t('venue.fixture.panel');
  const footprint = fixture ? fixtureFootprint(fixture.type, fixture.rotation) : null;
  const body = (
    <>
      <VenueFixtureActions venueId={venueId} modern={modern} />
      {fixture && (
        <PanelSection id={modern ? 'help' : 'usage'} title={t('panel.section.help')} presentation={modern ? 'heading' : 'accordion'}>
          <CodexLinkButton title={name} onOpen={() => openCodex(undefined, 'fixtures', fixturePageIdOf(fixture.type))} />
        </PanelSection>
      )}
    </>
  );
  return (
    <>
      <PanelHeader
        title={modern ? name : t('venue.fixture.panel')}
        subtitle={modern && footprint ? t('venue.fixture.panel') + ' · ' + footprint.width + ' × ' + footprint.depth : undefined}
        icon={modern && fixture ? <span className="modern-header-stamp"><VenueFixtureThumbnail id={fixture.type} /></span> : undefined}
        backLabel={returnToPanel ? t('venue.fixture.return') : undefined}
        onClose={() => { stopMove(); selectPlaced(null); }}
        debugNode={fixture}
      />
      {modern ? <div className="modern-venue-panel__body">{body}</div> : body}
    </>
  );
}
