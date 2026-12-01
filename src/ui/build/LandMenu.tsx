import { useState } from 'react';
import { SERVICE_CATEGORIES, type AnalyticsLayerId } from '../../core';
import { t } from '../../i18n/t';
import { AccordionSection } from '../common/AccordionSection';
import { useUi } from '../common/hooks';
import { dataLayers, movementLayers } from '../analytics/analyticsOrder';
import { FlyoutItem } from '../layout/FlyoutItem';
import { ToolCatalog, type CatalogGroup, type CatalogItem } from './ToolCatalog';

type LandSection = 'movement' | 'data' | 'coverage';

const sectionOf = (layer: AnalyticsLayerId | null): LandSection => (layer === 'data.coverage' ? 'coverage' : layer?.startsWith('data.') ? 'data' : 'movement');

export function LandMenu({ catalog = false }: { catalog?: boolean } = {}) {
  const chooseTool = useUi(store => store.chooseTool);
  const enterAnalytics = useUi(store => store.enterAnalytics);
  const openServiceCoverage = useUi(store => store.openServiceCoverage);
  const lastLayer = useUi(store => store.lastAnalyticsLayer);
  const lastCategory = useUi(store => store.analyticsCategory);
  const [openSection, setOpenSection] = useState<LandSection | null>(sectionOf(lastLayer));

  const layerItems = (layers: readonly AnalyticsLayerId[]): CatalogItem[] => layers.map(layer => ({
    id: layer,
    label: t(`analytics.layer.${layer}`),
    selected: layer === lastLayer,
    onChoose: () => enterAnalytics(layer),
  }));

  const parcel = { id: 'parcel', label: t('land.parcels'), icon: 'map.png', onChoose: () => chooseTool({ kind: 'parcel' }) };
  const sections: (CatalogGroup & { id: LandSection })[] = [
    { id: 'movement', label: t('analytics.movement'), items: layerItems(movementLayers) },
    { id: 'data', label: t('analytics.data'), items: layerItems(dataLayers) },
    { id: 'coverage', label: t('analytics.layer.data.coverage'), items: [
      ...SERVICE_CATEGORIES.map(category => ({
        id: category,
        label: t(`service.${category}`),
        selected: lastLayer === 'data.coverage' && category === lastCategory,
        onChoose: () => enterAnalytics('data.coverage', category),
      })),
      { id: 'by-facility', label: t('land.coverageByFacility'), onChoose: openServiceCoverage },
    ] },
  ];
  if (catalog) return <ToolCatalog groups={[{ id: 'parcels', label: t('land.parcels'), items: [parcel] }, ...sections]} displayOnMap />;

  return (
    <>
      <FlyoutItem {...parcel} />
      {sections.map(({ id, label, items }) => (
        <AccordionSection key={id} id={`land-${id}`} title={label} expanded={openSection === id} chevron className="land-section build-section"
          toggleClassName="build-section-toggle" contentClassName="build-section-items" onToggle={() => setOpenSection(openSection === id ? null : id)}>
          {items.map(item => <FlyoutItem key={item.id} {...item} />)}
        </AccordionSection>
      ))}
    </>
  );
}
