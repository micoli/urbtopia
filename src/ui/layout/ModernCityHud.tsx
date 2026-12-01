import { climateStats } from '../../core';
import { t } from '../../i18n/t';
import { useGame, useUi } from '../common/hooks';
import { Icon } from '../common/Icon';
import { StatChip } from '../common/StatChip';
import { UrbsStat } from '../common/UrbsStat';
import { GameClock } from '../stats/GameClock';
import { useCityHudStats, utilityStatus } from '../stats/useCityHudStats';

export function ModernCityHud() {
  const { citizens, powerDemand, powerCapacity, waterDemand, waterCapacity } = useCityHudStats();
  const temperature = useGame((store) => climateStats(store.state).temperature).toFixed(1) + ' °C';
  const openSearch = useUi((store) => store.openBuildingSearch);
  const toggleStats = useUi((store) => store.toggleStats);
  const power = powerDemand + '/' + powerCapacity;
  const water = waterDemand + '/' + waterCapacity;
  return (
    <header className="modern-city-hud" onClick={(event) => {
      if (!(event.target instanceof Element) || event.target.closest('.dock-stat, button')) return;
      openSearch();
    }}>
      <div className="modern-city-hud__row">
        <GameClock />
        <button type="button" className="modern-city-hud__shortcut" aria-label={t('eco.title')} onClick={toggleStats}>
          <Icon name="stats" />
        </button>
      </div>
      <div className="modern-city-hud__row">
        <UrbsStat />
        <button type="button" className="modern-city-hud__shortcut" aria-label={t('stat.citizens') + ': ' + citizens} title={t('search.title')} onClick={openSearch}>
          <Icon name="citizens" /> {citizens}
        </button>
      </div>
      <div className="modern-city-hud__row">
        <StatChip icon="power" value={power} title={t('stat.power') + ': ' + power} tone={utilityStatus(powerDemand, powerCapacity)} labelled />
        <StatChip icon="water" value={water} title={t('stat.water') + ': ' + water} tone={utilityStatus(waterDemand, waterCapacity)} labelled />
        <StatChip icon="temperature" value={temperature} title={t('eco.temperature') + ': ' + temperature} labelled />
      </div>
    </header>
  );
}
