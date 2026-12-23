import { canBeNamed, maxTierOf, type Building } from '../../core';
import { buildingName } from '../../i18n/buildingName';
import { placeLabel } from '../../i18n/placeLabel';
import { useGame } from '../common/hooks';
import { ProductionChainBuildingIcon } from '../codex/ProductionChainBuildingIcon';
import { progressColor } from '../common/progressColor';
import { Icon } from '../common/Icon';

interface BuildingSearchGroupProps {
  type: Building['type'];
  name: string;
  buildings: Building[];
  expanded: boolean;
  onToggle: () => void;
  onChoose: (building: Building) => void;
}

function levelProgress({ type, tier }: Building): number {
  return (tier - 1) / (maxTierOf(type) - 1);
}

export function BuildingSearchGroup({ type, name, buildings, expanded, onToggle, onChoose }: BuildingSearchGroupProps) {
  const seed = useGame((store) => store.state.seed);
  const ownedParcels = useGame((store) => store.state.ownedParcels);
  const upgradable = maxTierOf(type) > 1;
  return (
    <li className="building-search-group">
      <button type="button" className="building-search-branch" aria-expanded={expanded} onClick={onToggle}>
        <span className="building-search-chevron" aria-hidden="true"><Icon name={expanded ? 'chevronDown' : 'chevronRight'} /></span>
        <ProductionChainBuildingIcon building={type} />
        <span className="building-search-name">{name}</span>
        <span className="building-search-count">{buildings.length}</span>
      </button>
      {expanded ? (
        <ul className="building-search-results">
          {buildings.map((building) => (
            <li key={building.id}>
              <button type="button" className="building-search-result" onClick={() => onChoose(building)}>
                <span className="building-search-name">
                  {canBeNamed(type) ? buildingName(seed, building) : null}
                  <small className="building-search-place">{placeLabel(ownedParcels, building)}</small>
                </span>
                {upgradable ? (
                  <span className="building-search-level" style={{ background: progressColor(levelProgress(building), 0.85) }}>
                    {building.tier}
                  </span>
                ) : null}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </li>
  );
}
