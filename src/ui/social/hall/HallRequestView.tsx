import type { ComponentProps } from 'react';
import { t } from '../../../i18n/t';
import type { HallRequestState } from '../../../social/hallRequest';
import { ActionButton } from '../../common/ActionButton';
import { Note } from '../../common/Note';

interface HallRequestViewProps {
    state: HallRequestState;
    failure: string | null;
    size?: ComponentProps<typeof ActionButton>['size'];
    overlay?: boolean;
    onSend: () => void;
    onSetup: () => void;
}

export function HallRequestView({state, failure, size, overlay, onSend, onSetup}: HallRequestViewProps) {
    if (state === 'hidden') return null;
    if (state === 'sent') return <span className="hall-request">{t('hall.request.sent')}</span>;
    const missing = state === 'offer' ? null : state;
    return <span className="hall-request">
        <ActionButton size={size} overlay={overlay} onClick={missing ? onSetup : onSend}>{t('hall.request.send')}</ActionButton>
        {missing ? <Note tone="muted">{t(`hall.request.${missing}`)}</Note> : null}
        {failure ? <Note>{failure}</Note> : null}
    </span>;
}
