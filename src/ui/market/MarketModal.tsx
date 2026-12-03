import { useCallback } from 'react';
import { useStore } from 'zustand';
import { prefsStore } from '../../i18n/prefsStore';
import { ModernMarketContent } from './ModernMarketContent';
import { t } from '../../i18n/t';
import { useModalFocus } from '../stats/management/useModalFocus';
import { useBackdropClose } from '../common/useBackdropClose';
import { pendingChallengesCount } from '../../challenges/pendingCount';
import { useChallenges, useGame, useUi } from '../common/hooks';
import { PanelHeader } from '../common/PanelHeader';
import { NavIcon } from '../layout/NavIcon';
import { useDisplayCityName } from '../layout/useDisplayCityName';
import { EventsContent } from './EventsContent';
import { MarketContent } from './MarketContent';
import { MarketTabs } from './MarketTabs';
import { OpenAnnualEvents } from './OpenAnnualEvents';

function MarketModalDialog() {
  const mode = useStore(prefsStore, (store) => store.interfaceMode);
  const open = useUi((store) => store.marketOpen);
  const toggle = useUi((store) => store.toggleMarket);
  const tab = useUi((store) => store.marketTab);
  const setTab = useUi((store) => store.setMarketTab);
  const state = useGame((store) => store.state);
  const cityName = useDisplayCityName();
  const snapshot = useChallenges((store) => store.snapshot);
  const seen = useChallenges((store) => store.seen);
  const eventsPending = pendingChallengesCount(state, snapshot, seen);
  const close = useCallback(() => toggle(), [toggle]);
  const dialog = useModalFocus(open, close);
  const backdrop = useBackdropClose(close);
  const modern = mode !== 'legacy';
  const eventWindow = modern && tab === 'events';
  const marketTitle = modern ? 'market.title' : 'dock.market';
  const title = t(eventWindow ? 'market.tab.events' : marketTitle);
  const subtitle = modern ? t(eventWindow ? 'market.eventsSubtitle' : 'market.stockSubtitle').replace('{city}', () => cityName) : undefined;
  const icon = modern && <span className="modern-header-stamp" aria-hidden="true">
    <NavIcon action={eventWindow ? { icon: 'calendar' } : { icon: 'market', image: 'market.png' }} />
  </span>;
  if (!open) return null;
  return (
    <div className="dialog-backdrop window-backdrop market-window-backdrop" {...backdrop}>
      <div className="dialog market-dialog window-surface" ref={dialog} tabIndex={-1} role="dialog" aria-modal="true" aria-label={title}>
        <PanelHeader icon={icon} title={title} subtitle={subtitle} onClose={close} />
        {modern ? (
          eventWindow ? <div className="market-activities"><EventsContent modern annualEvents={<OpenAnnualEvents />} /></div>
            : <ModernMarketContent sideBySide={mode === 'control-center'} />
        ) : <>
          <MarketTabs tab={tab} eventsPending={tab === 'events' ? 0 : eventsPending} onSelect={setTab} />
          <div id="market-panel" role="tabpanel" aria-labelledby={'market-tab-' + tab}>
            {tab === 'events' ? <EventsContent /> : <MarketContent />}
          </div>
        </>}
      </div>
    </div>
  );
}

export function MarketModal() {
  const open = useUi((store) => store.marketOpen);
  return open ? <MarketModalDialog /> : null;
}
