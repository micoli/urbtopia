import { describe, expect, it } from 'vitest';
import { BUDGET_HOURS, cityBudget, congestionStats, createBuilding, energyStats, cityTransportStats, newGame, TAX, OFFICE } from '../index';

function budgetOf(state: ReturnType<typeof newGame>) {
  return cityBudget(state, { energy: energyStats(state), congestion: congestionStats(state), transport: cityTransportStats(state) });
}

describe('city budget over 24 hours', () => {
  it('is empty for a city with no building', () => {
    const budget = budgetOf({ ...newGame({ seed: 'budget', now: 0 }), buildings: [] });
    expect(budget.revenues.total).toBe(0);
    expect(budget.expenses.total).toBe(0);
    expect(budget.net).toBe(0);
  });

  it('counts the Tax of a Home over 24 hours', () => {
    const state = { ...newGame({ seed: 'budget', now: 0 }), buildings: [createBuilding(1, 'home', 55, 57, 0)] };
    const budget = budgetOf(state);
    expect(budget.revenues.tax).toBeGreaterThan(0);
    expect(budget.revenues.tax).toBeLessThanOrEqual(BUDGET_HOURS * TAX.urbsPerCitizenPerHour * 100);
    expect(budget.net).toBe(budget.revenues.total - budget.expenses.total);
  });

  it('caps what the Homes hold before collecting and tells how long the Urbs last', () => {
    const state = { ...newGame({ seed: 'budget', now: 0 }), urbs: 1_000, buildings: [createBuilding(1, 'home', 55, 57, 0)] };
    const budget = budgetOf(state);
    expect(budget.holdableRevenue).toBeCloseTo(budget.revenues.tax / BUDGET_HOURS * TAX.capHours + budget.revenues.offices / BUDGET_HOURS * OFFICE.capHours);
    expect(budget.runwayHours).toBe(budget.expenses.total > 0 ? 1_000 / (budget.expenses.total / BUDGET_HOURS) : null);
  });
});

describe('city budget with a Tax office', () => {
  const HOUR = 3_600_000;
  const home = { ...createBuilding(1, 'home', 55, 57, 0), tier: 8 };
  const office = createBuilding(2, 'taxOffice', 60, 57, 0);
  const costly = (state: ReturnType<typeof newGame>) => ({ ...state, urbs: 5_000, politics: { ...state.politics!, adopted: ['wasteSorting' as const] } });
  const city = (buildings: typeof home[], powered: boolean) => costly({ ...newGame({ seed: 'budget-tax-office', now: 0 }), buildings, adaptationUntil: powered ? 1_000 * HOUR : 0 });

  it('has no automatic collection without a Tax office', () => {
    expect(budgetOf(city([home], true)).automatic).toBeNull();
  });

  it('counts the Tax the Tax office takes by itself, once the stock has settled', () => {
    const budget = budgetOf(city([home, office], true));
    expect(budget.automatic).not.toBeNull();
    expect(budget.automatic!.share).toBeCloseTo(0.05);
    expect(budget.automatic!.perDay).toBeCloseTo(budget.revenues.tax * Math.min(1, TAX.capHours * 0.05) + budget.revenues.offices);
  });

  it('counts nothing while the Tax office has no power', () => {
    expect(budgetOf(city([home, office], false)).automatic).toBeNull();
  });

  it('lets the Urbs last for ever when the automatic collection covers the expenses', () => {
    const without = budgetOf(city([home], true));
    expect(without.expenses.total).toBeGreaterThan(0);
    expect(without.runwayHours).not.toBeNull();
    expect(budgetOf(city([home, office], true)).runwayHours).toBeNull();
  });
});

