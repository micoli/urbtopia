import { useStore } from 'zustand';
import { prefsStore, type InterfaceMode } from '../../i18n/prefsStore';
import { t } from '../../i18n/t';
import { Icon } from '../common/Icon';
import { IconButton } from '../common/IconButton';
import { Flyout } from './Flyout';
import { ModernRadialMenu } from './ModernRadialMenu';
import { NavActionButton } from './NavActionButton';
import { SidePanel } from './SidePanel';
import { useNavActions } from './useNavActions';

export function ModernLayout({ mode }: { mode: Exclude<InterfaceMode, 'legacy'> }) {
  const navigation = useStore(prefsStore, (store) => store.interfaceNavigation);
  const actions = useNavActions();
  const settings = actions.find((action) => action.id === 'settings');
  const menuActions = actions.filter((action) => action.id !== 'settings');

  return (
    <>
      {navigation === 'rail' ? (
        <nav className="modern-rail" aria-label={t('interface.navigation')}>
          {menuActions.map((action) => <NavActionButton key={action.id} action={action} variant="dock" />)}
        </nav>
      ) : <ModernRadialMenu actions={menuActions} wheel={mode === 'belvedere'} />}
      {settings && (
        <div className="modern-settings">
          <IconButton size="md" tone="light" label={settings.label} aria-pressed={settings.pressed} onClick={settings.onClick}>
            <Icon name={settings.icon} />
          </IconButton>
        </div>
      )}
      <Flyout />
      <SidePanel />
    </>
  );
}
