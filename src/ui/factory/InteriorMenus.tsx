import { useStore } from 'zustand';
import { hasAdministrativeInterior, hasProductionInterior, hasServiceInterior, type Building } from '../../core';
import { venueStore } from '../../store/venueStore';
import { Dock } from '../layout/Dock';
import { venueActionsOf } from '../venue/venueActions';
import { VenueFlyout } from '../venue/VenueFlyout';
import { VenuePlacementHint } from '../venue/VenuePlacementHint';
import { VenueSidePanel } from '../venue/VenueSidePanel';
import { BreakerSwitch } from './BreakerSwitch';
import { InteriorStats } from './InteriorStats';
import { ServiceStats } from './ServiceStats';
import { TaxOfficeStats } from '../taxOffice/TaxOfficeStats';

interface InteriorMenusProps {
  factory: Building;
}

// The menus of a Factory interior: the build menu, the selected Fixture, and the way back to the city. An interior has no Takings or events.
export function InteriorMenus({ factory }: InteriorMenusProps) {
  const panel = useStore(venueStore, store => store.panel);
  const { togglePanel, close } = venueStore.getState();
  const actions = venueActionsOf(panel, togglePanel, close, factory.type, 'interior');
  return (
    <>
      <VenuePlacementHint />
      <Dock actions={actions} header={hasServiceInterior(factory) ? <ServiceStats building={factory} /> : hasAdministrativeInterior(factory) ? <TaxOfficeStats building={factory} /> : <InteriorStats factory={factory} />} bottomId="back">
        {hasProductionInterior(factory) ? <BreakerSwitch building={factory} /> : null}
      </Dock>
      <VenueFlyout venue={factory} />
      <VenueSidePanel venue={factory} />
    </>
  );
}
