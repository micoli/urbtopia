import { useEffect, useState } from 'react';
import type { FixtureId } from '../../core';

export function useFixturePicture(id: FixtureId, enabled = true): string | undefined {
  const [picture, setPicture] = useState<string | undefined>();
  useEffect(() => {
    if (!enabled) return;
    let current = true;
    void import('./fixturePreview').then(({ fixturePicture }) => fixturePicture(id)).then(url => {
      if (current) setPicture(url);
    });
    return () => {
      current = false;
    };
  }, [id, enabled]);
  return picture;
}
