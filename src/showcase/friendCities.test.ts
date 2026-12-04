import { describe, expect, it } from 'vitest';
import type { FriendCitiesState } from '../store/showcaseStore';
import { FakeShowcaseClient } from './fakeShowcaseClient';
import { FriendCitiesController, friendCitiesOutdated } from './friendCitiesController';
import { parseFriendCities } from './parseHallOfFame';

const city = { cityId: 'c1', cityName: 'Bobville', citizens: 12, publishedAt: 0 };

function setup() {
  const client = new FakeShowcaseClient();
  client.friendCities.set('b', [city]);
  const states: (FriendCitiesState | null)[] = [];
  const controller = new FriendCitiesController(client, (state) => states.push(state));
  return { client, controller, states };
}

describe("a Friend's Cities", () => {
  it('loads the published Cities', async () => {
    const { controller, states } = setup();
    await controller.open('b', 'Bob');
    expect(states).toEqual([
      { userId: 'b', handle: 'Bob', status: 'loading', cities: [] },
      { userId: 'b', handle: 'Bob', status: 'ready', cities: [city] },
    ]);
  });

  it('says when they cannot be reached', async () => {
    const { client, controller, states } = setup();
    client.offline = true;
    await controller.open('b', 'Bob');
    expect(states.at(-1)?.status).toBe('offline');
  });

  it('drops an answer that arrives after the list was closed', async () => {
    const { controller, states } = setup();
    const opening = controller.open('b', 'Bob');
    controller.close();
    await opening;
    expect(states.at(-1)).toBeNull();
  });

  it('closes with the Social window, except during a Visit', () => {
    expect(friendCitiesOutdated({ userId: 'b', socialClosed: true, visiting: false, friendIds: ['b'] })).toBe(true);
    expect(friendCitiesOutdated({ userId: 'b', socialClosed: true, visiting: true, friendIds: ['b'] })).toBe(false);
    expect(friendCitiesOutdated({ userId: 'b', socialClosed: false, visiting: false, friendIds: ['b'] })).toBe(false);
  });

  it('closes once the player is no longer a Friend', () => {
    expect(friendCitiesOutdated({ userId: 'b', socialClosed: false, visiting: false, friendIds: [] })).toBe(true);
    expect(friendCitiesOutdated({ userId: 'b', socialClosed: false, visiting: false, friendIds: null })).toBe(false);
  });

  it('reads the date of a copy', () => {
    expect(parseFriendCities([{ ...city, publishedAt: '2026-12-01T10:00:00Z' }])).toEqual([{ ...city, publishedAt: Date.parse('2026-12-01T10:00:00Z') }]);
    expect(() => parseFriendCities([{ ...city, publishedAt: 'nope' }])).toThrow();
    expect(() => parseFriendCities({})).toThrow();
  });
});
