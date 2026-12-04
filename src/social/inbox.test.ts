import { describe, expect, it } from 'vitest';
import { inboxLines, offerFate } from './inbox';
import { pendingSocialCount } from './pendingCount';
import type { Group, SocialState, TradeOffer } from './types';

const offer = (id: string, change: Partial<TradeOffer> = {}): TradeOffer => ({
  id, role: 'recipient', peerId: 'x', peerHandle: 'X', peerAvatar: null, lot: [{ item: 'wood', quantity: 1 }], price: 1, state: 'open',
  createdAt: 0, expiresAt: 1, claimDeadline: null, claimable: [], claimed: [], ...change,
});

const friend = (userId: string, unread: number, lastMessageAt: number) => ({ userId, handle: userId, avatar: null, since: 0, unread, lastMessageAt, medals: [] });

const group = (id: string, unread: number, lastMessageAt: number): Group => ({ id, name: id, creatorId: 'a', members: [], unread, lastMessageAt, lastMessageFrom: null, lastMessagePreview: null });

const profile: SocialState = {
  revision: 1, handle: 'Alice', avatar: null, findable: true, acceptsHallRequests: true, handleChangedAt: 0,
  friends: [friend('bob', 2, 10), friend('carol', 0, 99), friend('dan', 1, 30)],
  incoming: [{ userId: 'old', handle: 'Old', avatar: null, at: 1 }, { userId: 'new', handle: 'New', avatar: null, at: 2 }],
  outgoing: [{ userId: 'out', handle: 'Out', avatar: null, at: 0 }],
  blocked: [],
  offers: [
    offer('late', { expiresAt: 500 }),
    offer('soon', { expiresAt: 100 }),
    offer('mine', { role: 'sender' }),
    offer('here', { state: 'accepted', claimable: ['lot'], claimDeadline: 900 }),
  ],
  elsewhere: [
    offer('there', { role: 'sender', cityId: 'c2', state: 'refused', claimable: ['lot'] }),
    offer('urgent', { cityId: 'c2', state: 'accepted', claimable: ['lot'], claimDeadline: 200 }),
    offer('open-there', { role: 'sender', cityId: 'c2' }),
  ],
};

const groups = [group('g1', 4, 20), group('g2', 0, 99)];

describe('inboxLines', () => {
  it('lists one line per subject: offers by expiry, claims by deadline, requests, then conversations by latest message', () => {
    expect(inboxLines(profile, groups).map((line) => line.key)).toEqual([
      'offer:soon', 'offer:late',
      'claim:urgent', 'claim:here', 'claim:there',
      'request:new', 'request:old',
      'conversation:dan', 'group:g1', 'conversation:bob',
    ]);
  });

  it('marks the claims of other Cities', () => {
    const claims = inboxLines(profile, null).flatMap((line) => (line.kind === 'claim' ? [[line.offer.id, line.elsewhere]] : []));
    expect(claims).toEqual([['urgent', true], ['here', false], ['there', true]]);
  });

  it('weighs as much as the Social badge, claims of other Cities included', () => {
    const total = inboxLines(profile, groups).reduce((sum, line) => sum + line.count, 0);
    expect(total).toBe(pendingSocialCount(profile, groups));
    expect(total).toBe(2 + 3 + 2 + 3 + 4);
  });

  it('is empty without anything waiting', () => {
    expect(inboxLines(null, null)).toEqual([]);
  });
});

describe('offerFate', () => {
  const with_ = (change: Partial<TradeOffer>, elsewhere = false): SocialState => ({ ...profile, offers: elsewhere ? [] : [offer('o', change)], elsewhere: elsewhere ? [offer('o', change)] : [] });

  it.each([
    ['open received offer', with_({}), 'waiting'],
    ['claim owed to another City', with_({ state: 'accepted', claimable: ['lot'] }, true), 'waiting'],
    ['accepted, Lot not arrived', with_({ state: 'accepted', claimable: ['lot'] }), 'arriving'],
    ['accepted, Lot arrived', with_({ state: 'accepted', claimed: ['lot'] }), 'delivered'],
    ['returned Lot collected', with_({ role: 'sender', state: 'refused', claimed: ['lot'] }), 'collected'],
    ['no longer listed', { ...profile, offers: [], elsewhere: [] } as SocialState, 'gone'],
  ])('%s', (_, state, fate) => {
    expect(offerFate(state, 'o')).toBe(fate);
  });
});
