import { energyStats, isTaxOfficePowered, nextTaxPassAt, type Building } from '../../core';
import { t } from '../../i18n/t';
import { formatDuration } from '../common/formatDuration';
import { useGame } from '../common/hooks';
import { UrbsStat } from '../common/UrbsStat';

interface TaxOfficeStatsProps {
  building: Building;
  showUrbs?: boolean;
}

// What sits at the top of the main menu of the Administrative interior: the Urbs and the time before the next collection.
export function TaxOfficeStats({ building, showUrbs = true }: TaxOfficeStatsProps) {
  const remaining = useGame(store => nextTaxPassAt(store.state) - store.state.lastSeen);
  const powered = useGame(store => isTaxOfficePowered(store.state, building, energyStats(store.state).supplied));
  return (
    <>
      {showUrbs && <UrbsStat />}
      <div className="dock-stat" title={t('taxOffice.nextCollection')}>
        <span className="dock-stat-value">{powered ? formatDuration(remaining) : t('taxOffice.stopped')}</span>
        <span className="dock-stat-label">{t('taxOffice.nextCollection')}</span>
      </div>
    </>
  );
}
