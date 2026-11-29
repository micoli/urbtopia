import { t } from '../../i18n/t';
import { useStore } from 'zustand';
import { prefsStore } from '../../i18n/prefsStore';
import { useUi } from '../common/hooks';
import { useSelectedBuilding } from './useSelectedBuilding';
import { PanelHeader } from '../common/PanelHeader';
import { BuildingHelp } from './BuildingHelp';
import { BuildingIcon } from './BuildingIcon';
import { BuildingModifications } from './BuildingModifications';
import { BuildingUsage } from './BuildingUsage';
import { ConstructionSitePanel } from './ConstructionSitePanel';
import { AccessPanel } from './AccessPanel';
import { useSelectedAccess } from './useSelectedAccess';

export function SelectionContentPanel() {
  const building = useSelectedBuilding();
  const select = useUi((store) => store.select);
  const debug = useStore(prefsStore, (store) => store.debug);
  const access = useSelectedAccess();
  if (!building && access) return <AccessPanel />;
  if (!building) return null;

  return (
    <>
      <PanelHeader icon={<BuildingIcon building={building} />} title={t(`building.${building.type}`)} onClose={() => select(null)} debugNode={building} />
      {debug ? <><p className="debug-position"><code>#{building.id} ({building.x},{building.y})</code></p></> : null}
      {building.construction
        ? <ConstructionSitePanel key={building.id} building={building} />
        : <><BuildingUsage building={building} /><BuildingModifications building={building} /></>}
      <BuildingHelp building={building} />
    </>
  );
}
