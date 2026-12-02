import type { Building } from '../../core';
import { t } from '../../i18n/t';
import { NavIcon } from '../layout/NavIcon';
import { interiorBreakerImage, toggleInteriorBreaker } from '../venue/venueActions';

interface BreakerSwitchProps {
  building: Building;
}

export function BreakerSwitch({ building }: BreakerSwitchProps) {
  const on = !building.breakerOff;
  return (
    <button type="button" role="switch" aria-checked={on} data-action="breaker" className="dock-button" onClick={() => toggleInteriorBreaker(building)}>
      <NavIcon action={{ icon: 'power', image: interiorBreakerImage(building) }} />
      <span>{t('interior.breaker')}</span>
    </button>
  );
}
