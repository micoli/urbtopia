import { useStore } from 'zustand';
import { annualEventsWithItems, openAnnualEvents, SURFACE } from '../../core';
import { formatDay } from '../../i18n/formatDay';
import { prefsStore } from '../../i18n/prefsStore';
import { t } from '../../i18n/t';
import type { MessageKey } from '../../i18n/messages';
import { openAnnualEventBuildMenu } from '../build/openAnnualEventBuildMenu';
import { ActivityCard } from '../common/ActivityCard';
import { Icon } from '../common/Icon';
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
  return events.map(({ id, window }) => (
    <ActivityCard key={id} icon={id === 'winter' || id === 'winterHolidays' ? 'snowflake' : 'calendar'}
      title={t(`annualEvent.${id}` as MessageKey)} caption={t('activity.seasonal')}
      meta={t('activity.until').replace('{date}', formatDay(window.endDay, language))}>
      <div className="activity-card__footer">
        <ActionButton disabled={!surface || readOnly} onClick={openAnnualEventBuildMenu}>
          {t('activity.constructions')} <Icon name="arrowRight" />
        </ActionButton>
      </div>
    </ActivityCard>
  ));
}
