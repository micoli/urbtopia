import { SURFACE } from '../../core';
import { t } from '../../i18n/t';
import { cloudEnabled } from '../../persistence/cloud/cloudConfig';
import { pendingChallengesCount } from '../../challenges/pendingCount';
import { pendingSocialCount } from '../../social/pendingCount';
import { useChallenges, useGame, useSocial, useUi } from '../common/hooks';
import { useSanctionedHomes } from '../common/useSanctionedHomes';
import { guideOf } from '../tutorial/tutorialGuide';
import type { IconName } from '../common/iconRegistry';

export interface NavAction {
  id: string;
  icon: IconName;
  image?: string;
  label: string;
  pressed: boolean;
  disabled: boolean;
  guided: boolean;
  badge?: number;
  badgeLabel?: string;
  onClick: () => void;
}

export function useNavActions({ separateEvents = false }: { separateEvents?: boolean } = {}): NavAction[] {
  const flyout = useUi((store) => store.flyout);
  const underground = useUi((store) => store.level !== SURFACE);
  const tool = useUi((store) => store.tool);
  const marketOpen = useUi((store) => store.marketOpen);
  const marketTab = useUi((store) => store.marketTab);
  const settingsOpen = useUi((store) => store.settingsOpen);
  const statsOpen = useUi(store => store.statsOpen);
  const toggleStats = useUi(store => store.toggleStats);
  const socialOpen = useUi(store => store.socialOpen);
  const toggleSocial = useUi(store => store.toggleSocial);
  const codexOpen = useUi(store => store.codexOpen);
  const openCodex = useUi(store => store.openCodex);
  const openFlyout = useUi((store) => store.openFlyout);
  const analyticsLayer = useUi((store) => store.analyticsLayer);
  const toggleMarket = useUi((store) => store.toggleMarket);
  const toggleSettings = useUi((store) => store.toggleSettings);
  const marketUnlocked = useGame((store) => store.state.marketUnlocked);
  const pendingRequests = useSocial(store => pendingSocialCount(store.profile, store.groups));
  const challengeSnapshot = useChallenges((store) => store.snapshot);
  const seenChallenges = useChallenges((store) => store.seen);
  const newChallenges = useGame((store) => (store.state.marketUnlocked ? pendingChallengesCount(store.state, challengeSnapshot, seenChallenges) : 0));
  const sanctionedCount = useSanctionedHomes().length;
  const guidedFlyout = guideOf(useGame((store) => store.state.tutorial)).flyout;

  return [
    { id: 'build', icon: 'build', image: 'bulldozer.png', label: t('dock.build'), pressed: flyout === 'build', disabled: underground, guided: guidedFlyout === 'build', onClick: () => openFlyout('build') },
    { id: 'roads', icon: 'roads', image: 'infrastructure-networks.png', label: t('dock.networks'), pressed: flyout === 'roads', disabled: false, guided: guidedFlyout === 'roads', onClick: () => openFlyout('roads') },
    { id: 'parcels', icon: 'map', image: 'map.png', label: t('dock.parcels'), pressed: flyout === 'land' || tool?.kind === 'parcel' || analyticsLayer !== null, disabled: underground, guided: false, onClick: () => openFlyout('land') },
    { id: 'market', icon: 'market', image: 'market.png', label: t(separateEvents ? 'market.title' : 'dock.market'), pressed: marketOpen && (!separateEvents || marketTab === 'market'), disabled: !marketUnlocked, guided: false, badge: separateEvents ? undefined : newChallenges, badgeLabel: t('challenge.badge'), onClick: () => toggleMarket(separateEvents ? 'market' : undefined) },
    ...(separateEvents ? [{ id: 'events', icon: 'calendar' as const, image: 'calendar.png', label: t('market.tab.events'), pressed: marketOpen && marketTab === 'events', disabled: !marketUnlocked, guided: false, badge: newChallenges, badgeLabel: t('challenge.badge'), onClick: () => toggleMarket('events') }] : []),
    { id: 'stats', icon: 'stats', image: 'town-management.png', label: t('eco.title'), pressed: statsOpen, disabled: false, guided: false, badge: sanctionedCount, badgeLabel: t('sanction.alert'), onClick: toggleStats },
    ...(cloudEnabled ? [{ id: 'social', icon: 'globe' as const, image: 'social-network.png', label: t('social.title'), pressed: socialOpen, disabled: false, guided: false, badge: pendingRequests, onClick: toggleSocial }] : []),
    { id: 'codex', icon: 'book' as const, image: 'codex.png', label: t('codex.title'), pressed: codexOpen, disabled: false, guided: false, onClick: () => openCodex() },
    { id: 'settings', icon: 'settings' as const, image: 'settings.png', label: t('dock.settings'), pressed: settingsOpen, disabled: false, guided: false, onClick: toggleSettings },
  ];
}
