import { t } from '../../i18n/t';
import { ActionButton } from '../common/ActionButton';
import { Dialog } from '../common/Dialog';

export function PinLimitDialog({ label, close }: { label: string; close: () => void }) {
  return (
    <Dialog role="alertdialog" className="modern-pin-limit" onClose={close}>
      <Dialog.Title>{t('interface.pins.limit')}</Dialog.Title>
      <Dialog.Body><p>{t('interface.pins.limitExplanation').replace('{name}', label)}</p></Dialog.Body>
      <Dialog.Actions>
        <ActionButton variant="primary" onClick={close}>{t('interface.pins.understood')}</ActionButton>
      </Dialog.Actions>
    </Dialog>
  );
}
