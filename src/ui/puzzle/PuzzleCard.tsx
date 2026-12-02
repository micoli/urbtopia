import type { Difficulty } from '../../core/dailyPuzzle/types';
import { puzzleDay, puzzleSeedOf } from '../../puzzle/puzzleDay';
import { t } from '../../i18n/t';
import { puzzleStore } from '../../store/puzzleStore';
import { uiStore } from '../../store/uiStore';
import { ActivityCard } from '../common/ActivityCard';
import { ActionButton } from '../common/ActionButton';

const LEVELS: Difficulty[] = ['easy', 'medium', 'hard'];

// The Daily puzzle, at the head of the Events tab: one button for each difficulty.
export function PuzzleCard({ modern = false }: { modern?: boolean } = {}) {
  const open = (difficulty: Difficulty) => {
    puzzleStore.getState().open(puzzleSeedOf(puzzleDay(Date.now())), difficulty);
    uiStore.setState({ marketOpen: false });
  };
  const levels = <div className="puzzle-card__levels" role="group" aria-label={t('activity.puzzle.difficulty')}>
    {LEVELS.map((level) => <ActionButton key={level} variant={modern ? 'default' : 'primary'} onClick={() => open(level)}>{t(`puzzle.difficulty.${level}`)}</ActionButton>)}
  </div>;
  if (modern) return <ActivityCard icon="puzzle" title={t('puzzle.card.title')} caption={t('activity.daily')}>{levels}</ActivityCard>;
  return (
    <section className="puzzle-card" aria-label={t('puzzle.card.title')}>
      <strong>{t('puzzle.card.title')}</strong>
      <p className="puzzle-card__text">{t('puzzle.card.text')}</p>
      {levels}
    </section>
  );
}
