import type { GameState, TransitReachFacilityFigures } from '../../core';
import { buildingLabel } from '../../i18n/placeLabel';
import { t } from '../../i18n/t';

export function TransitReachFacilityTable({ state, facilities }: { state: GameState; facilities: readonly TransitReachFacilityFigures[] }) {
  const labelOf = ({ id, type }: TransitReachFacilityFigures) => {
    const building = state.buildings.find((candidate) => candidate.id === id);
    return building ? buildingLabel(state, building) : t(`building.${type}`);
  };
  return (
    <div className="codex-economy-scroll">
      <table className="codex-economy">
        <thead>
          <tr>
            <th scope="col">{t('codex.transitReach.facility')}</th>
            <th scope="col">{t('codex.transitReach.homes')}</th>
          </tr>
        </thead>
        <tbody>
          {facilities.map(facility => (
            <tr key={facility.id}>
              <th scope="row">{labelOf(facility)}</th>
              <td>{facility.homes}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
