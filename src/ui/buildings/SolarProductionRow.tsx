import { energySavingOf, energyStats, homePower, solarPanelsCapacity, type Building } from '../../core';
import { productionFactors } from '../../core/environment/energy';
import { t } from '../../i18n/t';
import { DrawerPanel } from '../common/DrawerPanel';
import { useGame } from '../common/hooks';

export function SolarProductionRow({ building, showHomeDemand = false }: { building: Building; showHomeDemand?: boolean }) {
  const state = useGame((store) => store.state);
  const production = solarPanelsCapacity(building) * productionFactors(state.lastSeen + (state.timeOffset ?? 0)).solar;
  const transfers = energyStats(state).transfers.filter(({ from, to }) => from === building.id || to === building.id);
  return (
    <DrawerPanel.LabelValue label={t('eco.solar')} value={production.toFixed(1) + ' / h'}>
      {showHomeDemand && <p>{t('eco.demand')}: {homePower(building, energySavingOf(state)).toFixed(1)}</p>}
      {transfers.map(({ from, to, amount }) => <p key={`${from}-${to}`}>#{from} → #{to}: {amount.toFixed(2)}</p>)}
    </DrawerPanel.LabelValue>
  );
}
