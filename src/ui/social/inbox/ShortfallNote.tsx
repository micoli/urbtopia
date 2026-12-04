import { t } from '../../../i18n/t';
import { isShort, type Shortfall } from '../../../social/offerShortfall';
import { Note } from '../../common/Note';

interface ShortfallNoteProps {
    shortfall: Shortfall;
}

export function ShortfallNote({shortfall}: ShortfallNoteProps) {
    if (!isShort(shortfall)) return null;
    return <>
        {shortfall.locked ? <Note>{t('error.itemLocked')}</Note> : null}
        {shortfall.storage.map(({compartment, missing}) => <Note key={compartment}>{t('inbox.short.storage').replace('{N}', String(missing)).replace('{C}', t(`panel.${compartment}`))}</Note>)}
        {shortfall.urbs > 0 ? <Note>{t('inbox.short.urbs').replace('{N}', String(shortfall.urbs))}</Note> : null}
    </>;
}
