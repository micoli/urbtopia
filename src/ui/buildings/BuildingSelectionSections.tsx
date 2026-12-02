import { useStore } from 'zustand';
import type { Building } from '../../core';
import { prefsStore } from '../../i18n/prefsStore';
import { t } from '../../i18n/t';
import { CopyJsonButton } from '../common/CopyJsonButton';
import type { TabItem } from '../common/Tabs';
import { BuildingHelp } from './BuildingHelp';
import { BuildingModifications } from './BuildingModifications';
import { BuildingUsage } from './BuildingUsage';
import { ConstructionSitePanel } from './ConstructionSitePanel';
import { SelectionPanelTabs } from './SelectionPanelTabs';

type Section = 'overview' | 'modifications' | 'help' | 'debugInfo';

export function BuildingSelectionSections({ building }: { building: Building }) {
  const debug = useStore(prefsStore, (store) => store.debug);
  const tabs: TabItem<Section>[] = [
    { id: 'overview', icon: 'info', label: t('interface.selection.overview') },
  ];
  if (!building.construction) tabs.push({ id: 'modifications', icon: 'sliders', label: t('panel.section.modifications') });
  tabs.push({ id: 'help', icon: 'book', label: t('panel.section.help') });
  if (debug && !building.construction) tabs.push({ id: 'debugInfo', icon: 'bug', label: '' });

  return (
    <SelectionPanelTabs label={t('panel.section.usage')} initial="overview" tabs={tabs}>
      {(section) => {
        if (section === 'help') return <BuildingHelp building={building} inTab />;
        if (section === 'modifications') return <BuildingModifications building={building} modern />;
        if (section === 'debugInfo') return (
          <>
            <p className="debug-position"><code>#{building.id} ({building.x},{building.y})</code></p>
            <CopyJsonButton node={building} />
          </>
        );
        if (building.construction) return <ConstructionSitePanel building={building} modern />;
        return <BuildingUsage building={building} modern />;
      }}
    </SelectionPanelTabs>
  );
}
