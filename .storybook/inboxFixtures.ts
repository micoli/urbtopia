import { SOCIAL_GROUPS, SOCIAL_PROFILE } from './socialFixtures';
import type { InboxPanelProps } from '../src/ui/social/inbox/InboxPanel';

const NOW = 1_790_000_000_000;
const HOUR = 3_600_000;
const noop = () => {};

const CITIES = [
  { id: 'city-1', name: 'River Bend', createdAt: 0 },
  { id: 'city-2', name: 'Hill Town', createdAt: 0 },
];

const [offer] = SOCIAL_PROFILE.offers;

export const INBOX_PROPS: InboxPanelProps = {
  status: 'ready',
  profile: {
    ...SOCIAL_PROFILE,
    elsewhere: offer ? [{ ...offer, id: 'offer-2', cityId: 'city-2', state: 'accepted', claimable: ['lot'], claimDeadline: NOW + 5 * HOUR }] : [],
  },
  groups: SOCIAL_GROUPS,
  offline: false,
  busy: false,
  failure: null,
  now: NOW,
  cities: CITIES,
  openCityId: 'city-1',
  focus: null,
  answered: null,
  switchRefused: false,
  shortfallOf: () => ({ locked: false, storage: [], urbs: 0 }),
  onAccept: noop,
  onDecline: noop,
  onSwitchCity: noop,
  onOpenExchanges: noop,
  onOpenRequests: noop,
  onOpenConversation: noop,
  onOpenGroup: noop,
};
