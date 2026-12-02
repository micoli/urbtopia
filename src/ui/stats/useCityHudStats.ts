import { useShallow } from 'zustand/react/shallow';
import { energyStats, totalCitizens, utilityCapacity, utilityDemand } from '../../core';
import { useGame } from '../common/hooks';

export function utilityStatus(demand: number, capacity: number): 'normal' | 'warning' | 'critical' {
  if (demand === 0) return 'normal';
  if (demand >= capacity) return 'critical';
  if (demand >= capacity * 0.8) return 'warning';
  return 'normal';
}

export function useCityHudStats() {
  return useGame(useShallow(({ state }) => {
    const capacity = utilityCapacity(state);
    return {
      citizens: totalCitizens(state),
      powerDemand: Number(energyStats(state).demand.toFixed(1)),
      powerCapacity: Number(capacity.power.toFixed(1)),
      waterDemand: utilityDemand(state).water,
      waterCapacity: capacity.water,
    };
  }));
}
