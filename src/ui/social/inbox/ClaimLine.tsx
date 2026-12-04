import { t } from '../../../i18n/t';
import type { CityEntry } from '../../../persistence/cities';
import { claimDeadlineOf } from '../../../social/inbox';
import type { StorageShortfall } from '../../../social/offerShortfall';
import type { TradeOffer } from '../../../social/types';
import { ActionButton } from '../../common/ActionButton';
import { formatTimeLeft } from '../../common/formatDuration';
import { Note } from '../../common/Note';
import { LotSummary } from '../exchanges/LotSummary';
import { cityLabel } from './cityLabel';
import { InboxItem } from './InboxItem';
import { ShortfallNote } from './ShortfallNote';

interface ClaimLineProps {
    offer: TradeOffer;
    elsewhere: boolean;
    storage: StorageShortfall[];
    now: number;
    cities: CityEntry[];
    disabled: boolean;
    focused: boolean;
    onOpenExchanges: () => void;
    onSwitchCity: (offerId: string, cityId: string) => void;
}

export function ClaimLine({offer, elsewhere, storage, now, cities, disabled, focused, onOpenExchanges, onSwitchCity}: ClaimLineProps) {
    const city = cityLabel(cities, offer.cityId);
    const deadline = claimDeadlineOf(offer);
    const lot = offer.claimable.includes('lot');
    return <InboxItem focused={focused}>
        <strong>{elsewhere ? t('inbox.claim.elsewhere').replace('{C}', city) : t(lot ? 'inbox.claim.lot' : 'inbox.claim.payment').replace('{H}', offer.peerHandle)}</strong>
        {lot ? <LotSummary lot={offer.lot}/> : <span className="exchange-price">{t('exchanges.price').replace('{P}', String(offer.price))}</span>}
        {deadline === null ? null : <Note tone="muted">{t('inbox.claim.deadline').replace('{T}', formatTimeLeft(deadline - now))}</Note>}
        {!elsewhere && lot ? <ShortfallNote shortfall={{locked: false, storage, urbs: 0}}/> : null}
        <div className="exchange-offer-actions">
            {elsewhere && offer.cityId
                ? <ActionButton variant="primary" disabled={disabled} onClick={() => onSwitchCity(offer.id, offer.cityId as string)}>{t('inbox.openCity').replace('{C}', city)}</ActionButton>
                : <ActionButton disabled={disabled} onClick={onOpenExchanges}>{t('inbox.claim.open')}</ActionButton>}
        </div>
    </InboxItem>;
}
