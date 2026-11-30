import { t } from '../../i18n/t';
import { useUi } from '../common/hooks';
import { GameClock } from './GameClock';
import { StatChip } from '../common/StatChip';

import { useCityHudStats, utilityStatus } from './useCityHudStats';

export function CityStats() {
  const { citizens, powerDemand, powerCapacity, waterDemand, waterCapacity } = useCityHudStats();
  const toggleSearch = useUi((store) => store.toggleBuildingSearch);
  const powerLabel = `${t('stat.power')}: ${powerDemand}/${powerCapacity}`;
  const waterLabel = `${t('stat.water')}: ${waterDemand}/${waterCapacity}`;
  return (
    <button className="city-stats" aria-label={t('eco.title')} onClick={toggleSearch}>
      <GameClock />
      <StatChip icon="citizens" value={citizens} title={t('stat.citizens')} />
      <StatChip icon="power" value={powerDemand} title={powerLabel} tone={utilityStatus(powerDemand, powerCapacity)} labelled />
      <StatChip icon="water" value={waterDemand} title={waterLabel} tone={utilityStatus(waterDemand, waterCapacity)} labelled />
    </button>
  );
}
