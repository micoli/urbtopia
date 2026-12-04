import { t } from '../../../i18n/t';
import { ActionButton } from '../../common/ActionButton';
import { Note } from '../../common/Note';

interface PendingHallRequestViewProps {
    handle: string;
    failure: string | null;
    onSend: () => void;
    onDismiss: () => void;
}

export function PendingHallRequestView({handle, failure, onSend, onDismiss}: PendingHallRequestViewProps) {
    return <div className="hall-pending">
        <p>{t('hall.request.resume').replace('{HANDLE}', handle)}</p>
        <ActionButton variant="primary" onClick={onSend}>{t('hall.request.send')}</ActionButton>
        <ActionButton onClick={onDismiss}>{t('hall.request.dismiss')}</ActionButton>
        {failure ? <Note>{failure}</Note> : null}
    </div>;
}
