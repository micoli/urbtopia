import type { ReactNode } from 'react';
import { t } from '../../i18n/t';
import { useSingleOrDoubleClick } from './useSingleOrDoubleClick';
import type { CodexId } from '../../codex/catalog';
import { Icon } from '../common/Icon';

export interface FlyoutItemProps {
  label: string;
  labelTone?: 'gold';
  badge?: ReactNode;
  cost?: ReactNode;
  guided?: boolean;
  onChoose: () => void;
  onChooseRepeat?: () => void;
  codexId?: CodexId;
  // A stable name for the row, whatever the language: scripted tours (promo videos) pick a row by it.
  choiceId?: string;
  onInfo?: () => void;
  preview?: string;
  icon?: string;
  selected?: boolean;
  disabled?: boolean;
}

export function FlyoutItem({ label, labelTone, badge, cost, guided = false, onChoose, onChooseRepeat, codexId, choiceId, onInfo, preview, icon, selected, disabled }: FlyoutItemProps) {
  const choose = useSingleOrDoubleClick(onChoose, onChooseRepeat);
  const picture = icon ? `${import.meta.env.BASE_URL}assets/icons/${icon}` : preview;
  const hasRow = onInfo || picture;
  const item = (
      <button type="button" className="flyout-item" data-choice={hasRow ? undefined : choiceId} data-guided={guided && !hasRow} data-selected={selected} data-codex-label={onInfo ? codexId : undefined} disabled={onInfo ? false : disabled} onClick={onInfo ?? choose}>
      <span data-tone={labelTone}>{label}</span>
      {badge ? <small className="flyout-badge">{badge}</small> : null}
      {cost && !(onInfo || icon || preview) ? <small className="flyout-cost">{cost}</small> : null}
    </button>
  );
  if (!hasRow) return item;
  return (
    <div className="flyout-row" data-choice={choiceId}>
      {item}
      <button type="button" className="flyout-info" data-codex-id={codexId} data-guided={guided} aria-label={onInfo ? t('codex.about').replace('{name}', label) : label} disabled={disabled} onClick={choose}>
        {cost ? <small className="flyout-cost">{cost}</small> : null}
        {picture ? <img src={picture} width={44} height={38} alt="" loading="lazy" /> : <Icon name="book" />}
      </button>
    </div>
  );
}
