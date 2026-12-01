import { useId, useLayoutEffect, useRef, useState } from 'react';
import type { Building } from '../../core';
import { t } from '../../i18n/t';
import { Tabs, type TabItem } from '../common/Tabs';
import { BuildingHelp } from './BuildingHelp';
import { BuildingModifications } from './BuildingModifications';
import { BuildingUsage } from './BuildingUsage';
import {CopyJsonButton} from "../common/CopyJsonButton.tsx";
import { useStore } from 'zustand';
import { prefsStore } from '../../i18n/prefsStore';

type Section = 'overview' | 'modifications' | 'debugInfo';

export function BuildingSelectionSections({ building }: { building: Building }) {
  const [section, setSection] = useState<Section>('overview');
  const id = useId();
  const page = useRef<HTMLDivElement>(null);
  const debug = useStore(prefsStore, (store) => store.debug);
  const debugInfo = debug ? <p className="debug-position"><code>#{building.id} ({building.x},{building.y})</code></p> : null;
  const current: Section = section === 'debugInfo' && !debug ? 'overview' : section;
  useLayoutEffect(() => {
    page.current?.scrollTo({ top: 0 });
  }, [current]);

  const label = t('panel.section.usage');

  const tabs: TabItem<Section>[] = [
    { id: 'overview', icon: 'info', label: t('interface.selection.overview') },
    { id: 'modifications', icon: 'sliders', label: t('panel.section.modifications') },
    ...(debug ? [{ id: 'debugInfo', icon: 'bug', label: '' } as const] : [])
  ];
  return <div className="building-panel-body building-panel-body--tabbed">
    <Tabs label={label} idPrefix={id} panelId={id + '-panel'} selected={current} onSelect={setSection} tabs={tabs} />
    <div className="building-panel-page" ref={page} id={id + '-panel'} role="tabpanel" aria-labelledby={id + '-' + current} tabIndex={0}>
      {current === 'overview' && <>
        <BuildingUsage building={building} modern/>
        <BuildingHelp building={building} modern/>
      </>}
      {current === 'modifications' && <>
        <BuildingModifications building={building} modern/>
      </>}
      {current === 'debugInfo' && <>
        {debugInfo}
        <CopyJsonButton node={building} />
      </>}
    </div>
  </div>;
}
