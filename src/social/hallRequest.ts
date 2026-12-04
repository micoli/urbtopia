import type { SocialStatus } from '../store/socialStore';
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
