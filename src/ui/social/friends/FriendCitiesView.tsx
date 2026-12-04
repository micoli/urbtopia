import { t } from '../../../i18n/t';
import type { FriendCitiesState, VisitFailure } from '../../../store/showcaseStore';
import { ActionButton } from '../../common/ActionButton';
import { Note } from '../../common/Note';
import { FriendCityRow } from './FriendCityRow';

interface FriendCitiesViewProps {
    list: FriendCitiesState;
    visitBusy: boolean;
    visitFailure: VisitFailure | null;
    onBack: () => void;
    onVisit: (cityId: string) => void;
}

export function FriendCitiesView({list, visitBusy, visitFailure, onBack, onVisit}: FriendCitiesViewProps) {
    return <section className="friends-list">
        <ActionButton onClick={onBack}>{t('friends.cities.back')}</ActionButton>
        <h4>{t('friends.cities.title').replace('{HANDLE}', list.handle)}</h4>
        {visitFailure ? <Note>{t(`visit.fail.${visitFailure}`)}</Note> : null}
        {list.status === 'loading' ? <p>{t('friends.cities.loading')}</p> : null}
        {list.status === 'offline' ? <Note>{t('friends.offline')}</Note> : null}
        {list.status === 'error' ? <Note>{t('friends.cities.error')}</Note> : null}
        {list.status === 'ready' && list.cities.length === 0 ? <Note tone="muted">{t('friends.cities.none')}</Note> : null}
        {list.cities.length > 0 ? <ul>
            {list.cities.map(city => <FriendCityRow key={city.cityId} city={city} busy={visitBusy} onVisit={() => onVisit(city.cityId)}/>)}
        </ul> : null}
    </section>;
}
