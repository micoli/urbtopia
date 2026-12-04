import { sendAchievementSignal } from '../store/achievementSignal';
import { cloudEnabled } from '../persistence/cloud/cloudConfig';
import { cloudStore } from '../store/cloudStore';
import { SAVE_KEY } from '../persistence/saveStore';
import { readRegistry } from '../persistence/cities';
import { openCityId, rawSaveStore, saveStore } from '../persistence/instance';
import { gameStore } from '../store/gameStore';
import { readOnlyStore } from '../store/readOnlyStore';
import { showcaseStore, type VisitOrigin } from '../store/showcaseStore';
import { socialStore } from '../store/socialStore';
import { uiStore } from '../store/uiStore';
import { FriendCitiesController, friendCitiesOutdated } from './friendCitiesController';
import { loadShowcaseClient } from './loadShowcaseClient';
import { showcasePublishHandle } from './publishHandle';
import { ShowcaseError } from './types';
import { ShowcasePublisher } from './showcasePublisher';
import { VisitController } from './visitController';

let selectionBeforeVisit: number | null | undefined;
let visitOrigin: VisitOrigin = 'hall';

// The visited city has other buildings: the selection and the tool of the player's own city are put aside.
function presentVisit(): void {
  const ui = uiStore.getState();
  if (selectionBeforeVisit === undefined) selectionBeforeVisit = ui.selectedBuildingId;
  ui.cancelTool();
  uiStore.setState({ selectedBuildingId: null });
  if (ui.socialOpen) ui.toggleSocial();
}

function restoreSelection(): void {
  if (selectionBeforeVisit === undefined) return;
  uiStore.setState({ selectedBuildingId: selectionBeforeVisit });
  selectionBeforeVisit = undefined;
}

// A Visit started from a Friend's Cities comes back to that list.
function returnToOrigin(): void {
  if (visitOrigin !== 'friend') return;
  visitOrigin = 'hall';
  const ui = uiStore.getState();
  if (!ui.socialOpen) ui.toggleSocial();
  uiStore.getState().setSocialTab('friends');
}

export function installShowcase(): () => void {
  if (!cloudEnabled) return () => {};

  let disposed = false;
  let stopWatching = () => {};

  void loadShowcaseClient(openCityId()).then((client) => {
    if (!client || disposed) return;
    const store = showcaseStore.getState();
    const publisher = new ShowcasePublisher({
      client,
      isMember: () => socialStore.getState().profile !== null,
      readLocal: () => saveStore.get(SAVE_KEY),
      cityName: () => readRegistry(rawSaveStore)?.cities.find((city) => city.id === openCityId())?.name ?? '',
      onStatus: (status) => showcaseStore.getState().setStatus(status),
    });
    const visits = new VisitController({
      client,
      game: {
        state: () => gameStore.getState().state,
        replaceState: (state, change) => gameStore.getState().replaceState(state, change),
        tick: (now) => gameStore.getState().tick(now),
      },
      readOnly: { get: () => readOnlyStore.getState().readOnly, set: (readOnly) => readOnlyStore.getState().set(readOnly) },
      now: Date.now,
      onState: (visit) => showcaseStore.getState().setVisit(visit),
    });
    const friendCities = new FriendCitiesController(client, (state) => showcaseStore.getState().setFriendCities(state));
    store.enable({
      openFriendCities: (userId, handle) => {
        showcaseStore.getState().dismissVisitFailure();
        return friendCities.open(userId, handle);
      },
      closeFriendCities: () => friendCities.close(),
      refreshHallOfFame: async () => {
        showcaseStore.getState().setHallOfFame('loading');
        try {
          showcaseStore.getState().setHallOfFame('ready', await client.hallOfFame());
        } catch (error) {
          showcaseStore.getState().setHallOfFame(error instanceof ShowcaseError && error.kind === 'offline' ? 'offline' : 'error');
        }
      },
      acknowledgeNotice: () => publisher.acknowledgeNotice().catch(() => {}),
      setOptOut: (optedOut) => publisher.setOptOut(optedOut).catch(() => {}),
      visit: async (userId, cityId, origin = 'hall') => {
        sendAchievementSignal('visitStarted');
        await visits.visit(userId, cityId);
        if (showcaseStore.getState().visit.kind !== 'visiting') return;
        visitOrigin = origin;
        if (origin !== 'friend') friendCities.close();
        presentVisit();
      },
      leaveVisit: () => {
        visits.leave();
        restoreSelection();
        returnToOrigin();
      },
    });
    const dropOutdatedCities = (socialClosed: boolean) => {
      const { friendCities: list, visit } = showcaseStore.getState();
      if (!list) return;
      const friendIds = socialStore.getState().profile?.friends.map((friend) => friend.userId) ?? null;
      if (friendCitiesOutdated({ userId: list.userId, socialClosed, visiting: visit.kind === 'visiting', friendIds })) friendCities.close();
    };
    const stopUi = uiStore.subscribe((ui, previous) => {
      if (ui.socialOpen === previous.socialOpen && ui.socialTab === previous.socialTab) return;
      showcaseStore.getState().dismissVisitFailure();
      dropOutdatedCities(previous.socialOpen && !ui.socialOpen);
    });
    let knownEmail = cloudStore.getState().account?.email ?? null;
    const stopAccount = cloudStore.subscribe((cloud) => {
      const email = cloud.account?.email ?? null;
      if (email === knownEmail) return;
      knownEmail = email;
      friendCities.close();
    });
    showcasePublishHandle.current = (envelope) => void publisher.publish(envelope);

    const followProfile = () => {
      if (socialStore.getState().profile === null) return;
      if (publisher.status === null) void publisher.loadStatus();
    };
    followProfile();
    const stopSocial = socialStore.subscribe(() => {
      followProfile();
      dropOutdatedCities(false);
    });
    const stopReadOnly = readOnlyStore.subscribe((state) => {
      if (state.readOnly || !visits.visiting) return;
      visits.abandon();
      visitOrigin = 'hall';
      restoreSelection();
    });
    stopWatching = () => {
      stopSocial();
      stopReadOnly();
      stopUi();
      stopAccount();
      showcasePublishHandle.current = () => {};
    };
  });

  return () => {
    disposed = true;
    stopWatching();
  };
}
