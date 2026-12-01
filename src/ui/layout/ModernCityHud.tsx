import { useSyncExternalStore } from 'react';
import { climateStats } from '../../core';
import { t } from '../../i18n/t';
import { cityNameFromSeed, readRegistry, REGISTRY_KEY, subscribeCityRegistry } from '../../persistence/cities';
import { openCityId, rawSaveStore } from '../../persistence/instance';
import { useGame, useShowcase, useUi } from '../common/hooks';
import { Icon } from '../common/Icon';
import { StatChip } from '../common/StatChip';
import { UrbsStat } from '../common/UrbsStat';
import { GameClock } from '../stats/GameClock';
import { useCityHudStats, utilityStatus } from '../stats/useCityHudStats';
import {formatCompactAmount} from "../common/formatCompactAmount.ts";

const CITY_NAME_LIMIT = 20;
const characterSegmenter = new Intl.Segmenter();

function readOpenCityName() {
  return readRegistry(rawSaveStore)?.cities.find((city) => city.id === openCityId())?.name ?? null;
}

function subscribeOpenCityName(onChange: () => void) {
  const unsubscribe = subscribeCityRegistry(rawSaveStore, onChange);
  const onStorage = (event: StorageEvent) => {
    if (event.key === REGISTRY_KEY || event.key === null) onChange();
  };
  window.addEventListener('storage', onStorage);
  return () => {
    unsubscribe();
    window.removeEventListener('storage', onStorage);
  };
}

export function ModernCityHud() {
  const openCityName = useSyncExternalStore(subscribeOpenCityName, readOpenCityName, readOpenCityName);
  const visitedCityName = useShowcase(({ visit }) => visit.kind === 'visiting' ? visit.cityName : null);
  const seed = useGame((store) => store.state.seed);
  const cityName = visitedCityName ?? openCityName ?? cityNameFromSeed(seed);
  const characters = Array.from(characterSegmenter.segment(cityName), ({ segment }) => segment);
  const displayName = characters.length > CITY_NAME_LIMIT ? characters.slice(0, CITY_NAME_LIMIT).join('') + '…' : cityName;
  const { citizens, powerDemand, powerCapacity, waterDemand, waterCapacity } = useCityHudStats();
  const temperature = useGame((store) => climateStats(store.state).temperature).toFixed(1) + ' °C';
  const openSearch = useUi((store) => store.openBuildingSearch);
  const toggleStats = useUi((store) => store.toggleStats);
  const power = formatCompactAmount(powerDemand) + '/' + formatCompactAmount(powerCapacity);
  const water = formatCompactAmount(waterDemand) + '/' + formatCompactAmount(waterCapacity);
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
