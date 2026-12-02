import { fixturePageIdOf } from '../../codex/fixturePages';
import { FIXTURES, type FixtureId, type FixtureLimit } from '../../core';
import { t } from '../../i18n/t';
import { openCodexLazily } from '../codex/openCodexLazily';
import { FlyoutItem } from '../layout/FlyoutItem';
import { UrbsAmount } from '../common/UrbsAmount';
import { fixtureAvailability } from './fixtureAvailability';
import { useFixturePicture } from './useFixturePicture';

interface VenueFixtureItemProps {
  id: FixtureId;
  tier: number;
  rank: number;
  selected: boolean;
  onChoose: () => void;
  limit?: FixtureLimit;
}

export function VenueFixtureItem({ id, tier, rank, selected, onChoose, limit }: VenueFixtureItemProps) {
  const picture = useFixturePicture(id);
  const { price } = FIXTURES[id];
  const { locked, badge } = fixtureAvailability(id, tier, rank, limit);
  return (
    <FlyoutItem
      label={t(`venue.fixture.${id}`)}
      choiceId={id}
      badge={badge}
      cost={<UrbsAmount value={price} />}
      preview={picture}
      selected={selected}
      disabled={locked}
      onChoose={onChoose}
      onInfo={() => void openCodexLazily('fixtures', fixturePageIdOf(id))}
    />
  );
}
