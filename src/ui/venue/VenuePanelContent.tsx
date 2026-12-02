import { useStore } from 'zustand';
import { fixtureVenueOf, isVenue, venueRankOf, type Building } from '../../core';
import { venueStore } from '../../store/venueStore';
import { InteriorManagement } from '../factory/InteriorManagement';
import { InteriorStaff } from '../factory/InteriorStaff';
import { InteriorParquet } from './InteriorParquet';
import { VenueBuildMenu } from './VenueBuildMenu';
import { VenueEvents } from './VenueEvents';
import { VenueMenu } from './VenueMenu';
import { VenueStaff } from './VenueStaff';
import { VenueTakings } from './VenueTakings';
import {UpgradeSection} from "../common/UpgradeSection.tsx";

interface VenuePanelContentProps {
  venue: Building;
}

// What the panel opened from the main menu shows. The Management of a Hotel or an Arcade is where its Takings are.
export function VenuePanelContent({ venue }: VenuePanelContentProps) {
  const panel = useStore(venueStore, store => store.panel);
  if (panel === 'build') return <VenueBuildMenu tier={venue.tier} rank={isVenue(venue) ? venueRankOf(venue) : 1} venueType={fixtureVenueOf(venue)} building={venue} />;
  if (panel === 'staff') return isVenue(venue) ? <VenueStaff venueId={venue.id} /> : <InteriorStaff factory={venue} />;
  if (panel === 'parquet') return <InteriorParquet building={venue} />;
  if (panel === 'management' && !isVenue(venue)) return <InteriorManagement factory={venue} />;
  if (panel === 'menu') return <VenueMenu venueId={venue.id} />;
  if (panel === 'events') return <VenueEvents venueId={venue.id} />;
  if (panel === 'takings' || panel === 'management') return <>
    <VenueTakings building={venue} editable />
    <UpgradeSection building={venue}/>
  </>;
  return null;
}
