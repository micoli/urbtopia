import type { Building } from '../../core';
import { t } from '../../i18n/t';
import { DrawerPanel } from '../common/DrawerPanel';
import { Note } from '../common/Note';
import { InteriorButton } from '../factory/InteriorButton';

interface TaxOfficePanelProps {
  building: Building;
}

export function TaxOfficePanel({ building }: TaxOfficePanelProps) {
  return (
    <DrawerPanel>
      <Note>{t('taxOffice.intro').replace('{tier}', String(building.tier))}</Note>
      <InteriorButton building={building} />
    </DrawerPanel>
  );
}
