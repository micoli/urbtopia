import type { ReactNode } from 'react';
import { t } from '../../i18n/t';
import { gameStore } from '../../store/gameStore';
import { ActionButton } from '../common/ActionButton';
import { ButtonRow } from '../common/ButtonRow';
import { useUi } from '../common/hooks';
import { Icon } from '../common/Icon';
import { PanelHeader } from '../common/PanelHeader';
import { PanelSection } from './PanelSection';
import { useSelectedAccess } from './useSelectedAccess';

export function AccessPanel({ headerActions, modern = false }: { headerActions?: ReactNode; modern?: boolean } = {}) {
  const access = useSelectedAccess();
  const moveAccess = useUi((store) => store.moveSelectedAccess);
  const select = useUi((store) => store.select);
  if (!access) return null;
  const { tile, rotation } = access;
  const turn = (step: 1 | 3) => gameStore.getState().send({ type: 'MovePedestrianAccess', from: tile, x: tile.x, y: tile.y, rotation: ((rotation + step) % 4) as 0 | 1 | 2 | 3 });
  const demolish = () => {
    gameStore.getState().send({ type: 'DemolishPedestrianAccess', x: tile.x, y: tile.y });
    select(null);
  };
  const icon = <Icon name="map" />;
  const content = (
    <>
      <p>{t('access.help')}</p>
      <PanelSection id="modifications" title={t('panel.section.modifications')} presentation={modern ? 'heading' : 'accordion'}>
        <ButtonRow align="stretch" spaced className="side-panel-actions">
          <ActionButton aria-label={t('panel.rotateLeft')} onClick={() => turn(1)}><Icon name="rotateLeft" /></ActionButton>
          <ActionButton aria-label={t('panel.move')} onClick={moveAccess}><Icon name="move" /></ActionButton>
          <ActionButton aria-label={t('panel.rotateRight')} onClick={() => turn(3)}><Icon name="rotateRight" /></ActionButton>
        </ButtonRow>
        <ActionButton className="mt-4" onClick={demolish}>
          <Icon name="trash" /> {t('access.demolish')}
        </ActionButton>
      </PanelSection>
    </>
  );
  return (
    <>
      <PanelHeader icon={modern ? <span className="modern-header-stamp">{icon}</span> : icon}
        title={t('access.title')} onClose={() => select(null)} debugNode={access} actions={headerActions} />
      {modern ? <div key={`${tile.x},${tile.y}`} className="building-panel-body" role="region" aria-label={t('access.title')} tabIndex={0}>{content}</div> : content}
    </>
  );
}
