import { fixturePageIdOf } from '../../codex/fixturePages';
import { FIXTURE_CATEGORIES, FIXTURES, fixtureIdsInCategory, fixtureLimitOf, fixtureVenueOf, isVenue, venueRankOf, type Building } from '../../core';
import { t } from '../../i18n/t';
import { venueStore } from '../../store/venueStore';
import { ToolCatalog } from '../build/ToolCatalog';
import { openCodexLazily } from '../codex/openCodexLazily';
import { UrbsAmount } from '../common/UrbsAmount';
import { useGame } from '../common/hooks';
import { VenueFixtureThumbnail } from './VenueFixtureThumbnail';
import { fixtureAvailability } from './fixtureAvailability';

export function VenueCatalog({ venue }: { venue: Building }) {
  const urbs = useGame((store) => store.state.urbs);
  const venueType = fixtureVenueOf(venue);
  const rank = isVenue(venue) ? venueRankOf(venue) : 1;
  const groups = FIXTURE_CATEGORIES[venueType].map((category) => ({
    id: category,
    label: t(`venue.category.${category}`),
    items: fixtureIdsInCategory(venueType, category).map((id) => {
      const { price } = FIXTURES[id];
      const { locked, badge } = fixtureAvailability(id, venue.tier, rank, fixtureLimitOf(venue, id));
      const affordable = price <= urbs;
      return {
        id,
        choiceId: id,
        label: t(`venue.fixture.${id}`),
        badge: !locked && !affordable ? t('venue.catalog.funds') : badge,
        cost: <UrbsAmount value={price} />,
        thumbnail: <VenueFixtureThumbnail id={id} />,
        disabled: locked || !affordable,
        onChoose: () => venueStore.getState().chooseFixture(id, true),
        onInfo: () => void openCodexLazily('fixtures', fixturePageIdOf(id)),
      };
    }),
  }));
  return <ToolCatalog groups={groups} confirmLabel={t('venue.catalog.place')} />;
}
