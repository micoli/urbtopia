import { TAX, TAX_OFFICE, type GameState } from '../../core';
import { t } from '../../i18n/t';
import { LabeledList } from '../common/LabeledList';

interface TaxOfficeRulesProps {
  state: GameState;
}

const percent = (share: number) => `${Math.round(share * 100)} %`;

export function TaxOfficeRules(_props: TaxOfficeRulesProps) {
  return (
    <>
      <h3 className="codex-entry-name">{t('codex.taxOffice.title')}</h3>
      <p>{t('codex.taxOffice.intro')}</p>
      <h4>{t('codex.taxOffice.figures')}</h4>
      <LabeledList>
        <LabeledList.Row label={t('codex.taxOffice.baseShare')}>{percent(TAX_OFFICE.baseShare)}</LabeledList.Row>
        <LabeledList.Row label={t('codex.taxOffice.agentShare')}>{percent(TAX_OFFICE.agentShare)}</LabeledList.Row>
        <LabeledList.Row label={t('codex.taxOffice.cap')}>{`${TAX.capHours} h`}</LabeledList.Row>
      </LabeledList>
      <h4>{t('codex.taxOffice.pass')}</h4>
      <p>{t('codex.taxOffice.passHelp')}</p>
      <h4>{t('codex.taxOffice.agents')}</h4>
      <p>{t('codex.taxOffice.agentsHelp')}</p>
      <h4>{t('codex.taxOffice.tubes')}</h4>
      <p>{t('codex.taxOffice.tubesHelp')}</p>
    </>
  );
}
