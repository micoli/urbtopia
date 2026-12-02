import { hasAdministrativeInterior, hasProductionInterior, hasServiceInterior, isHomeType, type Building } from '../../core';
import { t } from '../../i18n/t';
import { BuildingIcon } from '../buildings/BuildingIcon';
import { UrbsStat } from '../common/UrbsStat';
import { InteriorStats } from '../factory/InteriorStats';
import { ServiceStats } from '../factory/ServiceStats';
import { HomeStats } from '../home/HomeStats';
import { TaxOfficeStats } from '../taxOffice/TaxOfficeStats';
import { VenueStats } from './VenueStats';

export function ModernVenueHud({ venue }: { venue: Building }) {
  const stats = hasServiceInterior(venue) ? <ServiceStats building={venue} showUrbs={false} />
    : hasAdministrativeInterior(venue) ? <TaxOfficeStats building={venue} showUrbs={false} />
    : hasProductionInterior(venue) ? <InteriorStats factory={venue} showUrbs={false} />
    : isHomeType(venue.type) ? <HomeStats home={venue} showUrbs={false} />
    : <VenueStats venue={venue} showUrbs={false} />;
  return (
    <header className="modern-city-hud modern-venue-hud">
      <div className="modern-city-hud__row">
        <BuildingIcon building={venue} />
        <h2 className="modern-city-hud__name">{t(`building.${venue.type}`)}</h2>
      </div>
      <div className="modern-city-hud__row modern-city-hud__row--metrics"><UrbsStat split /></div>
      <div className="modern-city-hud__row modern-venue-hud__local">{stats}</div>
    </header>
  );
}
