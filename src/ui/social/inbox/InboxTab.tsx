import { useState } from 'react';
import { readRegistry } from '../../../persistence/cities';
import { openCityId, rawSaveStore } from '../../../persistence/instance';
import { liveCityLifecycle } from '../../../persistence/liveCityLifecycle';
import { saveInboxResume, takeInboxResume } from '../../../social/inboxResume';
import { offerShortfall } from '../../../social/offerShortfall';
import { useGame, useShowcase, useSocial, useUi } from '../../common/hooks';
import { InboxPanel } from './InboxPanel';

export function InboxTab() {
    const state = useGame(s => s.state);
    const status = useSocial(s => s.status);
    const profile = useSocial(s => s.profile);
    const groups = useSocial(s => s.groups);
    const unreachable = useSocial(s => s.unreachable);
    const busy = useSocial(s => s.tradeBusy);
    const failure = useSocial(s => s.tradeFailure);
    const focus = useSocial(s => s.inboxFocus);
    const answered = useSocial(s => s.inboxAnswered);
    const conversation = useSocial(s => s.conversation);
    const actions = useSocial(s => s.actions);
    const groupActions = useSocial(s => s.groupActions);
    const showcaseActions = useShowcase(s => s.actions);
    const setTab = useUi(s => s.setSocialTab);
    const [switchRefused, setSwitchRefused] = useState(false);

    const switchCity = (offerId: string, cityId: string) => {
        saveInboxResume(sessionStorage, offerId);
        if (liveCityLifecycle.open(cityId).ok) return;
        takeInboxResume(sessionStorage);
        setSwitchRefused(true);
    };

    return <InboxPanel status={status} profile={profile} groups={groups} offline={unreachable} busy={busy} failure={failure} now={Date.now()}
                       cities={readRegistry(rawSaveStore)?.cities ?? []} openCityId={openCityId()} focus={focus} answered={answered} switchRefused={switchRefused}
                       shortfallOf={(lot, price) => offerShortfall(state, lot, price)}
                       onAccept={offer => void actions?.acceptTradeOffer(offer)}
                       onDecline={offerId => void actions?.declineTradeOffer(offerId)}
                       onSwitchCity={switchCity}
                       onOpenExchanges={() => setTab('exchanges')}
                       onOpenRequests={() => {
                           if (conversation) void actions?.closeConversation();
                           showcaseActions?.closeFriendCities();
                           setTab('friends');
                       }}
                       onOpenConversation={(userId, handle) => {
                           setTab('friends');
                           void actions?.openConversation(userId, handle);
                       }}
                       onOpenGroup={groupId => {
                           setTab('groups');
                           void groupActions?.open(groupId);
                       }}/>;
}
