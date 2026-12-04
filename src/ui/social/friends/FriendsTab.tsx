import { useShowcase, useSocial, useUi } from '../../common/hooks';
import { FriendCities } from './FriendCities';
import { FriendsPanel } from './FriendsPanel';

const noop = async () => {};
const NO_ACTIONS = {sendRequest: noop, accept: noop, refuse: noop, remove: noop, block: noop, openConversation: noop, closeConversation: noop, sendMessage: noop, refreshConversation: noop};

export function FriendsTab() {
    const status = useSocial(s => s.status);
    const profile = useSocial(s => s.profile);
    const search = useSocial(s => s.search);
    const actionFailure = useSocial(s => s.actionFailure);
    const conversation = useSocial(s => s.conversation);
    const actions = useSocial(s => s.actions);
    const startTrade = useUi(s => s.startTrade);
    const setTab = useUi(s => s.setSocialTab);
    const citiesOpen = useShowcase(s => s.friendCities !== null);
    const showcaseActions = useShowcase(s => s.actions);
    return <FriendsPanel status={status} profile={profile} search={search} actionFailure={actionFailure} conversation={conversation}
                         onOpenProfile={() => setTab('profile')} onTrade={startTrade} cities={citiesOpen ? <FriendCities/> : undefined}
                         onCities={showcaseActions ? friend => void showcaseActions.openFriendCities(friend.userId, friend.handle) : undefined} actions={actions ?? NO_ACTIONS}/>;
}
