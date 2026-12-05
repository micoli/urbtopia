import { createStore } from 'zustand/vanilla';
import type { GameState } from '../core';
import { isE2eRequested } from './e2eFlag';
import { readOnlyStore } from './readOnlyStore';

export interface ReturnSummary {
  before: GameState;
  after: GameState;
  awayMs: number;
  forfeitedMs: number;
  achievements: readonly string[];
}

export interface ReturnSummaryStore {
  summary: ReturnSummary | null;
  open: (summary: ReturnSummary) => void;
  close: () => void;
}

export const returnSummaryStore = createStore<ReturnSummaryStore>((set) => ({
  summary: null,
  open: (summary) => set({ summary }),
  close: () => set({ summary: null }),
}));

export function canSummarizeReturn(state: GameState, search = window.location.search): boolean {
  return state.tutorial === null && !readOnlyStore.getState().readOnly && !isE2eRequested(search);
}
