import { findPuzzleClaim } from '../../core';
import { gameStore } from '../../store/gameStore';
import { puzzleStore } from '../../store/puzzleStore';

// Pays the City for the puzzle that is open and returns the Urbs it was paid; nothing when this puzzle was already paid.
export function payPuzzleReward(): number {
  const { seed, difficulty } = puzzleStore.getState();
  if (seed === null || difficulty === null) return 0;
  if (findPuzzleClaim(gameStore.getState().state, seed, difficulty)) return 0;
  gameStore.getState().send({ type: 'ClaimPuzzleReward', seed, difficulty });
  return findPuzzleClaim(gameStore.getState().state, seed, difficulty)?.urbs ?? 0;
}
