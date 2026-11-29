import { createStore } from 'zustand/vanilla';
import type { Plan } from '../core/architect/housePlan';

// Which Architect office has its studio open, and the plan being edited in it.
export interface ArchitectStore {
  officeId: number | null;
  editedPlan: Plan | null;
  open: (officeId: number) => void;
  close: () => void;
  setEditedPlan: (plan: Plan | null) => void;
}

export const architectStore = createStore<ArchitectStore>((set) => ({
  officeId: null,
  editedPlan: null,
  open: (officeId) => set({ officeId }),
  close: () => set({ officeId: null, editedPlan: null }),
  setEditedPlan: (editedPlan) => set({ editedPlan }),
}));
