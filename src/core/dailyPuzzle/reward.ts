import { totalCitizens } from '../buildings/city';
import type { GameState } from '../engine/state';
import type { Difficulty } from './types';

const REWARD_PER_CITIZEN: Record<Difficulty, number> = { easy: 1, medium: 2, hard: 4 };

// A reward already paid, kept so that solving the same puzzle again pays nothing more.
export interface PuzzleClaim {
  seed: string;
  difficulty: Difficulty;
  urbs: number;
}

const MAX_CLAIMS = 30;

export const puzzleReward = (state: GameState, difficulty: Difficulty): number => totalCitizens(state) * REWARD_PER_CITIZEN[difficulty];

export const findPuzzleClaim = (state: GameState, seed: string, difficulty: Difficulty): PuzzleClaim | undefined =>
  state.puzzleClaims?.find((claim) => claim.seed === seed && claim.difficulty === difficulty);

// Pays the reward of a solved Daily puzzle to the City once; a City without Citizens pays nothing and keeps the puzzle claimable.
export function claimPuzzleReward(state: GameState, seed: string, difficulty: Difficulty): GameState {
  if (findPuzzleClaim(state, seed, difficulty)) return state;
  const urbs = puzzleReward(state, difficulty);
  if (urbs === 0) return state;
  return { ...state, urbs: state.urbs + urbs, puzzleClaims: [...(state.puzzleClaims ?? []), { seed, difficulty, urbs }].slice(-MAX_CLAIMS) };
}
