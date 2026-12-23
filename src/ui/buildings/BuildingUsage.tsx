import {
    greenProfileOf,
    isArenaType,
    isAttraction,
    isShowType,
    isSportVenueType,
    isStadiumType,
    sportRulesOf,
    isFacilityType,
    isProductionType,
    canBeNamed,
  isTransitStopType,
    isUtilityType,
    kindOf,
    type Building
} from '../../core';
import { t } from '../../i18n/t';
import { ReachToggle } from '../common/ReachToggle';
import { TownHallPanel } from '../politics/TownHallPanel';
import { ArenaPanel } from './ArenaPanel';
import { AttractionPanel } from './AttractionPanel';
import { BuildingAccess } from './BuildingAccess';
import { BuildingJobs } from './BuildingJobs';
import { BuildingProductionOverview } from './BuildingProductionOverview';
import { SportCourtVisitors } from './SportCourtVisitors';
import { CoalPlantPanel } from './CoalPlantPanel';
import { EcologicalBuildingPanel } from './EcologicalBuildingPanel';
import { FacilityPanel } from './FacilityPanel';
import { PanelSection } from './PanelSection';
import { PANEL_BY_KIND } from './panelsByKind';
import { useFeatureFlag } from '../../featureFlags/useFeatureFlag';
import { ClubPanel } from '../club/ClubPanel';
import { ShowPanel } from './ShowPanel';
import { StadiumPanel } from './StadiumPanel';
import { StopLineButtons } from './StopLineButtons';
import { BuildingNameField } from './BuildingNameField';
import { UtilityPanel } from './UtilityPanel';
import { TradePortPanel } from './TradePortPanel';
import {isSportType} from "../../core/leisure/sportVenues.ts";

export function BuildingUsage({ building, modern = false }: { building: Building; modern?: boolean }) {
  const clubs = useFeatureFlag('clubs');
  const kind = kindOf(building.type);
  const KindPanel = kind ? PANEL_BY_KIND[kind] : undefined;
  const solarInHomePanel = modern && kind === 'home';
  const isEcologicalBuilding = greenProfileOf(building.type) || ['solar', 'battery', 'backup'].includes(building.type) || isTransitStopType(building.type) || (building.solar && !solarInHomePanel);
  const ecology = isEcologicalBuilding ? <EcologicalBuildingPanel building={building} showInstalledSolar={!solarInHomePanel} /> : null;
  const showEcologyWithIndicators = modern && building.solar;
  const indicators = <><BuildingAccess building={building} /><BuildingJobs building={building} /></>;
  return (
    <PanelSection id="usage" title={t('panel.section.usage')} presentation={modern ? 'plain' : 'accordion'}>
      {canBeNamed(building.type) ? <BuildingNameField building={building} /> : null}
      {modern && isProductionType(building.type) && <BuildingProductionOverview building={building} />}
      {modern && indicators}
      {showEcologyWithIndicators && ecology}
      {KindPanel ? <KindPanel building={building} modern={modern} /> : null}
      {!modern && indicators}
      {isTransitStopType(building.type) ? <StopLineButtons building={building} /> : null}
      {!showEcologyWithIndicators && ecology}
      {isSportType(building) && <SportCourtVisitors building={building} />}
      {isSportVenueType(building.type) ? <ReachToggle /> : null}
      {isAttraction(building) ? <AttractionPanel building={building} /> : null}
      {isArenaType(building.type) && !isAttraction(building) ? <ArenaPanel building={building} /> : null}
      {clubs && sportRulesOf(building.type) ? <ClubPanel building={building} /> : null}
      {isStadiumType(building.type) ? <StadiumPanel building={building} /> : null}
      {isShowType(building.type) ? <ShowPanel building={building} /> : null}
      {isFacilityType(building.type) ? <FacilityPanel building={{ ...building, type: building.type }} /> : null}
      {building.type === 'townHall' ? <TownHallPanel building={building} /> : null}
      {isUtilityType(building.type) ? <UtilityPanel building={building} type={building.type} /> : null}
      {building.type === 'coalPlant' ? <CoalPlantPanel building={building} /> : null}
      {building.type === 'tradePort' ? <TradePortPanel building={building} /> : null}
    </PanelSection>
  );
}
