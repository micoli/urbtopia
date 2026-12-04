import { t } from '../../../i18n/t';
import { prefsStore } from '../../../i18n/prefsStore';
import type { FriendCity } from '../../../showcase/types';
import { ActionButton } from '../../common/ActionButton';

interface FriendCityRowProps {
    city: FriendCity;
    busy: boolean;
    onVisit: () => void;
}

export function FriendCityRow({city, busy, onVisit}: FriendCityRowProps) {
    const date = new Date(city.publishedAt).toLocaleDateString(prefsStore.getState().language, {day: 'numeric', month: 'long', year: 'numeric'});
    return <li className="friends-row">
        <strong>{city.cityName}</strong>
        <span>{t('hall.citizens').replace('{N}', String(city.citizens))}</span>
        <time dateTime={new Date(city.publishedAt).toISOString()}>{t('friends.cities.copy').replace('{DATE}', date)}</time>
        <ActionButton variant="primary" disabled={busy} onClick={onVisit}>{t('hall.visit')}</ActionButton>
    </li>;
}
