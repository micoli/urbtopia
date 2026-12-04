import { t } from '../../../i18n/t';
import { Note } from '../../common/Note';

interface HallRequestsToggleProps {
    accepts: boolean;
    onChange: (accepts: boolean) => void;
}

export function HallRequestsToggle({accepts, onChange}: HallRequestsToggleProps) {
    return <div className="friends-findable">
        <label>
            <input type="checkbox" checked={accepts} onChange={event => onChange(event.target.checked)}/>
            {' '}{t('hall.request.accept')}
        </label>
        <Note tone="muted">{t('hall.request.acceptHint')}</Note>
    </div>;
}
