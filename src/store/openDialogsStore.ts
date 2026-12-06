import { createStore } from 'zustand/vanilla';

export interface OpenDialogsStore {
  open: readonly { id: string; ambient: boolean }[];
  register: (id: string, ambient: boolean) => void;
  unregister: (id: string) => void;
}

export const openDialogsStore = createStore<OpenDialogsStore>((set) => ({
  open: [],
  register: (id, ambient) => set((store) => ({ open: [...store.open, { id, ambient }] })),
  unregister: (id) => set((store) => ({ open: store.open.filter((dialog) => dialog.id !== id) })),
}));

export const isAmbientBlocked = (store: OpenDialogsStore) => store.open.some((dialog) => !dialog.ambient);
