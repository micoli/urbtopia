import {
    buildingSaleRefund,
    canHaveSolarPanels,
    isRepaintableType,
    maxTierOf,
    natureModelOf,
    type Building,
} from '../../core';
import { t } from '../../i18n/t';
import { DrawerPanel } from '../common/DrawerPanel';
import { UpgradeSection } from '../common/UpgradeSection';
import { DecorationRotation } from './DecorationRotation';
import { FrontRotation } from './FrontRotation';
import { PanelSection } from './PanelSection';
import { RepaintRow } from './RepaintRow';
import { SolarPanelsRow } from './SolarPanelsRow';
import {ActionButton} from "../common/ActionButton.tsx";
import {Icon} from "../common/Icon.tsx";
import {UrbsAmount} from "../common/UrbsAmount.tsx";
import {useUi} from "../common/hooks.ts";

export function BuildingModifications({ building, modern = false }: { building: Building; modern?: boolean }) {
  const sellSelected = useUi((store) => store.sellSelected);
  const refund = buildingSaleRefund(building);
  return (
    <PanelSection id="modifications" title={t('panel.section.modifications')} presentation={modern ? 'plain' : 'accordion'}>
      {modern && <DrawerPanel>
        <DrawerPanel.LabelValue icon="layers" label={t('home.tier')} value={`${building.tier} / ${maxTierOf(building.type)}`} />
        <DrawerPanel.LabelValue icon="money" label={t('panel.refund')} value={<UrbsAmount value={refund} />} />
      </DrawerPanel>}
      {natureModelOf(building.type)?.[2] === 'decoration' ? <DecorationRotation building={building} /> : null}
      <FrontRotation building={building} />
      {isRepaintableType(building.type) ? <RepaintRow building={building} showCurrent={modern} /> : null}
      {canHaveSolarPanels(building.type) ? <SolarPanelsRow building={building} /> : null}
      <UpgradeSection building={building} />
      <ActionButton className="mt-4" onClick={sellSelected}>
        <Icon name="trash" /> {t('panel.sell')}{!modern && <> +<UrbsAmount value={refund} /></>}
      </ActionButton>
    </PanelSection>
  );
}
