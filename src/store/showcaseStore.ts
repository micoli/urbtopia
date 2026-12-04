import { createStore } from 'zustand/vanilla';
import type { FriendCity, HallOfFameEntry, ShowcaseStatus } from '../showcase/types';

export type HallOfFameState = 'idle' | 'loading' | 'ready' | 'offline' | 'error';
export type VisitFailure = 'not-found' | 'newer-version' | 'invalid' | 'offline';

export type VisitState =
  | { kind: 'idle' }
  | { kind: 'loading'; userId: string }
  | { kind: 'visiting'; userId: string; handle: string; cityName: string; avatar: string | null }
  | { kind: 'failed'; reason: VisitFailure };

export interface FriendCitiesState {
  userId: string;
  handle: string;
  status: 'loading' | 'ready' | 'offline' | 'error';
  cities: FriendCity[];
}

export type VisitOrigin = 'hall' | 'friend';

export interface ShowcaseActions {
  openFriendCities: (userId: string, handle: string) => Promise<void>;
  closeFriendCities: () => void;
  refreshHallOfFame: () => Promise<void>;
  acknowledgeNotice: () => Promise<void>;
  setOptOut: (optedOut: boolean) => Promise<void>;
  visit: (userId: string, cityId: string, origin?: VisitOrigin) => Promise<void>;
  leaveVisit: () => void;
}

export interface ShowcaseStore {
  enabled: boolean;
  status: ShowcaseStatus | null;
  hallOfFame: HallOfFameState;
  entries: HallOfFameEntry[];
  visit: VisitState;
  friendCities: FriendCitiesState | null;
  actions: ShowcaseActions | null;
  enable: (actions: ShowcaseActions) => void;
  setStatus: (status: ShowcaseStatus | null) => void;
  setHallOfFame: (hallOfFame: HallOfFameState, entries?: HallOfFameEntry[]) => void;
  setVisit: (visit: VisitState) => void;
  setFriendCities: (friendCities: FriendCitiesState | null) => void;
  dismissVisitFailure: () => void;
}

export const showcaseStore = createStore<ShowcaseStore>((set, get) => ({
  enabled: false,
  status: null,
  hallOfFame: 'idle',
  entries: [],
  visit: { kind: 'idle' },
  friendCities: null,
  actions: null,
  enable: (actions) => set({ enabled: true, actions }),
  setStatus: (status) => set({ status }),
  setHallOfFame: (hallOfFame, entries) => set({ hallOfFame, entries: entries ?? get().entries }),
  setVisit: (visit) => set({ visit }),
  setFriendCities: (friendCities) => set({ friendCities }),
  dismissVisitFailure: () => set((state) => (state.visit.kind === 'failed' ? { visit: { kind: 'idle' } } : {})),
}));
