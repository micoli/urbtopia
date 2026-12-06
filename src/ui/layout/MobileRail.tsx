import * as RadixDialog from '@radix-ui/react-dialog';
import { useState } from 'react';
import { useStore } from 'zustand';
import { MAX_INTERFACE_PINS, INTERFACE_DESTINATIONS } from '../../i18n/interfacePins';
import { prefsStore } from '../../i18n/prefsStore';
import { t } from '../../i18n/t';
import { CloseButton } from '../common/CloseButton';
import { Icon } from '../common/Icon';
import { IconButton } from '../common/IconButton';
import { useRegisterDialog } from '../common/useRegisterDialog';
import { PinLimitDialog } from './PinLimitDialog';
import { NavActionButton } from './NavActionButton';
import { NavBadge } from './NavBadge';
import type { NavAction } from './useNavActions';

export function MobileRail({ actions }: { actions: NavAction[] }) {
  const storedPins = useStore(prefsStore, (store) => store.interfacePins);
  const setPins = useStore(prefsStore, (store) => store.setInterfacePins);
  const [open, setOpen] = useState(false);
  useRegisterDialog({ active: open });
  const [editing, setEditing] = useState(false);
  const [limit, setLimit] = useState<string | null>(null);
  const pins = storedPins.filter((pin) => actions.some((action) => action.id === pin));
  const direct = pins.flatMap((id) => actions.find((action) => action.id === id) ?? []);
  const overflow = actions.filter((action) => !direct.includes(action));
  const notifications = overflow.reduce((count, action) => count + (action.badge ?? 0), 0);
  const editLabel = t(editing ? 'interface.pins.done' : 'interface.pins.edit');

  const close = () => {
    setOpen(false);
    setEditing(false);
    setLimit(null);
  };

  const togglePin = ({ id, label }: NavAction) => {
    const destination = INTERFACE_DESTINATIONS.find((value) => value === id);
    if (!destination) return;
    if (pins.includes(destination)) {
      setPins(pins.filter((pin) => pin !== destination));
      return;
    }
    if (pins.length === MAX_INTERFACE_PINS) {
      setLimit(label);
      return;
    }
    setPins([...pins, destination]);
  };

  return (
    <RadixDialog.Root open={open} onOpenChange={(next) => next ? setOpen(true) : close()}>
      <nav className="modern-rail" aria-label={t('interface.navigation')}>
        {direct.map((action) => <NavActionButton key={action.id} action={action} variant="dock" />)}
        <RadixDialog.Trigger asChild>
          <button type="button" className="dock-button" data-action="more" data-guided={overflow.some((action) => action.guided)}>
            <Icon name="more" /><span>{t('interface.more')}</span><NavBadge count={notifications} />
          </button>
        </RadixDialog.Trigger>
      </nav>
      {open && (
        <RadixDialog.Overlay className="dialog-backdrop modern-more-backdrop">
          <RadixDialog.Content className="dialog modern-more window-surface" aria-describedby={undefined}>
            <header className="side-panel-header">
              <RadixDialog.Title asChild><h2>{t('interface.more')}</h2></RadixDialog.Title>
              <IconButton label={editLabel} title={editLabel} onClick={() => setEditing(!editing)}>
                <Icon name={editing ? 'check' : 'edit'} />
              </IconButton>
              <CloseButton onClick={close} />
            </header>
            <ul className="modern-more-list">
              {(editing ? actions : overflow).map((action) => {
                const pinned = pins.some((pin) => pin === action.id);
                return (
                  <li key={action.id}>
                    <NavActionButton action={action} variant="dock" onClick={() => {
                      if (editing) return togglePin(action);
                      close();
                      action.onClick();
                    }} />
                    {editing && <IconButton
                      label={t(pinned ? 'interface.pins.remove' : 'interface.pins.add').replace('{name}', action.label)}
                      size="md" tone={pinned ? 'accent' : 'light'} aria-pressed={pinned} onClick={() => togglePin(action)}>
                      <Icon name="pin" />
                    </IconButton>}
                  </li>
                );
              })}
            </ul>
            <p className="modern-pin-count" aria-live="polite">{t('interface.pins.count').replace('{count}', String(pins.length))}</p>
          </RadixDialog.Content>
        </RadixDialog.Overlay>
      )}
      {limit !== null && <PinLimitDialog label={limit} close={() => setLimit(null)} />}
    </RadixDialog.Root>
  );
}
