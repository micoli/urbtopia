import { useEffect, useRef, useState } from 'react';
import type { FixtureId } from '../../core';
import { Icon } from '../common/Icon';
import { useFixturePicture } from './useFixturePicture';

export function VenueFixtureThumbnail({ id }: { id: FixtureId }) {
  const frame = useRef<HTMLSpanElement>(null);
  const [visible, setVisible] = useState(false);
  const picture = useFixturePicture(id, visible);

  useEffect(() => {
    const element = frame.current;
    if (!element || visible) return;
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) setVisible(true);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [visible]);

  return (
    <span ref={frame} className="venue-fixture-thumbnail" aria-hidden="true">
      {picture ? <img src={picture} alt="" width={38} height={32} /> : <Icon name="build" />}
    </span>
  );
}
