import { useStore } from 'zustand';
import { t } from '../../i18n/t';
import { prefsStore } from '../../i18n/prefsStore';
import { formatDay } from '../../i18n/formatDay';
import { isE2eRequested } from '../../store/e2eFlag';
import { annualEventNoticeStore } from '../../store/annualEventNoticeStore';
import { useGame, useReadOnly } from '../common/hooks';
import { useForcedAnnualEventDay } from '../common/useForcedAnnualEventDay';
import { useNow } from '../common/useNow';
import { openAnnualEventBuildMenu } from '../build/openAnnualEventBuildMenu';
import { AnnualEventNoticeBanner } from './AnnualEventNoticeBanner';
import { nextAnnualEventNotice } from './nextAnnualEventNotice';

export function AnnualEventNotice() {
  const now = useNow(60_000);
  useForcedAnnualEventDay();
  const tutorialDone = useGame(store => store.state.tutorial === null);
  const readOnly = useReadOnly();
  const dismissed = useStore(annualEventNoticeStore, store => store.dismissed);
  const notice = tutorialDone && !readOnly && !isE2eRequested(window.location.search) ? nextAnnualEventNotice(now, dismissed) : undefined;
  if (!notice) return null;

  const see = () => {
    openAnnualEventBuildMenu();
    annualEventNoticeStore.getState().dismiss(notice.key);
  };

  return (
    <AnnualEventNoticeBanner
      eventName={t(`annualEvent.${notice.eventId}`)}
      endDate={formatDay(notice.window.endDay, prefsStore.getState().language)}
      onSee={see}
      onDismiss={() => annualEventNoticeStore.getState().dismiss(notice.key)}
    />
  );
}
