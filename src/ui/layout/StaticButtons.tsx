import { useStore } from 'zustand';
import { prefsStore } from '../../i18n/prefsStore';
import { useUi } from '../common/hooks';
import { t } from '../../i18n/t';
import { sceneHandle } from '../../store/sceneHandle';
import { IconButton } from '../common/IconButton';
import { Icon } from '../common/Icon';
import { AutoOpenSelectionToggle } from './AutoOpenSelectionToggle';
import { CompassButton } from './CompassButton';
import { LevelSelector } from './LevelSelector';

export function StaticButtons() {
  const modern = useStore(prefsStore, (store) => store.interfaceMode !== 'legacy');
  const settingsOpen = useUi((store) => store.settingsOpen);
  const toggleSettings = useUi((store) => store.toggleSettings);
  return (
    <div className="camera-buttons">
      <LevelSelector />
      <CompassButton />
      <IconButton size="md" tone="light" label={t('camera.rotateLeft')} onClick={() => sceneHandle.current?.camera.rotate(-1)}>
        <Icon name="rotateLeft" />
      </IconButton>
      <IconButton size="md" tone="light" label={t('camera.rotateRight')} onClick={() => sceneHandle.current?.camera.rotate(1)}>
        <Icon name="rotateRight" />
      </IconButton>
      <AutoOpenSelectionToggle />
      {modern && <IconButton size="md" tone="light" label={t('dock.settings')} aria-pressed={settingsOpen} onClick={toggleSettings}>
        <Icon name="settings" />
      </IconButton>}
    </div>
  );
}
