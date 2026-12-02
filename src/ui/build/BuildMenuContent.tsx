import { Fragment, useId, useMemo, useState } from 'react';
import { SURFACE, BUILDING_SPECS, HOUSING_REGIONS, housingRegionOf, type HousingRegion, type BuildingType, ECOLOGY_UNLOCKS, ECOLOGY, FACILITIES, annualEventOf, isBuildableAt, isFacilityType, totalCitizens, placementCost, isHomeType, solarInstallCostOf, PEDESTRIAN_ACCESS_COST, undergroundUnlocked } from '../../core';
import { t } from '../../i18n/t';
import { matchesSearch } from '../../codex/matchesSearch';
import { FlyoutItem } from '../layout/FlyoutItem';
import { BuildSearch } from './BuildSearch';
import { MoveModeItem } from './MoveModeItem';
import { BuildTypeItem, buildTypeCatalogItem } from './BuildTypeItem';
import { ActiveConstructionSites } from './ActiveConstructionSites';
import { HousePlanItems, useHousePlanItems } from './HousePlanItems';
import { NextBuildingUnlock } from './NextBuildingUnlock';
import { FirstUseHint } from '../common/FirstUseHint';
import { Note } from '../common/Note';
import { useGame, useReadOnly, useUi } from '../common/hooks';
import { useForcedAnnualEventDay } from '../common/useForcedAnnualEventDay';
import { useNow } from '../common/useNow';
import { guideOf } from '../tutorial/tutorialGuide';
import { UrbsAmount } from '../common/UrbsAmount';
import { FieldTools, useFieldItems } from './FieldTools';
import { LandMenu } from './LandMenu';
import { RoadMenu } from './RoadMenu';
import { BUILDING_SECTIONS, readBuildSection, writeBuildSection, type BuildSection } from './buildMenuSections';
import { codexImageKey, isHomeCodexId, solarCodexIdOf, type CodexId } from '../../codex/catalog';
import { useCodexManifest } from '../codex/useCodexManifest';
import type { ColorVariant } from '../../core';
import { HOME_COLOR_VARIANTS, readHomeColor, writeHomeColor } from '../buildings/homeColor';
import { AccordionSection } from '../common/AccordionSection';
import { RadioChipGroup } from '../common/RadioChipGroup';
import { ToolCatalog, type CatalogGroup, type CatalogItem } from './ToolCatalog';

const categoryOf = (type: string | undefined) => (type !== undefined && isFacilityType(type) ? FACILITIES[type].category : null);

export function BuildMenuContent({ catalog = false }: { catalog?: boolean } = {}) {
  const citizens = useGame(store => totalCitizens(store.state));
  const flyout = useUi((store) => store.flyout);
  const underground = useUi((store) => store.level !== SURFACE);
  const undergroundOpen = useGame(store => undergroundUnlocked(store.state));
  const chooseTool = useUi((store) => store.chooseTool);
  const openCodex = useUi(store => store.openCodex);
  const catalogState = useGame(store => catalog && flyout === 'build' ? store.state : null);
  const toggleMoveMode = useUi(store => store.toggleMoveMode);
  const readOnly = useReadOnly();
  const housePlans = useHousePlanItems();
  const fieldItems = useFieldItems();
  const guide = guideOf(useGame((store) => store.state.tutorial));
  const [openSection, setOpenSection] = useState<BuildSection | null>(readBuildSection);
  const [openRegion, setOpenRegion] = useState<HousingRegion | null>(null);
  const [query, setQuery] = useState('');
  const [homeColor, setHomeColor] = useState<ColorVariant>(readHomeColor);
  const menuId = useId();
  const now = useNow(60_000);
  useForcedAnnualEventDay();
  const { manifest } = useCodexManifest();
  const previewOf = (id: CodexId) => {
    const variant = isHomeCodexId(id) ? homeColor : undefined;
    const image = manifest?.images[codexImageKey(id, 1, variant)];
    return image ? `${import.meta.env.BASE_URL}codex/${image}` : undefined;
  };
  const visibleSections = useMemo(() => BUILDING_SECTIONS.map(section => ({
    ...section,
    types: section.types.filter(type => citizens >= (ECOLOGY_UNLOCKS[type] ?? 0) && isBuildableAt(type, now)),
  })).filter(section => section.types.length), [citizens, now]);
  const results = useMemo(
    () => (query.trim() === '' ? [] : visibleSections.flatMap(section => section.types).filter(type => matchesSearch(t(`building.${type}`), query))),
    [visibleSections, query],
  );
  if (!flyout) return null;
  if (underground && flyout !== 'roads') return <Note tone="muted">{t('level.nothingToBuild')}</Note>;

  if (flyout === 'build') {
    const activeSection = openSection === null || visibleSections.some(section => section.title === openSection) ? openSection : visibleSections[0]?.title;
    const selectSection = (section: BuildSection) => {
      const next = activeSection === section ? null : section;
      setOpenSection(next);
      writeBuildSection(next);
    };
    const isVariantHome = (type: string) => isHomeType(type) && type !== 'home';
    const looseTypes = (section: { title: string; types: readonly BuildingType[] }) => (section.title === 'build.housing' ? section.types.filter(type => !housingRegionOf(type)) : section.types);
    const regionsOf = (section: { types: readonly BuildingType[] }) => HOUSING_REGIONS.map(region => ({ region, types: section.types.filter(type => housingRegionOf(type) === region) })).filter(({ types }) => types.length);
    const solarItem = (type: BuildingType): CatalogItem => {
      const id = type === 'home' ? 'solarHome' : solarCodexIdOf(type);
      return {
        id,
        label: t(type === 'home' ? 'eco.solarHome' : `building.solar-${type}`),
        badge: type === 'home' && BUILDING_SPECS.home.accessModes.includes('brt') ? t('build.brtCompatible') : undefined,
        cost: <UrbsAmount value={placementCost(type) + solarInstallCostOf(type)} />,
        onChoose: () => chooseTool({ kind: 'building', buildingType: type, solar: true, colorVariant: homeColor }),
        codexId: id,
        preview: previewOf(id),
        onInfo: () => openCodex(id),
      };
    };
    const solarAvailable = citizens >= ECOLOGY.solarUnlockCitizens;
    const pedestrianAccess = {
      id: 'pedestrian-access',
      label: t('tool.pedestrianAccess'),
      cost: <UrbsAmount value={PEDESTRIAN_ACCESS_COST} />,
      onChoose: () => chooseTool({ kind: 'pedestrianAccess' }),
      codexId: 'pedestrianAccess',
      preview: previewOf('pedestrianAccess'),
      onInfo: () => openCodex('pedestrianAccess'),
    } satisfies CatalogItem;
    const homeColorPicker = <RadioChipGroup
      variant="toggle"
      className="home-color-picker"
      label={t('build.homeColor')}
      options={HOME_COLOR_VARIANTS.map(variant => ({
        value: variant,
        label: <><span className={`home-color-swatch home-color-swatch-${variant}`} aria-hidden="true" /><span>{t(`build.homeColor.${variant}`)}</span></>,
      }))}
      value={homeColor}
      onChange={variant => {
        setHomeColor(variant);
        writeHomeColor(variant);
      }}
    />;

    const nextUnlock = <NextBuildingUnlock candidates={BUILDING_SECTIONS
      .filter(section => !['build.annualEvents', 'build.decoration', 'build.greenSpaces'].includes(section.title))
      .flatMap(section => section.types)} />;

    if (catalogState) {
      const groups: CatalogGroup[] = visibleSections.map(({ title, types }) => ({
        id: title,
        label: t(title),
        options: title === 'build.housing' ? homeColorPicker : undefined,
        items: [
          ...types.map(type => buildTypeCatalogItem(catalogState, { type, homeColor, preview: previewOf(type) }, { chooseTool, openCodex })),
          ...(title === 'build.housing' ? [...housePlans, ...(solarAvailable ? types.map(solarItem) : [])] : []),
          ...(title === 'build.production' ? fieldItems : []),
          ...(title === 'build.transport' && undergroundOpen ? [pedestrianAccess] : []),
        ],
      }));
      groups.push({ id: 'tools', label: t('catalog.tools'), items: [
        { id: 'move', label: t('catalog.move'), disabled: readOnly, onChoose: toggleMoveMode },
      ] });
      return <ToolCatalog groups={groups} initialCategory={openSection === 'build.annualEvents' ? openSection : undefined}
        related={<><FirstUseHint id="build">{t('hint.build')}</FirstUseHint><ActiveConstructionSites />{nextUnlock}</>} />;
    }

    const searching = query.trim() !== '';
    return (
      <>
        <FirstUseHint id="build">{t('hint.build')}</FirstUseHint>
        <div className="build-toolbar">
          <BuildSearch query={query} onChange={setQuery} />
          <MoveModeItem />
        </div>
        {searching && (
          <div className="build-section-items">
            {results.length === 0 && <Note tone="muted">{t('build.noResults').replace('{query}', query.trim())}</Note>}
            {results.map(type => <BuildTypeItem key={type} type={type} homeColor={homeColor} preview={previewOf(type)} />)}
          </div>
        )}
        {!searching && <ActiveConstructionSites />}
        {!searching && visibleSections.map(section => {
          const expanded = activeSection === section.title;
          const sectionId = `${menuId}-${section.title}`;
          return (
              <AccordionSection
                  key={section.title}
                  id={sectionId}
                  title={t(section.title)}
                  expanded={expanded}
                  chevron
                  guided={section.types.some(type => guide.buildings.includes(type))}
                  className="build-section"
                  toggleClassName="build-section-toggle"
                  contentClassName="build-section-items"
                  onToggle={() => selectSection(section.title)}
              >
                {section.title === 'build.housing' && homeColorPicker}
                {looseTypes(section).map((type, index, types) => (
                    <Fragment key={type}>
                      {isFacilityType(type) && FACILITIES[type].category !== categoryOf(types[index - 1]) &&
                          <h4 className="build-category">{t(`service.${FACILITIES[type].category}`)}</h4>}
                      {section.title === 'build.annualEvents' && (index === 0 || annualEventOf(type) !== annualEventOf(types[index - 1]!)) &&
                          <h4 className="build-category">{t(`annualEvent.${annualEventOf(type)!}`)}</h4>}
                      <BuildTypeItem type={type} homeColor={homeColor} preview={previewOf(type)} />
                    </Fragment>
                ))}
                {section.title === 'build.housing' && <HousePlanItems />}
                {section.title === 'build.production' && <FieldTools/>}
                {section.title === 'build.transport' && undergroundOpen && <FlyoutItem {...pedestrianAccess} />}
                {section.title === 'build.housing' && solarAvailable && <FlyoutItem {...solarItem('home')} />}
                {section.title === 'build.housing' && solarAvailable && looseTypes(section).filter(isVariantHome).map(type => <FlyoutItem key={`${type}-solar`} {...solarItem(type)} />)}
                {section.title === 'build.housing' && regionsOf(section).map(({ region, types }) => {
                  const regionId = `${sectionId}-${region}`;
                  return (
                    <AccordionSection
                        key={region}
                        id={regionId}
                        title={t(`build.region.${region}`)}
                        expanded={openRegion === region}
                        chevron
                        nested
                        guided={types.some(type => guide.buildings.includes(type))}
                        className="build-region"
                        toggleClassName="build-region-toggle"
                        contentClassName="build-section-items"
                        onToggle={() => setOpenRegion(openRegion === region ? null : region)}
                    >
                      {types.map(type => <BuildTypeItem key={type} type={type} homeColor={homeColor} preview={previewOf(type)} />)}
                      {solarAvailable && types.filter(isVariantHome).map(type => <FlyoutItem key={`${type}-solar`} {...solarItem(type)} />)}
                    </AccordionSection>
                  );
                })}
              </AccordionSection>
          );
        })}
        {!searching && nextUnlock}
      </>
    );
  }

  if (flyout === 'land') return <LandMenu catalog={catalog} />;
  return <RoadMenu catalog={catalog} />;
}
