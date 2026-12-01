import { useCallback } from 'react';
import { OpenAnnualEvents } from './OpenAnnualEvents';
import { useStore } from 'zustand';
import { prefsStore } from '../../i18n/prefsStore';
import { ModernMarketContent } from './ModernMarketContent';
import { t } from '../../i18n/t';
import { useModalFocus } from '../stats/management/useModalFocus';
import { useBackdropClose } from '../common/useBackdropClose';
import { pendingChallengesCount } from '../../challenges/pendingCount';
import { useChallenges, useGame, useUi } from '../common/hooks';
import { PanelHeader } from '../common/PanelHeader';
import { EventsContent } from './EventsContent';
import { MarketContent } from './MarketContent';
import { MarketTabs } from './MarketTabs';

function MarketModalDialog() {
  const mode = useStore(prefsStore, (store) => store.interfaceMode);
  const open = useUi((store) => store.marketOpen);
  const toggle = useUi((store) => store.toggleMarket);
  const tab = useUi((store) => store.marketTab);
  const setTab = useUi((store) => store.setMarketTab);
  const state = useGame((store) => store.state);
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
  if (!open) return null;
  return (
    <div className="dialog-backdrop window-backdrop market-window-backdrop" {...backdrop}>
      <div className="dialog market-dialog" ref={dialog} tabIndex={-1} role="dialog" aria-modal="true" aria-label={title}>
        <PanelHeader title={title} onClose={close} />
        {modern ? (
          eventWindow ? <><EventsContent /><OpenAnnualEvents /></>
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
