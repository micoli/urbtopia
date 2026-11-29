import { useStore } from 'zustand';
import { phaseSupplies, sumSupplies, type constructionPhasesOf } from '../../core/buildings/construction';
import { itemName } from '../../i18n/itemName';
import { prefsStore } from '../../i18n/prefsStore';
import { t } from '../../i18n/t';

type Phases = NonNullable<ReturnType<typeof constructionPhasesOf>>;

export function ConstructionRequirements({ phases }: { phases: Phases }) {
  const language = useStore(prefsStore, store => store.language);
  const totals = sumSupplies(phases.map(phase => phase.supplies));
  return (
    <details className="mb-2 px-2 text-sm">
      <summary className="cursor-pointer py-2">{t('construction.requirements')}</summary>
      <ol className="list-decimal space-y-1 pl-5">
        {phases.map(({ name, model, supplies }) => <li key={model}>
          <strong>{name[language]}</strong>
          <div>{phaseSupplies(supplies).map(([item, amount]) => `${itemName(item)} × ${amount}`).join(', ')}</div>
        </li>)}
      </ol>
      <p className="mt-2"><strong>{t('construction.total')}</strong></p>
      <p>{totals.map(([item, amount]) => `${itemName(item)} × ${amount}`).join(', ')}</p>
    </details>
  );
}
