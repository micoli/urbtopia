import { useId, type ReactNode } from 'react';
import { t } from '../../i18n/t';
import { Icon } from '../common/Icon';

interface MiniBarProps {
  icon: ReactNode;
  title: string;
  subtitle?: ReactNode;
  onExpand: () => void;
}

export function MiniBar({ icon, title, subtitle, onExpand }: MiniBarProps) {
  const summaryId = useId();
  return (
    <button type="button" className="selection-mini-bar" aria-label={t('selection.expand')} aria-describedby={subtitle ? summaryId : undefined} onClick={onExpand}>
      {icon}
      <span className="selection-mini-bar__title">{title}{subtitle && <small id={summaryId}>{subtitle}</small>}</span>
      <Icon name="chevronUp" />
    </button>
  );
}
