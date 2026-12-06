import { useId, useLayoutEffect } from 'react';
import { openDialogsStore } from '../../store/openDialogsStore';

interface RegisterDialogOptions {
  ambient?: boolean;
  active?: boolean;
}

// Every modal registers while on screen. `Dialog` does it itself; a modal built on Radix directly calls this.
export function useRegisterDialog({ ambient = false, active = true }: RegisterDialogOptions = {}) {
  const id = useId();
  useLayoutEffect(() => {
    if (!active) return;
    openDialogsStore.getState().register(id, ambient);
    return () => openDialogsStore.getState().unregister(id);
  }, [id, ambient, active]);
}
