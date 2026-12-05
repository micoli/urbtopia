import type { ReactNode } from 'react';
import { t } from '../../i18n/t';
import { ActionButton } from '../common/ActionButton';

interface ReturnSummaryLineProps {
  label: string;
  children: ReactNode;
  onShow?: () => void;
}

export function ReturnSummaryLine({ label, children, onShow }: ReturnSummaryLineProps) {
  return (
    <li className="flex min-h-9 items-center gap-3 border-b border-[var(--tab-divider)] py-1 last:border-b-0">
      <span className="min-w-0 flex-1">{label}</span>
      <span className="min-w-0 max-w-[60%] text-right font-semibold tabular-nums">{children}</span>
      {onShow && <ActionButton size="sm" onClick={onShow}>{t('returnSummary.show')}</ActionButton>}
    </li>
  );
}
