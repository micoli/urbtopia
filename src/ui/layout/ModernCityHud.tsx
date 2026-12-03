import { climateStats } from '../../core';
import { t } from '../../i18n/t';
import { useGame, useUi } from '../common/hooks';
import { Icon } from '../common/Icon';
import { StatChip } from '../common/StatChip';
import { UrbsStat } from '../common/UrbsStat';
import { GameClock } from '../stats/GameClock';
import { useCityHudStats } from '../stats/useCityHudStats';
import { useDisplayCityName } from './useDisplayCityName';

const CITY_NAME_LIMIT = 20;
const characterSegmenter = new Intl.Segmenter();

export function ModernCityHud() {
  const cityName = useDisplayCityName();
  const characters = Array.from(characterSegmenter.segment(cityName), ({ segment }) => segment);
  const displayName = characters.length > CITY_NAME_LIMIT ? characters.slice(0, CITY_NAME_LIMIT).join('') + '…' : cityName;
  const { citizens } = useCityHudStats();
  const temperature = useGame((store) => climateStats(store.state).temperature).toFixed(1) + ' °C';
  const openSearch = useUi((store) => store.openBuildingSearch);
  const toggleStats = useUi((store) => store.toggleStats);
  return (
    <header className="modern-city-hud" onClick={(event) => {
      if (!(event.target instanceof Element) || event.target.closest('.dock-stat, button')) return;
      openSearch();
    }}>
      <div className="modern-city-hud__row">
        <img className="nav-icon" src={`${import.meta.env.BASE_URL}assets/icons/town-management.png`} alt="" draggable={false} />
        <strong className="modern-city-hud__name" title={cityName}>
          <span aria-hidden="true">{displayName}</span>
          <span className="sr-only">{cityName}</span>
        </strong>
        <GameClock />
        <button type="button" className="modern-city-hud__shortcut" aria-label={t('eco.title')} onClick={toggleStats}>
          <Icon name="stats" />
        </button>
      </div>
      <div className="modern-city-hud__row modern-city-hud__row--metrics">
        <UrbsStat split />
        <button type="button" className="modern-city-hud__shortcut" aria-label={t('stat.citizens') + ': ' + citizens} title={t('search.title')} onClick={openSearch}>
          <Icon name="citizens" /> {citizens}
        </button>
        <StatChip icon="temperature" value={temperature} title={t('eco.temperature') + ': ' + temperature} labelled />
      </div>
    </header>
  );
}
