import { isProductionType } from '../../core';
import { PowerShortageNote } from '../buildings/PowerShortageNote';
import { useEffect, useState } from 'react';
import { useStore } from 'zustand';
import { prefsStore, type InterfaceMode } from '../../i18n/prefsStore';
import { t } from '../../i18n/t';
import { useUi } from '../common/hooks';
import { Icon } from '../common/Icon';
import { IconButton } from '../common/IconButton';
import { SelectionContentPanel } from '../buildings/SelectionContentPanel';
import { useSelectedBuilding } from '../buildings/useSelectedBuilding';
import { useSelectedAccess } from '../buildings/useSelectedAccess';
import { SelectionMiniBar } from './SelectionMiniBar';
import { useSelectionExpansion } from './useSelectionExpansion';

export function ModernSelection({ mode }: { mode: Exclude<InterfaceMode, 'legacy'> }) {
  const { expanded, expand, key } = useSelectionExpansion();
  const autoOpen = useStore(prefsStore, (store) => store.autoOpenSelection);
  const [collapsedKey, setCollapsedKey] = useState<string | null>(null);
  const building = useSelectedBuilding();
  const access = useSelectedAccess();
  const showBuilding = useUi((store) => store.showBuilding);
  const showTile = useUi((store) => store.showTile);
  useEffect(() => { setCollapsedKey(null); }, [key, autoOpen]);

  if (!key) return null;
  if (!expanded || collapsedKey === key) {
    return <div className="side-panel-mini modern-selection-mini">
      <SelectionMiniBar summary={building && isProductionType(building.type) ? <PowerShortageNote inline /> : undefined} onExpand={() => { setCollapsedKey(null); expand(); }} />
    </div>;
  }
  return (
    <aside className="side-panel modern-selection">
      <SelectionContentPanel layout={mode} headerActions={
        <>
          <IconButton label={t('interface.selection.center')} onClick={() => {
            if (building) showBuilding(building.id);
            else if (access) showTile(access.tile);
          }}><Icon name="recenter" /></IconButton>
          <IconButton label={t('interface.selection.collapse')} onClick={() => setCollapsedKey(key)}>
            <Icon name="chevronDown" />
          </IconButton>
        </>
      } />
    </aside>
  );
}
