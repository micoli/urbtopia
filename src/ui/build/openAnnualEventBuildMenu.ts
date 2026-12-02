import { uiStore } from '../../store/uiStore';
import { writeBuildSection } from './buildMenuSections';

export function openAnnualEventBuildMenu() {
  writeBuildSection('build.annualEvents');
  const ui = uiStore.getState();
  if (ui.flyout !== 'build') ui.openFlyout('build');
}
