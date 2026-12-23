import type { ReactNode } from 'react';
import type { InterfaceMode } from '../../i18n/prefsStore';
import { buildingName } from '../../i18n/buildingName';
import { t } from '../../i18n/t';
import { useGame, useUi } from '../common/hooks';
import { useSelectedBuilding } from './useSelectedBuilding';
import { PanelHeader } from '../common/PanelHeader';
import { BuildingHelp } from './BuildingHelp';
import { BuildingIcon } from './BuildingIcon';
import { BuildingSelectionSections } from './BuildingSelectionSections';
import { BuildingTitle } from './BuildingTitle';
import { BuildingUsage } from './BuildingUsage';
import { BuildingModifications } from './BuildingModifications';
import { ConstructionSitePanel } from './ConstructionSitePanel';
import { AccessPanel } from './AccessPanel';
import { useSelectedAccess } from './useSelectedAccess';

export function SelectionContentPanel({ layout = 'legacy', headerActions }: { layout?: InterfaceMode; headerActions?: ReactNode } = {}) {
  const building = useSelectedBuilding();
  const seed = useGame((store) => store.state.seed);
  const select = useUi((store) => store.select);
  const access = useSelectedAccess();
  const modern = layout !== 'legacy';
  if (!building && access) return <AccessPanel headerActions={headerActions} modern={modern} />;
  if (!building) return null;

  const type = t(`building.${building.type}`);
  const title = buildingName(seed, building);
  const header = <PanelHeader
      icon={<BuildingIcon building={building}/>}
      title={title}
      heading={<BuildingTitle key={building.id} building={building} />}
      subtitle={title === type ? undefined : type}
      onClose={() => select(null)}
      actions={headerActions}
  />;

  if (modern) return (
    <>
      {header}
      <BuildingSelectionSections key={building.id} building={building} />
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
