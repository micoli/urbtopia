import { useStore } from 'zustand';
import { annualEventsWithItems, openAnnualEvents, SURFACE } from '../../core';
import { formatDay } from '../../i18n/formatDay';
import { prefsStore } from '../../i18n/prefsStore';
import { t } from '../../i18n/t';
import type { MessageKey } from '../../i18n/messages';
import { openAnnualEventBuildMenu } from '../build/openAnnualEventBuildMenu';
import { ActionButton } from '../common/ActionButton';
import { useReadOnly, useUi } from '../common/hooks';
import { useForcedAnnualEventDay } from '../common/useForcedAnnualEventDay';
import { useNow } from '../common/useNow';

export function OpenAnnualEvents() {
  const language = useStore(prefsStore, (store) => store.language);
  const now = useNow(60_000);
  useForcedAnnualEventDay();
  const surface = useUi((store) => store.level === SURFACE);
  const readOnly = useReadOnly();
  const withItems = annualEventsWithItems();
  const events = openAnnualEvents(now).filter(({ id }) => withItems.has(id));
  if (events.length === 0) return null;
  return (
    <ul className="challenge-list">
      {events.map(({ id, window }) => (
        <li key={id} className="challenge-card">
          <p>{t('annualEvent.notice').replace('{event}', t('annualEvent.' + id as MessageKey))
            .replace('{date}', formatDay(window.endDay, language))}</p>
          <div><ActionButton disabled={!surface || readOnly} onClick={openAnnualEventBuildMenu}>{t('annualEvent.notice.see')}</ActionButton></div>
        </li>
      ))}
    </ul>
  );
}
