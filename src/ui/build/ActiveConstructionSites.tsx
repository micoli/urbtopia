import { useStore } from 'zustand';
import { useShallow } from 'zustand/react/shallow';
import { constructionPhasesOf } from '../../core/buildings/construction';
import { prefsStore } from '../../i18n/prefsStore';
import { t } from '../../i18n/t';
import { useGame, useUi } from '../common/hooks';
import { FlyoutItem } from '../layout/FlyoutItem';

export function ActiveConstructionSites() {
  const sites = useGame(useShallow(store => store.state.buildings.filter(building => building.construction)));
  const language = useStore(prefsStore, store => store.language);
  const openFlyout = useUi(store => store.openFlyout);
  const cancelTool = useUi(store => store.cancelTool);
  const select = useUi(store => store.select);
  const showBuilding = useUi(store => store.showBuilding);
  if (sites.length === 0) return null;

  return (
    <section className="build-section-items" aria-label={t('construction.sites')}>
      <h4 className="build-category">{t('construction.sites')}</h4>
      {sites.map(site => {
        const phase = constructionPhasesOf(site.type)?.[site.construction!.phase];
        return <FlyoutItem key={site.id} label={t(`building.${site.type}`)} labelTone="gold" badge={phase?.name[language]} onChoose={() => {
          cancelTool();
          openFlyout('build');
          select(site.id);
          showBuilding(site.id);
        }} />;
      })}
    </section>
  );
}
