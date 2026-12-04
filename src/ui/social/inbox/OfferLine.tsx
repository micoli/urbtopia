import { useState } from 'react';
import { t } from '../../../i18n/t';
import type { CityEntry } from '../../../persistence/cities';
import { isShort, type Shortfall } from '../../../social/offerShortfall';
import type { TradeOffer } from '../../../social/types';
import { ActionButton } from '../../common/ActionButton';
import { formatTimeLeft } from '../../common/formatDuration';
import { Note } from '../../common/Note';
import { AvatarImage } from '../AvatarImage';
import { LotSummary } from '../exchanges/LotSummary';
import { CityPicker } from './CityPicker';
import { cityLabel } from './cityLabel';
import { InboxItem } from './InboxItem';
import { ShortfallNote } from './ShortfallNote';

interface OfferLineProps {
    offer: TradeOffer;
    shortfall: Shortfall;
    now: number;
    cities: CityEntry[];
    openCityId: string;
    disabled: boolean;
    busy: boolean;
    focused: boolean;
    onAccept: (offer: TradeOffer) => void;
    onDecline: (offerId: string) => void;
    onSwitchCity: (offerId: string, cityId: string) => void;
}

export function OfferLine({offer, shortfall, now, cities, openCityId, disabled, busy, focused, onAccept, onDecline, onSwitchCity}: OfferLineProps) {
    const [picking, setPicking] = useState(false);
    const others = cities.filter(city => city.id !== openCityId);
    const price = offer.price === 0 ? t('exchanges.gift') : t('exchanges.price').replace('{P}', String(offer.price));
    const blocked = disabled || busy;
    return <InboxItem focused={focused}>
        <div className="exchange-offer-head">
            <span className="handle-label">
                <AvatarImage userId={offer.peerId} avatar={offer.peerAvatar}/>
                <strong>{t('exchanges.from').replace('{H}', offer.peerHandle)}</strong>
            </span>
            <span className="exchange-price">{price}</span>
        </div>
        <LotSummary lot={offer.lot}/>
        <Note tone="muted">{t('inbox.offer.expires').replace('{T}', formatTimeLeft(offer.expiresAt - now))} · {t('inbox.offer.city').replace('{C}', cityLabel(cities, openCityId))}</Note>
        <div className="exchange-offer-actions">
            <ActionButton variant="primary" disabled={blocked || isShort(shortfall)} onClick={() => onAccept(offer)}>{t('exchanges.accept')}</ActionButton>
            <ActionButton disabled={blocked} onClick={() => onDecline(offer.id)}>{t('exchanges.refuse')}</ActionButton>
            {others.length > 0 && !picking ? <ActionButton disabled={blocked} onClick={() => setPicking(true)}>{t('inbox.otherCity')}</ActionButton> : null}
        </div>
        <ShortfallNote shortfall={shortfall}/>
        {picking ? <CityPicker cities={others} disabled={blocked} onPick={cityId => onSwitchCity(offer.id, cityId)} onCancel={() => setPicking(false)}/> : null}
    </InboxItem>;
}
