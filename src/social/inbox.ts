import type { Friend, FriendRequest, Group, SocialState, TradeOffer } from './types';

// `count` is what the line weighs in the Social badge.
export type InboxLine =
  | { kind: 'offer'; key: string; count: number; offer: TradeOffer }
  | { kind: 'claim'; key: string; count: number; offer: TradeOffer; elsewhere: boolean }
  | { kind: 'request'; key: string; count: number; request: FriendRequest }
  | { kind: 'conversation'; key: string; count: number; at: number; friend: Friend }
  | { kind: 'group'; key: string; count: number; at: number; group: Group };

type ClaimLine = Extract<InboxLine, { kind: 'claim' }>;
type TalkLine = Extract<InboxLine, { kind: 'conversation' | 'group' }>;

function offerLines(profile: SocialState): InboxLine[] {
  return profile.offers
    .filter((offer) => offer.state === 'open' && offer.role === 'recipient')
    .sort((a, b) => a.expiresAt - b.expiresAt)
    .map((offer) => ({ kind: 'offer', key: `offer:${offer.id}`, count: 1, offer }));
}

function claimsOf(offers: readonly TradeOffer[], elsewhere: boolean): ClaimLine[] {
  return offers
    .filter((offer) => offer.claimable.length > 0)
    .map((offer) => ({ kind: 'claim', key: `claim:${offer.id}`, count: offer.claimable.length, offer, elsewhere }));
}

export function claimDeadlineOf(offer: TradeOffer): number | null {
  return offer.state === 'accepted' && offer.claimable.includes('lot') ? offer.claimDeadline : null;
}

function claimLines(profile: SocialState): InboxLine[] {
  const deadline = (line: ClaimLine) => claimDeadlineOf(line.offer) ?? Number.MAX_SAFE_INTEGER;
  return [...claimsOf(profile.offers, false), ...claimsOf(profile.elsewhere, true)].sort((a, b) => deadline(a) - deadline(b) || a.offer.createdAt - b.offer.createdAt);
}

function requestLines(profile: SocialState): InboxLine[] {
  return [...profile.incoming].sort((a, b) => b.at - a.at).map((request) => ({ kind: 'request', key: `request:${request.userId}`, count: 1, request }));
}

function talkLines(profile: SocialState | null, groups: readonly Group[]): InboxLine[] {
  const conversations: TalkLine[] = (profile?.friends ?? [])
    .filter((friend) => friend.unread > 0)
    .map((friend) => ({ kind: 'conversation', key: `conversation:${friend.userId}`, count: friend.unread, at: friend.lastMessageAt ?? 0, friend }));
  const unreadGroups: TalkLine[] = groups
    .filter((group) => group.unread > 0)
    .map((group) => ({ kind: 'group', key: `group:${group.id}`, count: group.unread, at: group.lastMessageAt ?? 0, group }));
  return [...conversations, ...unreadGroups].sort((a, b) => b.at - a.at);
}

// What waits for a gesture of the player, one line per subject, in the order the Inbox shows it.
export function inboxLines(profile: SocialState | null, groups: Group[] | null): InboxLine[] {
  const talk = talkLines(profile, groups ?? []);
  if (!profile) return talk;
  return [...offerLines(profile), ...claimLines(profile), ...requestLines(profile), ...talk];
}

export type OfferFate = 'waiting' | 'arriving' | 'delivered' | 'collected' | 'gone';

// What became of an offer the Inbox points at, once answered or after a City switch.
export function offerFate(profile: SocialState, offerId: string): OfferFate {
  if (profile.elsewhere.some((offer) => offer.id === offerId && offer.claimable.length > 0)) return 'waiting';
  const offer = profile.offers.find((candidate) => candidate.id === offerId);
  if (!offer) return 'gone';
  if (offer.state === 'open') return offer.role === 'recipient' ? 'waiting' : 'gone';
  const received = offer.state === 'accepted' && offer.role === 'recipient';
  if (offer.claimable.length > 0) return received ? 'arriving' : 'waiting';
  if (received && offer.claimed.includes('lot')) return 'delivered';
  return offer.claimed.length > 0 ? 'collected' : 'gone';
}
