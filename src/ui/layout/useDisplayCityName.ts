import { useSyncExternalStore } from 'react';
import { cityNameFromSeed, readRegistry, REGISTRY_KEY, subscribeCityRegistry } from '../../persistence/cities';
import { openCityId, rawSaveStore } from '../../persistence/instance';
import { useGame, useShowcase } from '../common/hooks';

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

export function useDisplayCityName() {
  const openCityName = useSyncExternalStore(subscribeOpenCityName, readOpenCityName, readOpenCityName);
  const visitedCityName = useShowcase(({ visit }) => visit.kind === 'visiting' ? visit.cityName : null);
  const seed = useGame((store) => store.state.seed);
  return visitedCityName ?? openCityName ?? cityNameFromSeed(seed);
}
