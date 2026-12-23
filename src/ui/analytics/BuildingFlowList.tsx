import type { ReactNode } from 'react';
import { FLOW_MODES, type BuildingFlow } from '../../core';
import type { MessageKey } from '../../i18n/messages';
import { t } from '../../i18n/t';
import { MODE_COLORS } from '../../scene/analyticsRamps';
import { useUi } from '../common/hooks';
import { useBuildingLabel } from '../common/useBuildingLabel';

const sharesOf = (flow: BuildingFlow) => FLOW_MODES
  .map(mode => ({ mode, percent: Math.round(100 * flow.modes[mode] / flow.volume) }))
  .filter(({ percent }) => percent > 0);

interface BuildingFlowListProps {
  title: MessageKey;
  flows: readonly BuildingFlow[];
  color: string;
  // The selected building, titling the first list.
  heading?: ReactNode;
}

export function BuildingFlowList({ title, flows, color, heading }: BuildingFlowListProps) {
  const showBuilding = useUi(store => store.showBuilding);
  const labelOf = useBuildingLabel();
  if (flows.length === 0) return null;
  return (
    <section className="analytics-flow-list">
      {heading}
      <h4><span className="analytics-legend-swatch" aria-hidden="true" style={{ background: color }} />{t(title)}</h4>
      <ul>
        {flows.map(flow => (
          <li key={flow.id}>
            <button type="button" aria-label={`${labelOf(flow.id, flow.type)}: ${t('analytics.flows.show')}`} onClick={() => showBuilding(flow.id)}>
              {labelOf(flow.id, flow.type)}
            </button>
            <span>{flow.volume}</span>
            <span className="analytics-flow-modes">
              {sharesOf(flow).map(({ mode, percent }) => (
                <span key={mode}><i aria-hidden="true" style={{ background: MODE_COLORS[mode] }} />{t(`analytics.building.mode.${mode}` as MessageKey)} {percent} %</span>
              ))}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
