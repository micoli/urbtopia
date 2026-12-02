import { setAsideOf, type GameState } from '../../core';
import type { AcceptedChallenge, Challenge } from '../../challenges/types';
import { challengeName } from '../../i18n/challengeName';
import { t } from '../../i18n/t';
import { ActionButton } from '../common/ActionButton';
import { ActivityCard } from '../common/ActivityCard';
import { formatDuration } from '../common/formatDuration';
import { ProgressBar } from '../common/ProgressBar';
import { useNow } from '../common/useNow';

interface ChallengeActivityCardProps {
  challenge: Challenge;
  active?: AcceptedChallenge;
  progress?: GameState['challenge'];
  clockOffset: number;
  unread?: boolean;
  autoFocus?: boolean;
  onView: () => void;
}

export function ChallengeActivityCard({ challenge, active, progress, clockOffset, unread, autoFocus, onView }: ChallengeActivityCardProps) {
  const now = useNow(active ? 1000 : 60_000);
  const title = challengeName(challenge);
  if (!active) {
    const caption = unread ? t('activity.challenge.new')
      : challenge.kind === 'daily' && challenge.difficulty ? `${t('challenge.kind.daily')} · ${t(`difficulty.${challenge.difficulty}`)}` : t('challenge.kind.event');
    return <ActivityCard icon={challenge.kind === 'daily' ? 'shipment' : 'nature'} title={title} caption={caption} unread={unread}
      action={<ActionButton autoFocus={autoFocus} onClick={onView}>{t('activity.view')}</ActionButton>} />;
  }

  const goal = challenge.goal.reduce((sum, line) => sum + line.quantity, 0);
  const done = progress?.id === challenge.id
    ? challenge.goal.reduce((sum, line) => sum + Math.min(line.quantity, setAsideOf(progress, line.item)), 0) : 0;
  const time = formatDuration(active.deadline - (now + clockOffset));
  return (
    <ActivityCard icon="shipment" title={title} caption={t('activity.challenge.active')} meta={t('challenge.timeLeft').replace('{time}', time)}>
      <div className="activity-card__footer">
        <small>{t('challenge.progress').replace('{done}', String(done)).replace('{total}', String(goal))}</small>
        {goal > 0 && <ProgressBar value={done} max={goal} label={t('activity.challenge.progress')} />}
        <ActionButton variant="primary" autoFocus={autoFocus} onClick={onView}>{t('activity.resume')}</ActionButton>
      </div>
    </ActivityCard>
  );
}
