import { useStore } from 'zustand';
import type { Building } from '../../core';
import { venueStore } from '../../store/venueStore';
import { Dock } from '../layout/Dock';
import { venueActionsOf } from '../venue/venueActions';
import { VenueFlyout } from '../venue/VenueFlyout';
import { VenuePlacementHint } from '../venue/VenuePlacementHint';
import { VenueSidePanel } from '../venue/VenueSidePanel';
import { HomeStats } from './HomeStats';

interface HomeMenusProps {
  home: Building;
}

// The menus of a Home interior: the build menu, the selected Fixture and the way back to the city. A Home has no Staff, Takings or events.
export function HomeMenus({ home }: HomeMenusProps) {
  const panel = useStore(venueStore, store => store.panel);
  const { togglePanel, close } = venueStore.getState();
  const actions = venueActionsOf(panel, togglePanel, close, home.type, 'home');
  return (
    <>
      <VenuePlacementHint />
      <Dock actions={actions} header={<HomeStats home={home} />} bottomId="back" />
      <VenueFlyout venue={home} />
      <VenueSidePanel venue={home} />
    </>
  );
}
