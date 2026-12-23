import { useEffect, useRef } from 'react';
import { t } from '../../i18n/t';
import { sceneHandle } from '../../store/sceneHandle';

const LETTERS = [
  { letter: 'N', x: 24, y: 8 },
  { letter: 'E', x: 40, y: 24 },
  { letter: 'S', x: 24, y: 40 },
  { letter: 'W', x: 8, y: 24 },
] as const;

export function CompassDial() {
  const dial = useRef<SVGSVGElement>(null);

  // Followed frame by frame, outside React: the view turns without any state change.
  useEffect(() => {
    let frame = 0;
    let shown: number | undefined;
    const follow = () => {
      frame = requestAnimationFrame(follow);
      const angle = sceneHandle.current?.northAngle;
      if (angle === undefined || angle === shown) return;
      shown = angle;
      dial.current?.style.setProperty('--north-angle', `${angle}rad`);
    };
    follow();
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <svg ref={dial} className="compass-dial" viewBox="0 0 48 48" aria-hidden="true">
      <g className="compass-dial__rose">
        <path className="compass-dial__north" d="M24 14 L28 24 L20 24 Z" />
        <path className="compass-dial__south" d="M24 34 L28 24 L20 24 Z" />
        {LETTERS.map(({ letter, x, y }) => (
          <text key={letter} className="compass-dial__letter" data-north={letter === 'N' || undefined} x={x} y={y} textAnchor="middle" dominantBaseline="central">
            {t(`compass.letter.${letter}`)}
          </text>
        ))}
      </g>
    </svg>
  );
}
