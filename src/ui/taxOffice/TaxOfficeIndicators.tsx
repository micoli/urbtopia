import { taxCollectionShare, type Building } from '../../core';
import { t } from '../../i18n/t';
import { useGame } from '../common/hooks';
import { LabeledList } from '../common/LabeledList';
import { useInteriorIndicators } from '../factory/useInteriorIndicators';

interface TaxOfficeIndicatorsProps {
  factory: Building;
}

// The indicators of the Administrative interior: the Machines that are linked, the share of what the Homes and Offices hold that the Tax office collects, and the power the Motors draw. It has no speed.
export function TaxOfficeIndicators({ factory }: TaxOfficeIndicatorsProps) {
  const { machines, linked, power } = useInteriorIndicators(factory);
  const share = useGame(store => taxCollectionShare(store.state, factory));
  return (
    <LabeledList>
      <LabeledList.Row label={t('factory.interior.linked')}>{linked} / {machines}</LabeledList.Row>
      <LabeledList.Row label={t('taxOffice.collection')}>{Math.round(share * 100)} %</LabeledList.Row>
      <LabeledList.Row label={t('factory.interior.power')}>{power.toFixed(1)}</LabeledList.Row>
    </LabeledList>
  );
}
