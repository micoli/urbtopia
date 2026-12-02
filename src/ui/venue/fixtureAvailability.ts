import { FIXTURES, type FixtureId, type FixtureLimit } from '../../core';
import { t } from '../../i18n/t';

export function fixtureAvailability(id: FixtureId, tier: number, rank: number, limit?: FixtureLimit) {
  const { minTier, minRank = 1 } = FIXTURES[id];
  if (tier < minTier) return { locked: true, badge: `${t('venue.tierNeeded')} ${minTier}` };
  if (rank < minRank) return { locked: true, badge: `${t('venue.rankNeeded')} ${minRank}` };
  if (limit) return { locked: limit.count >= limit.max, badge: `${limit.count}/${limit.max}` };
  return { locked: false, badge: undefined };
}
