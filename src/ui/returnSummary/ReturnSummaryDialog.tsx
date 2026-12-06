import type { MessageKey } from '../../i18n/messages';
import { t } from '../../i18n/t';
import { ActionButton } from '../common/ActionButton';
import { Dialog } from '../common/Dialog';
import { UrbsAmount } from '../common/UrbsAmount';
import type { ReturnLine } from './returnLines';
import { ReturnSummaryLine } from './ReturnSummaryLine';

interface ReturnSummaryDialogProps {
  awayHours: number;
  lines: readonly ReturnLine[];
  inboxCount: number;
  onShow: (line: ReturnLine) => void;
  onShowInbox: () => void;
  onClose: () => void;
}

const signed = (value: number) => `${value > 0 ? '+' : ''}${value}`;
const hours = (value: number) => t('returnSummary.hours').replace('{hours}', String(value));
const achievementName = (id: string) => t(`achievement.${id}.name` as MessageKey);

function lineView(line: ReturnLine, onShow: (line: ReturnLine) => void) {
  const show = () => onShow(line);
  switch (line.kind) {
    case 'collect':
      return <ReturnSummaryLine key={line.kind} label={t('returnSummary.collect')} onShow={show}><UrbsAmount value={line.urbs} thousandSeparator=" " /></ReturnSummaryLine>;
    case 'productions':
      return <ReturnSummaryLine key={line.kind} label={t('returnSummary.productions')} onShow={show}>{line.count}</ReturnSummaryLine>;
    case 'harvests':
      return <ReturnSummaryLine key={line.kind} label={t('returnSummary.harvests')} onShow={show}>{line.count}</ReturnSummaryLine>;
    case 'citizens':
      return <ReturnSummaryLine key={line.kind} label={t('returnSummary.citizens')}>{signed(line.delta)}</ReturnSummaryLine>;
    case 'politics':
      return <ReturnSummaryLine key={line.kind} label={t('returnSummary.politics')} onShow={show}>{line.entries}</ReturnSummaryLine>;
    case 'achievements':
      return <ReturnSummaryLine key={line.kind} label={t('returnSummary.achievements')}>{line.ids.map(achievementName).join(', ')}</ReturnSummaryLine>;
    case 'forfeited':
      return <ReturnSummaryLine key={line.kind} label={t('returnSummary.forfeited')}>{hours(line.hours)}</ReturnSummaryLine>;
  }
}

export function ReturnSummaryDialog({ awayHours, lines, inboxCount, onShow, onShowInbox, onClose }: ReturnSummaryDialogProps) {
  return (
    <Dialog ambient className="return-summary-dialog" size="md" layout="column" onClose={onClose}>
      <Dialog.Title>{t('returnSummary.title')}</Dialog.Title>
      <Dialog.Body>
        <p className="mb-2">{t('returnSummary.away').replace('{hours}', String(awayHours))}</p>
        <ul className="m-0 list-none p-0">
          {lines.map((line) => lineView(line, onShow))}
          {inboxCount > 0 && <ReturnSummaryLine label={t('returnSummary.inbox')} onShow={onShowInbox}>{inboxCount}</ReturnSummaryLine>}
        </ul>
      </Dialog.Body>
      <Dialog.Actions>
        <ActionButton variant="primary" onClick={onClose}>{t('panel.close')}</ActionButton>
      </Dialog.Actions>
    </Dialog>
  );
}
