import { t } from '../../i18n/t';
import { sceneHandle } from '../../store/sceneHandle';
import { IconButton } from '../common/IconButton';
import { CompassDial } from './CompassDial';

export function CompassButton() {
  return (
    <IconButton size="md" tone="light" className="compass-button" label={t('compass.reset')} title={t('compass.reset')} onClick={() => sceneHandle.current?.camera.resetOrientation()}>
      <CompassDial />
    </IconButton>
  );
}
