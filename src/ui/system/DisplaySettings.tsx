import { useStore } from 'zustand';
import { CROWD_DENSITIES, prefsStore, TAX_BADGE_THRESHOLDS, type Language, type Layout, type PedestrianModel } from '../../i18n/prefsStore';
import { t } from '../../i18n/t';
import { RadioChipGroup } from '../common/RadioChipGroup';
import { SwitchField } from '../common/SwitchField';
import { FloatingMenuSettings } from './FloatingMenuSettings';
import { InterfaceAppearanceSettings } from './InterfaceAppearanceSettings';
import { SettingRow } from './SettingRow';
import { SettingsSection } from './SettingsSection';

const LANGUAGES: Language[] = ['en', 'fr'];
const LAYOUTS: Layout[] = ['C', 'A', 'B'];
const PEDESTRIAN_MODELS: PedestrianModel[] = ['stickman', 'avatar'];

export function DisplaySettings() {
  const language = useStore(prefsStore, (store) => store.language);
  const legacy = useStore(prefsStore, (store) => store.interfaceMode === 'legacy');
  const layout = useStore(prefsStore, (store) => store.layout);
  const traffic = useStore(prefsStore, (store) => store.traffic);
  const pedestrians = useStore(prefsStore, (store) => store.pedestrians);
  const pedestrianModel = useStore(prefsStore, (store) => store.pedestrianModel);
  const trafficDensity = useStore(prefsStore, (store) => store.trafficDensity);
  const pedestrianDensity = useStore(prefsStore, (store) => store.pedestrianDensity);
  const alwaysDay = useStore(prefsStore, (store) => store.alwaysDay);
  const fineRotation = useStore(prefsStore, (store) => store.fineRotation);
  const sunShadows = useStore(prefsStore, (store) => store.sunShadows);
  const objectShadows = useStore(prefsStore, (store) => store.objectShadows);
  const shinyModels = useStore(prefsStore, (store) => store.shinyModels);
  const showReach = useStore(prefsStore, (store) => store.showReach);
  const showProductionPreview = useStore(prefsStore, (store) => store.showProductionPreview);
  const showRecipeStock = useStore(prefsStore, (store) => store.showRecipeStock);
  const showAutoProductionBadge = useStore(prefsStore, (store) => store.showAutoProductionBadge);
  const showTaxBadges = useStore(prefsStore, (store) => store.showTaxBadges);
  const managementTabs = useStore(prefsStore, (store) => store.managementTabs);
  const taxBadgeThreshold = useStore(prefsStore, (store) => store.taxBadgeThreshold);
  const { setManagementTabs, setTaxBadgeThreshold, setLanguage, setLayout, setTraffic, setPedestrians, setPedestrianModel, setTrafficDensity, setPedestrianDensity, setAlwaysDay, setFineRotation, setSunShadows, setShinyModels, setObjectShadows, setShowReach, setShowProductionPreview, setShowRecipeStock, setShowAutoProductionBadge, setShowTaxBadges } = prefsStore.getState();

  return (
    <>
      <SettingsSection title={t('settings.section.interface')} icon="display">
        <SettingRow stacked label={t('prefs.language')}>
          <RadioChipGroup className="prefs-group" label={t('prefs.language')} options={LANGUAGES.map(code => ({ value: code, label: t(`lang.${code}`) }))} value={language} onChange={setLanguage} />
        </SettingRow>
        <InterfaceAppearanceSettings />
        {legacy && <SettingRow stacked label={t('prefs.layout')}>
          <RadioChipGroup className="prefs-group" label={t('prefs.layout')} options={LAYOUTS.map(code => ({ value: code, label: t(`prefs.layout.${code}`) }))} value={layout} onChange={setLayout} />
        </SettingRow>}
        <SwitchField label={t('prefs.managementTabs')} description={t('prefs.managementTabs.description')} checked={managementTabs} onChange={setManagementTabs} />
      </SettingsSection>
      <SettingsSection title={t('settings.section.map')} icon="map">
        <SwitchField label={t('prefs.traffic')} description={t('prefs.traffic.description')} checked={traffic} onChange={setTraffic} />
        <SettingRow stacked label={t('prefs.trafficDensity')}>
          <RadioChipGroup className="prefs-group" label={t('prefs.trafficDensity')} options={CROWD_DENSITIES.map(density => ({ value: density, label: t(`prefs.density.${density}`) }))} disabled={!traffic} value={trafficDensity} onChange={setTrafficDensity} />
        </SettingRow>
        <SwitchField label={t('prefs.pedestrians')} description={t('prefs.pedestrians.description')} checked={pedestrians} onChange={setPedestrians} />
        <SettingRow stacked label={t('prefs.pedestrianDensity')}>
          <RadioChipGroup className="prefs-group" label={t('prefs.pedestrianDensity')} options={CROWD_DENSITIES.map(density => ({ value: density, label: t(`prefs.density.${density}`) }))} disabled={!pedestrians} value={pedestrianDensity} onChange={setPedestrianDensity} />
        </SettingRow>
        <SettingRow stacked label={t('prefs.pedestrianModel')}>
          <RadioChipGroup className="prefs-group" label={t('prefs.pedestrianModel')} options={PEDESTRIAN_MODELS.map(model => ({ value: model, label: t(`prefs.pedestrianModel.${model}`) }))} disabled={!pedestrians} value={pedestrianModel} onChange={setPedestrianModel} />
        </SettingRow>
        <SwitchField label={t('prefs.alwaysDay')} description={t('prefs.alwaysDay.description')} checked={alwaysDay} onChange={setAlwaysDay} />
        <SwitchField label={t('prefs.fineRotation')} description={t('prefs.fineRotation.description')} checked={fineRotation} onChange={setFineRotation} />
        <SwitchField label={t('prefs.showReach')} checked={showReach} onChange={setShowReach} />
        <SwitchField label={t('prefs.showProductionPreview')} checked={showProductionPreview} onChange={setShowProductionPreview} />
        <SwitchField label={t('prefs.showRecipeStock')} description={t('prefs.showRecipeStock.description')} checked={showRecipeStock} onChange={setShowRecipeStock} />
        <SwitchField label={t('prefs.showAutoProductionBadge')} description={t('prefs.showAutoProductionBadge.description')} checked={showAutoProductionBadge} onChange={setShowAutoProductionBadge} />
        <SwitchField label={t('prefs.showTaxBadges')} checked={showTaxBadges} onChange={setShowTaxBadges} />
        {showTaxBadges && (
          <SettingRow stacked label={t('prefs.taxBadgeThreshold')}>
            <RadioChipGroup className="prefs-group" label={t('prefs.taxBadgeThreshold')} options={TAX_BADGE_THRESHOLDS.map(value => ({ value, label: `${value}%` }))} value={taxBadgeThreshold} onChange={setTaxBadgeThreshold} />
          </SettingRow>
        )}
      </SettingsSection>
      <FloatingMenuSettings />
      <SettingsSection title={t('settings.section.performance')} icon="power">
        <SwitchField label={t('prefs.sunShadows')} description={t('prefs.sunShadows.description')} checked={sunShadows} onChange={setSunShadows} />
        {sunShadows && <SwitchField label={t('prefs.objectShadows')} description={t('prefs.objectShadows.description')} checked={objectShadows} onChange={setObjectShadows} />}
        <SwitchField label={t('prefs.shinyModels')} description={t('prefs.shinyModels.description')} checked={shinyModels} onChange={setShinyModels} />
      </SettingsSection>
    </>
  );
}
