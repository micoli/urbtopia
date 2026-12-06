import { useStore } from 'zustand';
import { isAmbientBlocked, openDialogsStore } from '../../store/openDialogsStore';

// An ambient dialog (news, Return summary) waits while any non-ambient dialog is on screen.
export function useAmbientBlocked(): boolean {
  return useStore(openDialogsStore, isAmbientBlocked);
}
