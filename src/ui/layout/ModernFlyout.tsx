import { useId } from 'react';
import { SURFACE } from '../../core';
import { t } from '../../i18n/t';
import { BuildMenuContent } from '../build/BuildMenuContent';
import { useGame, useUi } from '../common/hooks';
import { PanelHeader } from '../common/PanelHeader';
import { NavIcon } from './NavIcon';
import type { NavAction } from './useNavActions';

const subtitles = { build: 'catalog.buildSubtitle', roads: 'catalog.networksSubtitle', land: 'catalog.landSubtitle' } as const;

export function ModernFlyout({ actions }: { actions: readonly NavAction[] }) {
  const flyout = useUi((store) => store.flyout);
  const closeFlyout = useUi((store) => store.openFlyout);
  const level = useUi((store) => store.level);
  const pickStreetView = useUi((store) => store.pickStreetView);
  const replanning = useGame((store) => store.state.replan !== undefined);
  const id = useId();
  if (!flyout || replanning) return null;
  const actionId = flyout === 'land' ? 'parcels' : flyout;
  const action = actions.find(item => item.id === actionId);
  if (!action) return null;
  const close = () => {
    closeFlyout(flyout);
    requestAnimationFrame(() => {
      const trigger = document.querySelector<HTMLElement>('.modern-rail [data-action="' + actionId + '"], .modern-radial-trigger')
        ?? document.querySelector<HTMLElement>('.modern-rail [data-action="more"]');
      trigger?.focus();
    });
  };
  return (
    <aside className="modern-flyout window-surface" aria-label={action.label} aria-controls={id} onKeyDown={(event) => {
      if (event.key !== 'Escape') return;
      event.stopPropagation();
      close();
    }}>
      <PanelHeader
        icon={<span className="modern-header-stamp" aria-hidden="true"><NavIcon action={action} /></span>}
        title={action.label}
        subtitle={t(subtitles[flyout])}
        actions={flyout === 'roads' && level === SURFACE ? (
          <button type="button" className="dock-button modern-flyout__street-view" onClick={pickStreetView}>
            <img className="nav-icon" src={`${import.meta.env.BASE_URL}assets/icons/street-view.svg`} alt="" draggable={false} />
            <span>{t('dock.streetView')}</span>
          </button>
        ) : undefined}
        onClose={close}
      />
      <div id={id} className="modern-flyout__content">
        <BuildMenuContent key={flyout} catalog />
      </div>
    </aside>
  );
}
