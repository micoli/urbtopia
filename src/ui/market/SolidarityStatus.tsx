import { SOLIDARITY } from '../../core';
import { t } from '../../i18n/t';
import { ActionButton } from '../common/ActionButton';
import { ActivityCard } from '../common/ActivityCard';
import { SolidarityProgress } from '../social/SolidarityProgress';
import { useCloud, useGame, useSocial, useSolidarity, useUi } from '../common/hooks';
import { formatSolidarityDuration } from './formatSolidarityDuration';
import { ProgressBar } from '../common/ProgressBar';

export function SolidarityStatus({ modern = false }: { modern?: boolean } = {}) {
  const remaining = useGame(store => store.state.solidarityMs ?? 0);
  const value = useSolidarity(store => store.value);
  const pendingValue = useSolidarity(store => store.pendingValue);
  const failed = useSolidarity(store => store.failed);
  const account = useCloud(store => store.account);
  const profile = useSocial(store => store.profile);
  const openCodex = useUi(store => store.openCodex);
  const content = <>
    <p>{remaining > 0
      ? t('solidarity.active').replace('{bonus}', String(SOLIDARITY.wellbeingBonus)).replace('{duration}', formatSolidarityDuration(remaining))
      : t('solidarity.inactive')}</p>
    <div className={modern ? 'activity-card__footer' : undefined}>
      <ProgressBar max={SOLIDARITY.durationMs} value={remaining} label={t('solidarity.title')} />
    </div>
    {modern && <SolidarityProgress value={value} pendingValue={pendingValue} />}
    {(!account?.email || !profile) && <p className="note note--muted">{t('solidarity.signIn')}</p>}
    {failed && <p role="status" className="note note--muted">{t('solidarity.syncFailed')}</p>}
    <div><ActionButton onClick={() => openCodex(undefined, 'solidarity')}>{t('solidarity.openCodex')}</ActionButton></div>
  </>;
  if (modern) return <ActivityCard icon="solidarity" title={t('solidarity.title')}>{content}</ActivityCard>;
  return <section className="solidarity-status" aria-label={t('solidarity.title')}>
    <h3>{t('solidarity.title')}</h3>
    {content}
  </section>;
}
