import { useStore } from 'zustand';
import { BUILDING_SPECS, type BuildingType } from '../../core';
import { phaseSupplies } from '../../core/buildings/construction';
import { codexConstructionImageKey, codexImageKey, type codexConstructionPhasesOf, type CodexId, type CodexManifest } from '../../codex/catalog';
import { itemName } from '../../i18n/itemName';
import { prefsStore } from '../../i18n/prefsStore';
import { t } from '../../i18n/t';
import { LabeledList } from '../common/LabeledList';
import { UrbsAmount } from '../common/UrbsAmount';
import { LevelFacts } from './LevelFacts';

interface ConstructionGalleryProps {
  id: CodexId;
  phases: NonNullable<ReturnType<typeof codexConstructionPhasesOf>>;
  manifest: CodexManifest | null;
}

export function ConstructionGallery({ id, phases, manifest }: ConstructionGalleryProps) {
  const language = useStore(prefsStore, store => store.language);
  const steps = [
    { caption: t('codex.constructionPlacement'), supplies: null },
    ...phases.map(phase => ({ caption: phase.name[language], supplies: phaseSupplies(phase.supplies) })),
  ];
  return (
    <>
      <h4>{t('codex.constructionPhases')}</h4>
      <div className="codex-gallery">
        {steps.map(({ caption, supplies }, index) => {
          const complete = index === phases.length;
          const key = complete ? codexImageKey(id, 1) : codexConstructionImageKey(id, index);
          const image = manifest?.images[key];
          return (
            <figure key={key}>
              {image && <img src={`${import.meta.env.BASE_URL}codex/${image}`} alt="" width={256} height={256} loading="lazy" />}
              <figcaption>{caption}</figcaption>
              <LabeledList className="codex-level-facts">
                {supplies ? supplies.map(([item, quantity]) => <LabeledList.Row key={item} label={itemName(item)}>{quantity}</LabeledList.Row>) : (
                  <LabeledList.Row label={t('eco.group.cost')}><UrbsAmount value={BUILDING_SPECS[id as BuildingType].cost} /></LabeledList.Row>
                )}
              </LabeledList>
              {complete && <>
                <p className="codex-level-facts">{t('codex.constructionComplete')}</p>
                <LevelFacts id={id} level={1} />
              </>}
            </figure>
          );
        })}
      </div>
    </>
  );
}
