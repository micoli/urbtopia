import { t } from '../../i18n/t';
import { gameStore } from '../../store/gameStore';
import { officeYieldMultiplierOf } from '../../core';
import { collectBadgeLabel } from '../collect/CollectBadge';
import { formatCompactAmount } from './formatCompactAmount';
import { useGame } from './hooks';
import { uncollectedUrbsOf, useUncollectedUrbs } from './useUncollectedUrbs';
import { toastStore } from '../../store/toastStore';
import { useDoubleTap } from './useDoubleTap';
import { UrbsSymbol } from './UrbsSymbol';
import { Icon } from './Icon';

function collectPendingUrbs() {
  const { state, send } = gameStore.getState();
  const officeYield = officeYieldMultiplierOf(state);
  const collected = uncollectedUrbsOf(state);
  if (collected === 0) return toastStore.getState().show('collect.nothing');
  const buildingIds = state.buildings.filter((building) => typeof collectBadgeLabel(building, officeYield) === 'number').map((building) => building.id);
  send({ type: 'CollectMany', buildingIds });
  toastStore.getState().showText(t('collect.all').replace('{amount}', formatCompactAmount(collected)));
}

export function UrbsStat({ split = false }: { split?: boolean }) {
  const urbs = useGame((store) => store.state.urbs);
  const uncollected = useUncollectedUrbs();
  const onPointerUp = useDoubleTap(collectPendingUrbs);
  const balance = (
    <>
      <span className="dock-stat-value">{formatCompactAmount(urbs)}</span>
      <span className="dock-stat-label">
        <UrbsSymbol />
      </span>
    </>
  );
  const pending = (
    <span className="dock-stat-pending" title={t('stat.uncollected')}>
      +{formatCompactAmount(uncollected)}
    </span>
  );

  return (
    <div className={split ? 'dock-stat dock-stat--split' : 'dock-stat'} title={t('stat.urbs')} onDoubleClick={collectPendingUrbs} onPointerUp={onPointerUp}>
      {split ? (
        <>
          <span className="dock-stat__column">{balance}</span>
          <span className="dock-stat__column"><Icon name="money" />{pending}<UrbsSymbol /></span>
        </>
      ) : <>{balance}{pending}</>}
    </div>
  );
}
