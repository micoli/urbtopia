import { useState, type KeyboardEvent } from 'react';
import { useStore } from 'zustand';
import { prefsStore } from '../../i18n/prefsStore';

export function useWindowExpansion() {
  const available = useStore(prefsStore, (store) => store.interfaceMode !== 'legacy');
  const [expanded, setExpanded] = useState(false);
  const fullscreen = available && expanded;
  const reduce = (panel: HTMLElement) => {
    if (!fullscreen) return false;
    setExpanded(false);
    panel.querySelector<HTMLElement>('[data-window-size-button]')?.focus();
    return true;
  };

  return {
    available,
    fullscreen,
    toggle: () => setExpanded(!fullscreen),
    reduce,
    onKeyDownCapture: (event: KeyboardEvent<HTMLElement>) => {
      if (event.key !== 'Escape' || !reduce(event.currentTarget)) return;
      event.preventDefault();
      event.stopPropagation();
    },
  };
}
