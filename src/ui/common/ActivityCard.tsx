import type { ReactNode } from 'react';
import { Icon } from './Icon';
import type { IconName } from './iconRegistry';

interface ActivityCardProps {
  icon: IconName;
  title: string;
  caption?: string;
  meta?: string;
  unread?: boolean;
  action?: ReactNode;
  children?: ReactNode;
}

export function ActivityCard({ icon, title, caption, meta, unread, action, children }: ActivityCardProps) {
  return (
    <article className="activity-card" data-unread={unread} aria-label={title}>
      <header className="activity-card__head">
        <span className="activity-card__icon"><Icon name={icon} /></span>
        <div className="activity-card__title">
          {caption && <small>{caption}</small>}
          <h3>{title}</h3>
        </div>
        {meta && <small className="activity-card__meta">{meta}</small>}
        {action}
      </header>
      {children}
    </article>
  );
}
