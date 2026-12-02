import type { Building } from '../../core';
import { t } from '../../i18n/t';
import { Icon } from '../common/Icon';
import { UrbsStat } from '../common/UrbsStat';
import { useInteriorIndicators } from './useInteriorIndicators';

interface InteriorStatsProps {
  factory: Building;
  showUrbs?: boolean;
}

// What sits at the top of the main menu of a Factory interior: the Urbs, then in one box the Machines that are linked, the levers the building has and the power the Motors draw.
export function InteriorStats({ factory, showUrbs = true }: InteriorStatsProps) {
  const { machines, linked, power, circuits, effects } = useInteriorIndicators(factory);
  return (
    <>
      {showUrbs && <UrbsStat />}
      <div className="dock-stat dock-stat--rates">
        <span className="dock-rate" title={t(circuits === undefined ? 'factory.interior.linked' : 'factory.interior.circuits')}>
          <Icon name="production" />
          {circuits === undefined ? `${linked} / ${machines}` : circuits}
        </span>
        {effects.map(effect => (
          <span key={effect.id} className="dock-rate" title={t(effect.label)}>
            <Icon name={effect.icon} />
            {effect.value}
          </span>
        ))}
        {circuits === undefined ? <span className="dock-rate" title={t('factory.interior.power')}>
          <Icon name="power" />
          {power.toFixed(1)}
        </span> : null}
      </div>
    </>
  );
}
