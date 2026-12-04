import { t } from '../../../i18n/t';
import type { TradeLine } from '../../../core';
import type { CityEntry } from '../../../persistence/cities';
import { inboxLines, type InboxLine } from '../../../social/inbox';
import type { Shortfall } from '../../../social/offerShortfall';
import type { TradeFailure } from '../../../social/tradeCoordinator';
import type { Group, SocialState, TradeOffer } from '../../../social/types';
import type { SocialStatus } from '../../../store/socialStore';
import { Note } from '../../common/Note';
import { tradeFailureMessage } from '../exchanges/tradeFailureMessage';
import { ClaimLine } from './ClaimLine';
import { cityLabel } from './cityLabel';
import { OfferLine } from './OfferLine';
import { OfferNotice } from './OfferNotice';
import { SubjectLine } from './SubjectLine';

export interface InboxPanelProps {
    status: SocialStatus;
    profile: SocialState | null;
    groups: Group[] | null;
    offline: boolean;
    busy: boolean;
    failure: TradeFailure | null;
    now: number;
    cities: CityEntry[];
    openCityId: string;
    focus: string | null;
    answered: string | null;
    switchRefused: boolean;
    shortfallOf: (lot: TradeLine[], price: number) => Shortfall;
    onAccept: (offer: TradeOffer) => void;
    onDecline: (offerId: string) => void;
    onSwitchCity: (offerId: string, cityId: string) => void;
    onOpenExchanges: () => void;
    onOpenRequests: () => void;
    onOpenConversation: (userId: string, handle: string) => void;
    onOpenGroup: (groupId: string) => void;
}

export function InboxPanel(props: InboxPanelProps) {
    const {status, profile, groups, offline, busy, failure, now, cities, openCityId, focus, answered, switchRefused} = props;
    if (!profile) return offline || status === 'offline' ? <Note>{t('inbox.offline')}</Note> : <p>{t('friends.connecting')}</p>;
    const lines = inboxLines(profile, groups);
    const noticed = focus ?? answered;
    const line = (entry: InboxLine) => {
        switch (entry.kind) {
            case 'offer':
                return <OfferLine key={entry.key} offer={entry.offer} shortfall={props.shortfallOf(entry.offer.lot, entry.offer.price)} now={now} cities={cities} openCityId={openCityId}
                                  disabled={offline} busy={busy} focused={focus === entry.offer.id} onAccept={props.onAccept} onDecline={props.onDecline} onSwitchCity={props.onSwitchCity}/>;
            case 'claim':
                return <ClaimLine key={entry.key} offer={entry.offer} elsewhere={entry.elsewhere} storage={props.shortfallOf(entry.offer.lot, 0).storage} now={now} cities={cities}
                                  disabled={offline} focused={focus === entry.offer.id} onOpenExchanges={props.onOpenExchanges} onSwitchCity={props.onSwitchCity}/>;
            case 'request':
                return <SubjectLine key={entry.key} label={t('inbox.request').replace('{H}', entry.request.handle)} avatar={entry.request} count={entry.count} disabled={offline} onOpen={props.onOpenRequests}/>;
            case 'conversation':
                return <SubjectLine key={entry.key} label={t('inbox.conversation').replace('{H}', entry.friend.handle)} avatar={entry.friend} count={entry.count} disabled={offline}
                                    onOpen={() => props.onOpenConversation(entry.friend.userId, entry.friend.handle)}/>;
            case 'group':
                return <SubjectLine key={entry.key} label={t('inbox.group').replace('{G}', entry.group.name)} detail={entry.group.lastMessagePreview} count={entry.count} disabled={offline}
                                    onOpen={() => props.onOpenGroup(entry.group.id)}/>;
        }
    };
    return <div className="exchange-list inbox">
        {offline ? <Note>{t('inbox.offline')}</Note> : null}
        {failure ? <Note>{tradeFailureMessage(failure)}</Note> : null}
        {switchRefused ? <Note>{t('inbox.switchRefused')}</Note> : null}
        {noticed ? <OfferNotice profile={profile} offerId={noticed} openCity={cityLabel(cities, openCityId)}/> : null}
        {lines.length === 0 ? <p className="note note--muted">{t('inbox.empty')}</p> : <ul>{lines.map(line)}</ul>}
    </div>;
}
