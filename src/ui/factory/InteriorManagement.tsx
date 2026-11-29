import { useMemo } from 'react';
import { hasProductionInterior, hasServiceInterior, type Building } from '../../core';
import { t } from '../../i18n/t';
import { CodexLinkButton } from '../buildings/CodexLinkButton';
import { CopyJsonButton } from '../common/CopyJsonButton';
import { openCodexLazily } from '../codex/openCodexLazily';
import { DemonstrationsButton } from '../demonstrations/DemonstrationsButton';
import { InteriorExamples } from './InteriorExamples';
import { InteriorFeatures } from './InteriorFeatures';
import { InteriorIndicators } from './InteriorIndicators';
import { BakeryInteriorRecipes } from './BakeryInteriorRecipes.tsx';
import { InteriorRepairs } from './InteriorRepairs';
import { wornOf } from './worn';

interface InteriorManagementProps {
  factory: Building;
}

// The Management panel of an interior: its indicators, the Repair everything button with what is worn, then the Recipes of a Bakery or what the interior does, and the debug button that copies the interior as JSON.
export function InteriorManagement({ factory }: InteriorManagementProps) {
  const repairs = useMemo(() => wornOf(factory), [factory]);
  const page = hasProductionInterior(factory) ? 'productionInteriors' : hasServiceInterior(factory) ? 'serviceInteriors' : null;
  return (
    <section className="venue-build" aria-label={t('venue.management')}>
      <div className="venue-build__items">
        <InteriorIndicators factory={factory} />
        {factory.type === 'bakery' ? <BakeryInteriorRecipes factory={factory} /> : null}
        <InteriorFeatures building={factory} />
        <InteriorExamples building={factory} />
        <DemonstrationsButton type={factory.type} />
        <InteriorRepairs buildingId={factory.id} repairs={repairs} />
        <CopyJsonButton node={factory.interior} />
        {page ? <CodexLinkButton title={t(`codex.${page}.title`)} onOpen={() => void openCodexLazily(page)} /> : null}
      </div>
    </section>
  );
}
