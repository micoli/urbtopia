import type { ReactNode } from 'react';
import type { InterfaceMode } from '../../i18n/prefsStore';
import { t } from '../../i18n/t';
import { useStore } from 'zustand';
import { prefsStore } from '../../i18n/prefsStore';
import { useUi } from '../common/hooks';
import { useSelectedBuilding } from './useSelectedBuilding';
import { PanelHeader } from '../common/PanelHeader';
import { BuildingHelp } from './BuildingHelp';
import { BuildingIcon } from './BuildingIcon';
import { BuildingSelectionSections } from './BuildingSelectionSections';
import { BuildingUsage } from './BuildingUsage';
import { BuildingModifications } from './BuildingModifications';
import { ConstructionSitePanel } from './ConstructionSitePanel';
import { AccessPanel } from './AccessPanel';
import { useSelectedAccess } from './useSelectedAccess';

export function SelectionContentPanel({ layout = 'legacy', headerActions }: { layout?: InterfaceMode; headerActions?: ReactNode } = {}) {
  const building = useSelectedBuilding();
  const select = useUi((store) => store.select);
  const debug = useStore(prefsStore, (store) => store.debug);
  const access = useSelectedAccess();
  const modern = layout !== 'legacy';
  if (!building && access) return <AccessPanel headerActions={headerActions} modern={modern} />;
  if (!building) return null;

  const title = t(`building.${building.type}`);
  const header = <PanelHeader icon={<BuildingIcon building={building} />} title={title} subtitle={modern && building.name !== title ? building.name : undefined}
    onClose={() => select(null)} debugNode={building} actions={headerActions} />;
  const debugInfo = debug ? <p className="debug-position"><code>#{building.id} ({building.x},{building.y})</code></p> : null;

  if (modern) return (
    <>
      {header}
      <div key={building.id} className="building-panel-body" role="region" aria-label={title} tabIndex={0}>
        {building.construction ? (
          <>
            <ConstructionSitePanel key={building.id} building={building} modern />
            <BuildingHelp building={building} modern />
          </>
        ) : <BuildingSelectionSections key={building.id} building={building} debugInfo={debugInfo} />}
      </div>
    </>
  );

  return (
    <>
      {header}
      {building.construction
        ? <ConstructionSitePanel key={building.id} building={building} />
        : <><BuildingUsage building={building} /><BuildingModifications building={building} /></>}
      <BuildingHelp building={building} />
    </>
  );
}
