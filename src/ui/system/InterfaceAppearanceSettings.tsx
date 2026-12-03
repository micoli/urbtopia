import { useStore } from 'zustand';
import { INTERFACE_HANDS, INTERFACE_MODES, INTERFACE_NAVIGATIONS, INTERFACE_THEMES, prefsStore } from '../../i18n/prefsStore';
import { t } from '../../i18n/t';
import { RadioChipGroup } from '../common/RadioChipGroup';
import { SettingRow } from './SettingRow';

const modeLabel = { legacy: 'interface.mode.legacy', belvedere: 'interface.mode.belvedere', 'control-center': 'interface.mode.control-center' } as const;
const themeLabel = { light: 'interface.theme.light', dark: 'interface.theme.dark' } as const;
const handLabel = { right: 'interface.hand.right', left: 'interface.hand.left' } as const;
const navigationLabel = { rail: 'interface.navigation.rail', radial: 'interface.navigation.radial' } as const;

export function InterfaceAppearanceSettings() {
  const mode = useStore(prefsStore, (store) => store.interfaceMode);
  const theme = useStore(prefsStore, (store) => store.interfaceTheme);
  const navigation = useStore(prefsStore, (store) => store.interfaceNavigation);
  const hand = useStore(prefsStore, (store) => store.interfaceHand);
  const { setInterfaceMode, setInterfaceTheme, setInterfaceNavigation, setInterfaceHand } = prefsStore.getState();
  return (
    <>
      <SettingRow stacked label={t('interface.mode')}>
        <RadioChipGroup className="prefs-group" label={t('interface.mode')}
          options={INTERFACE_MODES.map((value) => ({ value, label: t(modeLabel[value]) }))}
          value={mode} onChange={setInterfaceMode} />
      </SettingRow>
      <SettingRow stacked label={t('interface.theme')}>
        <RadioChipGroup className="prefs-group" label={t('interface.theme')}
          options={INTERFACE_THEMES.map((value) => ({ value, label: t(themeLabel[value]) }))}
          value={theme} onChange={setInterfaceTheme} />
      </SettingRow>
      {mode !== 'legacy' && <SettingRow stacked label={t('interface.hand')}>
        <RadioChipGroup className="prefs-group" label={t('interface.hand')}
          options={INTERFACE_HANDS.map((value) => ({ value, label: t(handLabel[value]) }))}
          value={hand} onChange={setInterfaceHand} />
      </SettingRow>}
      {mode !== 'legacy' && <SettingRow stacked label={t('interface.navigation')}>
        <RadioChipGroup className="prefs-group" label={t('interface.navigation')}
          options={INTERFACE_NAVIGATIONS.map((value) => ({ value, label: t(navigationLabel[value]) }))}
          value={navigation} onChange={setInterfaceNavigation} />
      </SettingRow>}
    </>
  );
}
