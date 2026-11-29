import { energyStats, isTaxOfficePowered, nextTaxPassAt, taxCollectionShare, type Building } from '../../core';
import { t } from '../../i18n/t';
import { formatDuration } from '../common/formatDuration';
import { useGame } from '../common/hooks';
import { LabeledList } from '../common/LabeledList';
import { UrbsAmount } from '../common/UrbsAmount';

interface NextCollectionProps {
  building: Building;
}

// The time before the next hourly pass of a Tax office and the Urbs of the last one; it reads "stopped" while the Tax office has no power.
export function NextCollection({ building }: NextCollectionProps) {
  const remaining = useGame(store => nextTaxPassAt(store.state) - store.state.lastSeen);
  const share = useGame(store => taxCollectionShare(store.state, building));
  const powered = useGame(store => isTaxOfficePowered(store.state, building, energyStats(store.state).supplied));
  return (
    <LabeledList>
      <LabeledList.Row label={t('taxOffice.nextCollection')}>{powered ? formatDuration(remaining) : t('taxOffice.stopped')}</LabeledList.Row>
      <LabeledList.Row label={t('taxOffice.share')}>{Math.round(share * 100)} %</LabeledList.Row>
      {building.taxPass ? <LabeledList.Row label={t('taxOffice.lastPass')}><UrbsAmount value={Math.round(building.taxPass.amount)} /></LabeledList.Row> : null}
    </LabeledList>
  );
}
