import { useState } from 'react';
import { isCrop, totalCitizens } from '../../core';
import { codexConstructionPhasesOf, codexImageKey, isHomeCodexId, type CodexEntry, type CodexManifest } from '../../codex/catalog';
import { levelCaptionOf } from '../../codex/levelCaption';
import { t } from '../../i18n/t';
import { useGame } from '../common/hooks';
import { readHomeColor } from '../buildings/homeColor';
import { ConstructionGallery } from './ConstructionGallery';
import { AnnualEventFacts } from './AnnualEventFacts';
import { BuildLimitFacts } from './BuildLimitFacts';
import { CropFacts } from './CropFacts';
import { EntryAchievements } from './EntryAchievements';
import { LevelFacts } from './LevelFacts';
import { VenueRankFacts } from './VenueRankFacts';

interface CodexEntryContentProps {
  entry: CodexEntry;
  manifest: CodexManifest | null;
}

export function CodexEntryContent({ entry, manifest }: CodexEntryContentProps) {
  const citizens = useGame(store => totalCitizens(store.state));
  const [failedImages, setFailedImages] = useState<readonly number[]>([]);
  const colorVariant = isHomeCodexId(entry.id) ? readHomeColor() : undefined;
  const available = citizens >= entry.unlockCitizens;
  const phases = codexConstructionPhasesOf(entry.id);
  return (
    <>
      <p className="codex-section-name">{t(entry.section)}</p>
      <h3 className="codex-entry-name">{t(entry.name)}</h3>
      <p>{t(entry.description)}</p>
      <p className="codex-unlock">
        <strong data-available={available}>{t(available ? 'codex.available' : 'codex.locked')}</strong>
        <span>{entry.unlockCitizens === 0 ? t('codex.fromStart') : t('codex.unlock').replace('{count}', String(entry.unlockCitizens))}</span>
      </p>
      {isCrop(entry.id) ? <CropFacts crop={entry.id} /> : null}
      <BuildLimitFacts id={entry.id} />
      <AnnualEventFacts id={entry.id} />
      <VenueRankFacts id={entry.id} />
      <EntryAchievements id={entry.id} />
      {phases ? <ConstructionGallery id={entry.id} phases={phases} manifest={manifest} /> : <>
        <h4>{t('codex.gallery')}</h4>
        {manifest && <div className="codex-gallery">
          {entry.levels.map(level => (
            <figure key={level}>
              {failedImages.includes(level) ? <p role="alert">{t('codex.loadFailed')}</p> : <img
                src={`${import.meta.env.BASE_URL}codex/${manifest.images[codexImageKey(entry.id, level, colorVariant)]}`}
                width={512} height={512}
                alt={t('codex.preview').replace('{name}', t(entry.name)).replace('{level}', String(level))}
                onError={() => setFailedImages(levels => [...levels, level])}
              />}
              <figcaption>{levelCaptionOf(entry, level)}</figcaption>
              {!isCrop(entry.id) && <LevelFacts id={entry.id} level={level} />}
            </figure>
          ))}
        </div>}
      </>}
    </>
  );
}
