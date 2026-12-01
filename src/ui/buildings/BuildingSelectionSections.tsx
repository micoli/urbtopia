import { useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import type { Building } from '../../core';
import { t } from '../../i18n/t';
import { Tabs, type TabItem } from '../common/Tabs';
import { BuildingHelp } from './BuildingHelp';
import { BuildingModifications } from './BuildingModifications';
import { BuildingUsage } from './BuildingUsage';

type Section = 'overview' | 'modifications' | 'debugInfo';

export function BuildingSelectionSections({ building, debugInfo }: { building: Building; debugInfo: ReactNode }) {
  const [section, setSection] = useState<Section>('overview');
  const id = useId();
  const page = useRef<HTMLDivElement>(null);
  const focusPage = useRef(false);
  useLayoutEffect(() => {
    const element = page.current;
    if (!element) return;
    element.closest('.building-panel-body')?.scrollTo({ top: 0 });
    if (focusPage.current) {
      focusPage.current = false;
      element.focus({ preventScroll: true });
    }
  }, [section]);

  const label = t('panel.section.usage');

  const tabs: TabItem<Section>[] = [
    { id: 'overview', icon: 'info', label: t('interface.selection.overview') },
    { id: 'modifications', icon: 'sliders', label: t('panel.section.modifications') },
  ];
  if (debugInfo) tabs.push({ id: 'debugInfo', icon: 'bug', label: 'debug' });
  return (
    <>
      <Tabs label={label} idPrefix={id} panelId={id + '-panel'} selected={section} onSelect={setSection} tabs={tabs} />
      <div className="building-panel-page" ref={page} id={id + '-panel'} role="tabpanel" aria-labelledby={id + '-' + section}>
        {section === 'overview' && <>
        <BuildingUsage building={building} modern/>
        <BuildingHelp building={building} modern/>
      </>}
        {section === 'modifications' && <>
        <BuildingModifications building={building} modern/>
      </>}
        {section === 'debugInfo' && <>
        {debugInfo}
      </>}

      </div>
    </>
  );
}
