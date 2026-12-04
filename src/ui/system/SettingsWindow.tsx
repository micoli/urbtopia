import { useWindowExpansion } from '../common/useWindowExpansion';
import { WindowSizeButton } from '../common/WindowSizeButton';
import { t } from '../../i18n/t';
import { useBackdropClose } from '../common/useBackdropClose';
import { useUi } from '../common/hooks';
import { useModalFocus } from '../stats/management/useModalFocus';
import { SettingsContent } from './SettingsContent';

function SettingsWindowDialog() {
  const expansion = useWindowExpansion();
  const open = useUi((store) => store.settingsOpen);
  const toggle = useUi((store) => store.toggleSettings);
  const dialog = useModalFocus(open, toggle);
  const backdrop = useBackdropClose(toggle);
  return (
    <div className="dialog-backdrop window-backdrop settings-window-backdrop" data-expanded-window={expansion.fullscreen || undefined} {...backdrop}>
      <div className="dialog settings-dialog window-surface" onKeyDownCapture={expansion.onKeyDownCapture} ref={dialog} tabIndex={-1} role="dialog" aria-modal="true" aria-label={t('settings.title')}>
        <SettingsContent headerActions={expansion.available && <WindowSizeButton expanded={expansion.fullscreen} onToggle={expansion.toggle} />} />
      </div>
    </div>
  );
}

export function SettingsWindow() {
  const open = useUi((store) => store.settingsOpen);
  return open ? <SettingsWindowDialog /> : null;
}
