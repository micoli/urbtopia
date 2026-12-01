import { useId } from 'react';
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
    <aside className="modern-flyout" aria-label={action.label} aria-controls={id} onKeyDown={(event) => {
      if (event.key !== 'Escape') return;
      event.stopPropagation();
      close();
    }}>
      <PanelHeader
        icon={<span className="modern-flyout__stamp" aria-hidden="true"><NavIcon action={action} /></span>}
        title={action.label}
        subtitle={t(subtitles[flyout])}
        onClose={close}
      />
      <div id={id} className="modern-flyout__content">
        <BuildMenuContent key={flyout} catalog />
      </div>
    </aside>
  );
}
