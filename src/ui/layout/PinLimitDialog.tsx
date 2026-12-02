import * as RadixDialog from '@radix-ui/react-dialog';
import { t } from '../../i18n/t';
import { ActionButton } from '../common/ActionButton';

export function PinLimitDialog({ label, close }: { label: string; close: () => void }) {
  return (
    <RadixDialog.Root open onOpenChange={(open) => { if (!open) close(); }}>
      <RadixDialog.Overlay className="dialog-backdrop modern-pin-limit">
        <RadixDialog.Content className="dialog" role="alertdialog">
          <RadixDialog.Title asChild><h2>{t('interface.pins.limit')}</h2></RadixDialog.Title>
          <RadixDialog.Description>{t('interface.pins.limitExplanation').replace('{name}', label)}</RadixDialog.Description>
          <ActionButton variant="primary" onClick={close}>{t('interface.pins.understood')}</ActionButton>
        </RadixDialog.Content>
      </RadixDialog.Overlay>
    </RadixDialog.Root>
  );
}
