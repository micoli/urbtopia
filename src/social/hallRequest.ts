import type { PendingHallRequest, SocialStatus } from '../store/socialStore';
import type { SocialState } from './types';

export type HallRequestState = 'hidden' | 'offer' | 'sent' | 'missing-email' | 'missing-handle';

interface HallRequestContext {
  userId: string;
  acceptsRequests: boolean;
  hasEmail: boolean;
  status: SocialStatus;
  profile: SocialState | null;
  requested: readonly string[];
}

// What the Friend request button of a Hall of fame owner shows.
export function hallRequestState({ userId, acceptsRequests, hasEmail, status, profile, requested }: HallRequestContext): HallRequestState {
  if (!acceptsRequests) return 'hidden';
  if (!hasEmail) return 'missing-email';
  if (status === 'no-handle') return 'missing-handle';
  if (!profile || profile.friends.some((friend) => friend.userId === userId)) return 'hidden';
  if (requested.includes(userId) || profile.outgoing.some((request) => request.userId === userId)) return 'sent';
  return 'offer';
}

const linkedIds = (profile: SocialState): Set<string> => new Set([...profile.friends, ...profile.outgoing].map((player) => player.userId));

// A request the player cancelled, or a Friend they removed, can be asked again; a pending one that now exists is done.
export function settleHallRequests(previous: SocialState | null, next: SocialState, requested: string[], pending: PendingHallRequest | null) {
  const linked = linkedIds(next);
  const before = previous ? linkedIds(previous) : new Set<string>();
  return {
    hallRequested: requested.filter((userId) => linked.has(userId) || !before.has(userId)),
    pendingHallRequest: pending && linked.has(pending.userId) ? null : pending,
  };
}

// The tab a pending request leads to, each one only once: Profile to choose the Handle, then the Hall of fame.
export function pendingHallStep(pending: PendingHallRequest | null, status: SocialStatus, profile: SocialState | null): 'profile' | 'hall' | null {
  if (!pending) return null;
  if (status === 'no-handle') return pending.shown ? null : 'profile';
  if (!profile || pending.shown === 'hall') return null;
  return 'hall';
}
