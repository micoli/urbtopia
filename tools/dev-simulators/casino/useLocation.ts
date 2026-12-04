import { useEffect, useState } from 'react';

// The route lives in the hash, so that the simulator shell can mirror it in its own URL.
function readLocation(): { pathname: string; search: string } {
  const { pathname, search } = new URL(window.location.hash.slice(1) || '/', window.location.origin);
  return { pathname, search };
}

export function useLocation(): { pathname: string; search: string } {
  const [location, setLocation] = useState(readLocation);
  useEffect(() => {
    const update = () => setLocation(readLocation());
    window.addEventListener('hashchange', update);
    return () => window.removeEventListener('hashchange', update);
  }, []);
  return location;
}
