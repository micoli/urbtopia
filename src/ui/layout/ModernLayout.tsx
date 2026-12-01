import { useStore } from 'zustand';
import { prefsStore, type InterfaceMode } from '../../i18n/prefsStore';
import { ModernFlyout } from './ModernFlyout';
import { ModernCityHud } from './ModernCityHud';
import { ModernRadialMenu } from './ModernRadialMenu';
import { ModernRail } from './ModernRail';
import { ModernSelection } from './ModernSelection';
import { useNavActions } from './useNavActions';

export function ModernLayout({ mode }: { mode: Exclude<InterfaceMode, 'legacy'> }) {
  const navigation = useStore(prefsStore, (store) => store.interfaceNavigation);
  const actions = useNavActions({ separateEvents: true });
  const menuActions = actions.filter((action) => action.id !== 'settings');

  return (
    <>
      <ModernCityHud />
      {navigation === 'rail' ? <ModernRail actions={menuActions} /> : <ModernRadialMenu actions={menuActions} wheel={mode === 'belvedere'} />}
      <ModernFlyout actions={menuActions} />
      <ModernSelection mode={mode} />
    </>
  );
}
