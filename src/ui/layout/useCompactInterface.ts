import { useSyncExternalStore } from 'react';

const QUERY = '(max-width: 655px)';

function subscribe(notify: () => void) {
  const match = window.matchMedia(QUERY);
  match.addEventListener('change', notify);
  return () => match.removeEventListener('change', notify);
}

export function useCompactInterface() {
  return useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches, () => false);
}
