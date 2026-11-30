import { describe, expect, it } from 'vitest';
import { createBuilding, dispatch, newGame, totalCitizens, type GameState } from '../index';
import { claimPuzzleReward, findPuzzleClaim, puzzleReward } from './reward';

const city = (): GameState => ({ ...newGame({ seed: 'puzzle-reward', now: 0 }), urbs: 100, buildings: [createBuilding(1, 'home', 55, 57, 0)] });

describe('the reward of a Daily puzzle', () => {
  it('is the number of Citizens once for an easy puzzle, twice for a medium one and four times for a hard one', () => {
    const state = city();
    const citizens = totalCitizens(state);
    expect(citizens).toBeGreaterThan(0);
    expect([puzzleReward(state, 'easy'), puzzleReward(state, 'medium'), puzzleReward(state, 'hard')]).toEqual([citizens, citizens * 2, citizens * 4]);
  });

  it('is paid to the City once for a puzzle', () => {
    const paid = claimPuzzleReward(city(), 'daily-puzzle-2026-11-30', 'hard');
    expect(paid.urbs).toBe(100 + puzzleReward(city(), 'hard'));
    expect(findPuzzleClaim(paid, 'daily-puzzle-2026-11-30', 'hard')?.urbs).toBe(puzzleReward(city(), 'hard'));
    expect(claimPuzzleReward(paid, 'daily-puzzle-2026-11-30', 'hard')).toBe(paid);
  });

  it('pays each difficulty of the day and each day apart', () => {
    let state = claimPuzzleReward(city(), 'daily-puzzle-2026-11-30', 'easy');
    state = claimPuzzleReward(state, 'daily-puzzle-2026-11-30', 'medium');
    state = claimPuzzleReward(state, 'daily-puzzle-2026-12-01', 'easy');
    expect(state.puzzleClaims).toHaveLength(3);
  });

  it('pays nothing to a City without Citizens and leaves the puzzle claimable', () => {
    const empty = { ...city(), buildings: [] };
    expect(claimPuzzleReward(empty, 'daily-puzzle-2026-11-30', 'easy')).toBe(empty);
  });

  it('is claimed through a command', () => {
    const outcome = dispatch(city(), { type: 'ClaimPuzzleReward', seed: 'daily-puzzle-2026-11-30', difficulty: 'medium' }, 0);
    expect(outcome.ok && outcome.state.urbs).toBe(100 + puzzleReward(city(), 'medium'));
  });
});
