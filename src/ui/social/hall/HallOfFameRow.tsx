import { t } from '../../../i18n/t';
import type { HallOfFameEntry } from '../../../showcase/types';
import { ActionButton } from '../../common/ActionButton';
import type { ReactNode } from 'react';
import { HandleLabel } from '../HandleLabel';

interface HallOfFameRowProps {
    entry: HallOfFameEntry;
    busy: boolean;
    onVisit: () => void;
    request?: ReactNode;
}

export function HallOfFameRow({entry, busy, onVisit, request}: HallOfFameRowProps) {
    return <li className="hall-row">
        <span className="hall-rank">{entry.rank}</span>
        <span className="hall-city">{entry.cityName}</span>
        <HandleLabel userId={entry.userId} handle={entry.handle} avatar={entry.avatar}/>
        <span className="hall-citizens">{t('hall.citizens').replace('{N}', String(entry.citizens))}</span>
        <span className="hall-actions">
            {request}
            <ActionButton variant="primary" disabled={busy} onClick={onVisit}>{t('hall.visit')}</ActionButton>
        </span>
    </li>;
}
