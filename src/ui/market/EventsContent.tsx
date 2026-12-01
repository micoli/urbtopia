import { useEffect, useState, type ReactNode } from 'react';
import { isChallengePlayable, visibleChallenges } from '../../challenges/visibleChallenges';
import { t } from '../../i18n/t';
import { useChallenges, useGame, useUi } from '../common/hooks';
import { ActionButton } from '../common/ActionButton';
import { Icon } from '../common/Icon';
import { PuzzleCard } from '../puzzle/PuzzleCard';
import { SignInPrompt } from '../social/SignInPrompt';
import { ActiveChallenge } from './ActiveChallenge';
import { ChallengeCard } from './ChallengeCard';
import { ChallengeActivityCard } from './ChallengeActivityCard';

export function EventsContent({ modern = false, annualEvents }: { modern?: boolean; annualEvents?: ReactNode } = {}) {
  const [view, setView] = useState<{ id: string; detail: boolean } | null>(null);
  const state = useGame((store) => store.state);
  const enabled = useChallenges((store) => store.enabled);
  const status = useChallenges((store) => store.status);
  const snapshot = useChallenges((store) => store.snapshot);
  const clockOffset = useChallenges((store) => store.clockOffset);
  const busy = useChallenges((store) => store.busy);
  const failure = useChallenges((store) => store.failure);
  const actions = useChallenges((store) => store.actions);
  const seen = useChallenges((store) => store.seen);
  const markSeen = useChallenges((store) => store.markSeen);
  const openSettings = useUi((store) => store.openSettingsFromSocial);
  const openCodex = useUi((store) => store.openCodex);
  const rules = <ActionButton className="challenge-rules" onClick={() => openCodex(undefined, 'challenges')}>{t('codex.challenges.open')}</ActionButton>;
  const shown = snapshot ? visibleChallenges(state, snapshot.challenges, true) : [];
  const shownIds = shown.filter((challenge) => isChallengePlayable(state, challenge)).map(({ id }) => id).join(',');

  useEffect(() => {
    if (!modern && shownIds !== '') markSeen(shownIds.split(','));
  }, [modern, shownIds, markSeen]);

  const puzzle = <PuzzleCard modern={modern} />;
  if (!enabled) return <>{puzzle}<p>{t('challenge.unavailable')}</p>{annualEvents}{rules}</>;
  if (status === 'sign-in-required') return <>{puzzle}<SignInPrompt onSignIn={() => openSettings(true)} />{annualEvents}{rules}</>;
  if (!snapshot) return <>{puzzle}<p>{t('challenge.loading')}</p>{annualEvents}{rules}</>;

  const accepted = snapshot.accepted;
  const running = accepted ? snapshot.challenges.find(({ id }) => id === accepted.challengeId) : undefined;
  const open = shown.filter(({ id }) => id !== accepted?.challengeId && !snapshot.abandoned.includes(id));
  const notices = <>
    {status === 'offline' ? <p className="challenge-note">{t('challenge.offline')}</p> : null}
    {failure ? <p className="challenge-note" role="alert">{t(`challenge.error.${failure}`)}</p> : null}
  </>;
  const active = accepted && running ? <ActiveChallenge key={running.id} challenge={running} accepted={accepted} state={state} clockOffset={clockOffset} busy={busy}
    onSetAside={(item, quantity) => void actions?.setAside(item, quantity)} onAbandon={() => void actions?.abandon()} /> : null;
  const challengeCard = (challenge: (typeof open)[number]) => <ChallengeCard key={challenge.id} challenge={challenge}
    locked={!isChallengePlayable(state, challenge)} blocked={accepted !== null} busy={busy} onAccept={() => void actions?.accept(challenge.id)} />;
  const empty = open.length === 0 && !running && <p>{t('challenge.empty')}</p>;

  if (modern) {
    const detailId = view?.detail ? view.id : null;
    const activeDetail = active && running?.id === detailId;
    const availableDetail = open.find(challenge => challenge.id === detailId);
    if (activeDetail || availableDetail) {
      return <section className="activity-detail">
        <ActionButton autoFocus onClick={() => setView(detailId ? { id: detailId, detail: false } : null)}><Icon name="arrowLeft" /> {t('activity.back')}</ActionButton>
        {notices}
        {activeDetail ? active : availableDetail && <ul className="challenge-list">{challengeCard(availableDetail)}</ul>}
      </section>;
    }

    return <>
      {notices}
      {accepted && running && <ChallengeActivityCard challenge={running} active={accepted} progress={state.challenge} clockOffset={clockOffset}
        autoFocus={view?.id === running.id && !view.detail} onView={() => setView({ id: running.id, detail: true })} />}
      {puzzle}
      {empty}
      {open.map(challenge => {
        const unseen = isChallengePlayable(state, challenge) && !seen.includes(challenge.id);
        return <ChallengeActivityCard key={challenge.id} challenge={challenge} clockOffset={clockOffset} unread={unseen} autoFocus={view?.id === challenge.id && !view.detail} onView={() => {
          if (unseen) markSeen([challenge.id]);
          setView({ id: challenge.id, detail: true });
        }} />;
      })}
      {annualEvents}
      {rules}
    </>;
  }

  return <>
    {puzzle}
    {notices}
    {active}
    {empty}
    <ul className="challenge-list">{open.map(challengeCard)}</ul>
    {rules}
  </>;
}
