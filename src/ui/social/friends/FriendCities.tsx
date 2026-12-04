import { useShowcase } from '../../common/hooks';
import { FriendCitiesView } from './FriendCitiesView';

export function FriendCities() {
    const list = useShowcase(s => s.friendCities);
    const visit = useShowcase(s => s.visit);
    const actions = useShowcase(s => s.actions);
    if (!list || !actions) return null;
    return <FriendCitiesView list={list} visitBusy={visit.kind === 'loading'} visitFailure={visit.kind === 'failed' ? visit.reason : null}
                             onBack={actions.closeFriendCities} onVisit={cityId => void actions.visit(list.userId, cityId, 'friend')}/>;
}
