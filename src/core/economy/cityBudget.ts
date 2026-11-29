import type { GameState } from '../engine/state';
import type { NeedsContext } from '../environment/needs';
import { homeTaxMultiplier } from '../environment/sanction';
import { poweredCasinoIds } from '../leisure/poweredCasinos';
import { officeYieldMultiplierOf } from '../politics/ordinanceEffects';
import { ordinanceById } from '../politics/ordinances';
import { serviceCoverage } from '../services/services';
import { waterStats } from '../water/boats';
import { wasteCostPerHour } from '../waste/waste';
import { citizensOf } from '../buildings/city';
import { isHomeType } from '../buildings/buildingDefinitions';
import { OFFICE, isOfficeType } from './offices';
import { TAX } from './economy';
import { homeLevelOf } from '../architect/homeLevel';
import { isTaxOfficePowered, taxCollectionShare, taxOfficeOf } from './taxOffice';

export const BUDGET_HOURS = 24;

export interface CityBudget {
  expenses: { energy: number; transport: number; water: number; waste: number; ordinances: number; total: number };
  revenues: { tax: number; offices: number; total: number };
  net: number;
  // What a powered Tax office takes without a tap: the share of the stock it takes at each pass, and what that comes to over 24 hours once the stock has settled; null without one.
  automatic: { share: number; perDay: number } | null;
  // The most the Homes and Offices hold before the Urbs are collected; past it they earn nothing more.
  holdableRevenue: number;
  // Hours the Urbs in hand cover the expenses when nothing is collected; null when nothing is spent.
  runwayHours: number | null;
}

interface BudgetContext {
  energy: NeedsContext['energy'];
  congestion: NeedsContext['congestion'];
  transport: { costPerHour: number };
}

// What the city's running costs and its Tax and Office flow come to over the next 24 hours, at the current rates.
// Takings, sales and Gatherings are irregular and left out; the Tax is the flow, not what the Homes can hold before it is collected.
export function cityBudget(state: GameState, { energy, congestion, transport }: BudgetContext): CityBudget {
  const coverage = serviceCoverage(state);
  const poweredCasinos = poweredCasinoIds(state, energy.supplied);
  const context: NeedsContext = { energy, coverage, poweredCasinos, congestion };
  const taxPerHour = state.buildings
    .filter(building => isHomeType(building.type))
    .reduce((sum, home) => sum + citizensOf(homeLevelOf(home)) * TAX.urbsPerCitizenPerHour * homeTaxMultiplier(state, home, context), 0);
  const officeIds = new Set(state.buildings.filter(building => isOfficeType(building.type)).map(building => building.id));
  const filledJobs = [...congestion.filledJobs].reduce((sum, [id, count]) => sum + (officeIds.has(id) ? count : 0), 0);
  const officesPerHour = filledJobs * OFFICE.urbsPerJobPerHour * officeYieldMultiplierOf(state);
  const ordinances = (state.politics?.adopted ?? []).reduce((sum, id) => sum + ordinanceById(id).upkeepPerDay, 0);
  const expenses = {
    energy: energy.costPerHour * BUDGET_HOURS,
    transport: transport.costPerHour * BUDGET_HOURS,
    water: waterStats(state).costPerHour * BUDGET_HOURS,
    waste: wasteCostPerHour(state) * BUDGET_HOURS,
    ordinances,
  };
  const totalExpenses = expenses.energy + expenses.transport + expenses.water + expenses.waste + expenses.ordinances;
  const tax = taxPerHour * BUDGET_HOURS;
  const offices = officesPerHour * BUDGET_HOURS;
  const holdableRevenue = taxPerHour * TAX.capHours + officesPerHour * OFFICE.capHours;
  const office = taxOfficeOf(state);
  const share = office && isTaxOfficePowered(state, office, energy.supplied) ? taxCollectionShare(state, office) : null;
  // A pass takes a share of the stock and what remains goes on to fill: the stock settles at the hourly flow over the share, and the cap of the Homes and of the Offices leaves out what exceeds it.
  const automatic = share === null ? null : { share, perDay: tax * Math.min(1, TAX.capHours * share) + offices * Math.min(1, OFFICE.capHours * share) };
  const expensesPerHour = totalExpenses / BUDGET_HOURS;
  const uncoveredPerHour = expensesPerHour - (automatic?.perDay ?? 0) / BUDGET_HOURS;
  const runwayHours = uncoveredPerHour > 0 ? state.urbs / uncoveredPerHour : null;
  return { expenses: { ...expenses, total: totalExpenses }, revenues: { tax, offices, total: tax + offices }, net: tax + offices - totalExpenses, automatic, holdableRevenue, runwayHours };
}
