import { useGame } from '../common/hooks';
import { TaxOfficeRules } from './TaxOfficeRules';

export function TaxOfficePage() {
  const state = useGame(store => store.state);
  return <TaxOfficeRules state={state} />;
}
