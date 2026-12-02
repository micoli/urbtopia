import type { ReactNode } from 'react';
import type { MessageKey } from '../../i18n/messages';
import { t } from '../../i18n/t';
import { Icon } from '../common/Icon';
import { MiniBar } from '../layout/MiniBar';

interface VenueFixtureMiniBarProps {
  fixtureType: string;
  onExpand: () => void;
  subtitle?: ReactNode;
}

export function VenueFixtureMiniBar({ fixtureType, onExpand, subtitle }: VenueFixtureMiniBarProps) {
  return <MiniBar icon={<Icon name="build" />} title={t(`venue.fixture.${fixtureType}` as MessageKey)} subtitle={subtitle} onExpand={onExpand} />;
}
