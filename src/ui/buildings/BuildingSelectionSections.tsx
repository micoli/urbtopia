import { useId, useRef, useState } from 'react';
import { isProductionType, type Building } from '../../core';
import { t } from '../../i18n/t';
import { ActionButton } from '../common/ActionButton';
import { Tabs } from '../common/Tabs';
import { BuildingModifications } from './BuildingModifications';
import { BuildingUsage } from './BuildingUsage';
import { PowerShortageNote } from './PowerShortageNote';

type Section = 'overview' | 'modifications';

export function BuildingSelectionSections({ building, tabbed }: { building: Building; tabbed: boolean }) {
  const [section, setSection] = useState<Section>('overview');
  const id = useId();
  const modifications = useRef<HTMLDivElement>(null);
  const productionStatus = isProductionType(building.type) ? <PowerShortageNote /> : null;
  if (!tabbed) return (
    <>
      {productionStatus}
      <ActionButton onClick={() => modifications.current?.scrollIntoView({ block: 'nearest' })}>
        {t('panel.section.modifications')}
      </ActionButton>
      <BuildingUsage building={building} />
      <div ref={modifications}><BuildingModifications building={building} /></div>
    </>
  );

  const label = t('panel.section.usage');
  return (
    <>
      <Tabs label={label} idPrefix={id} panelId={id + '-panel'} selected={section} onSelect={setSection} tabs={[
        { id: 'overview', icon: 'info', label: t('interface.selection.overview') },
        { id: 'modifications', icon: 'edit', label: t('panel.section.modifications') },
      ]} />
      <div id={id + '-panel'} role="tabpanel" aria-labelledby={id + '-' + section}>
        {section === 'overview' ? <>{productionStatus}<BuildingUsage building={building} /></> : <BuildingModifications building={building} />}
      </div>
    </>
  );
}
