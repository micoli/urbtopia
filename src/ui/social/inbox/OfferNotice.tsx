import { t } from '../../../i18n/t';
import { offerFate } from '../../../social/inbox';
import type { SocialState } from '../../../social/types';
import { Note } from '../../common/Note';

interface OfferNoticeProps {
    profile: SocialState;
    offerId: string;
    openCity: string;
}

export function OfferNotice({profile, offerId, openCity}: OfferNoticeProps) {
    const fate = offerFate(profile, offerId);
    if (fate === 'waiting') return null;
    return <div role="status"><Note tone="muted">{t(`inbox.fate.${fate}`).replace('{C}', openCity)}</Note></div>;
}
