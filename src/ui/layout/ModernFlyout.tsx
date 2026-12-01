import { useId } from 'react';
import { t } from '../../i18n/t';
import { BuildMenuContent } from '../build/BuildMenuContent';
import { useGame, useUi } from '../common/hooks';
import { PanelHeader } from '../common/PanelHeader';

const titles = { build: 'dock.build', roads: 'dock.networks', land: 'dock.parcels' } as const;

export function ModernFlyout() {
  const flyout = useUi((store) => store.flyout);
  const closeFlyout = useUi((store) => store.openFlyout);
  const replanning = useGame((store) => store.state.replan !== undefined);
  const id = useId();
  if (!flyout || replanning) return null;
  const close = () => {
    closeFlyout(flyout);
    requestAnimationFrame(() => {
      const action = flyout === 'land' ? 'parcels' : flyout;
      const trigger = document.querySelector<HTMLElement>('.modern-rail [data-action="' + action + '"], .modern-radial-trigger')
        ?? document.querySelector<HTMLElement>('.modern-rail [data-action="more"]');
      trigger?.focus();
    });
  };
  return (
    <aside className="modern-flyout" aria-label={t(titles[flyout])} aria-controls={id} onKeyDown={(event) => {
      if (event.key !== 'Escape') return;
      event.stopPropagation();
      close();
    }}>
      <PanelHeader title={t(titles[flyout])} onClose={close} />
      <div id={id} className="modern-flyout__content">
        <BuildMenuContent key={flyout} catalog />
      </div>
    </aside>
  );
}
