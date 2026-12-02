import { useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Tabs, type TabItem } from '../common/Tabs';

interface SelectionPanelTabsProps<Section extends string> {
  label: string;
  tabs: readonly TabItem<Section>[];
  initial: Section;
  children: (section: Section) => ReactNode;
}

export function SelectionPanelTabs<Section extends string>({ label, tabs, initial, children }: SelectionPanelTabsProps<Section>) {
  const [section, setSection] = useState(initial);
  const id = useId();
  const page = useRef<HTMLDivElement>(null);
  const current = tabs.some((tab) => tab.id === section) ? section : initial;

  useLayoutEffect(() => {
    page.current?.scrollTo({ top: 0 });
  }, [current]);

  return (
    <div className="building-panel-body building-panel-body--tabbed">
      <Tabs label={label} idPrefix={id} panelId={id + '-panel'} selected={current} onSelect={setSection} tabs={tabs} />
      <div className="building-panel-page" ref={page} id={id + '-panel'} role="tabpanel" aria-labelledby={id + '-' + current} tabIndex={0}>
        {children(current)}
      </div>
    </div>
  );
}
