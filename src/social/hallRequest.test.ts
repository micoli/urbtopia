import { describe, expect, it } from 'vitest';
import { socialStore } from '../store/socialStore';
import { FakeSocialWorld } from './fakeSocialClient';
import { hallRequestState, pendingHallStep } from './hallRequest';
import { parseHallOfFame } from '../showcase/parseHallOfFame';
import { createSocialActions } from './socialActions';

const NOW = 1_700_000_000_000;

async function setup() {
  const world = new FakeSocialWorld(() => NOW);
  const alice = world.addPlayer('a', 'a@example.com', 'Alice');
  const bob = world.addPlayer('b', 'b@example.com', 'Bob');
  socialStore.setState({ status: 'idle', profile: null, hallRequested: [], hallRequestFailure: null, pendingHallRequest: null });
  const signals: string[] = [];
  const actions = createSocialActions(alice, socialStore.getState(), () => null, () => null, null, () => [], (signal) => signals.push(signal));
  await actions.refresh();
  return { world, alice, bob, actions, signals };
}

const view = (userId: string, acceptsRequests = true) => {
  const { profile, status, hallRequested } = socialStore.getState();
  return hallRequestState({ userId, acceptsRequests, hasEmail: true, status, profile, requested: hallRequested });
};

describe('Friend request from the Hall of fame', () => {
  it('opens a request and shows it as sent', async () => {
    const { actions, signals } = await setup();
    expect(view('b')).toBe('offer');
    await actions.requestFromHall('b');
    expect(socialStore.getState().profile?.outgoing.map((request) => request.userId)).toEqual(['b']);
    expect(view('b')).toBe('sent');
    expect(signals).toEqual(['friendRequestSent']);
  });

  it('shows as sent even when the server opened nothing', async () => {
    const { bob, actions } = await setup();
    await bob.setAcceptsHallRequests(false);
    await actions.requestFromHall('b');
    expect(socialStore.getState().profile?.outgoing).toEqual([]);
    expect(view('b')).toBe('sent');
  });

  it('keeps the reason of a failure and stays offered', async () => {
    const { world, actions } = await setup();
    for (let index = 0; index < 20; index += 1) {
      world.addPlayer(`p${index}`, `p${index}@example.com`, `Player${index}`);
      await actions.requestFromHall(`p${index}`);
    }
    await actions.requestFromHall('b');
    expect(socialStore.getState().hallRequestFailure).toMatchObject({ userId: 'b', error: 'cap-outgoing' });
    expect(view('b')).toBe('offer');
  });

  it('is hidden for a Friend and for an owner who refuses', async () => {
    const { bob, actions } = await setup();
    expect(view('b', false)).toBe('hidden');
    await actions.requestFromHall('b');
    await bob.acceptRequest('a');
    await actions.refresh();
    expect(view('b')).toBe('hidden');
  });

  it('asks for the setup when the email or the Handle is missing', () => {
    const base = { userId: 'b', acceptsRequests: true, profile: null, requested: [] };
    expect(hallRequestState({ ...base, hasEmail: false, status: 'idle' })).toBe('missing-email');
    expect(hallRequestState({ ...base, hasEmail: true, status: 'no-handle' })).toBe('missing-handle');
    expect(hallRequestState({ ...base, hasEmail: true, status: 'loading' })).toBe('hidden');
  });

  it('is offered again once the outgoing request is cancelled', async () => {
    const { actions } = await setup();
    await actions.requestFromHall('b');
    await actions.refuse('b');
    expect(view('b')).toBe('offer');
  });

  it('forgets the pending request once it is sent', async () => {
    const { actions } = await setup();
    socialStore.getState().setPendingHallRequest({ userId: 'b', handle: 'Bob' });
    await actions.requestFromHall('b');
    expect(socialStore.getState().pendingHallRequest).toBeNull();
  });

  it('forgets the pending request once the request exists by another way', async () => {
    const { actions } = await setup();
    socialStore.getState().setPendingHallRequest({ userId: 'b', handle: 'Bob' });
    await actions.sendRequest('b@example.com');
    expect(socialStore.getState().pendingHallRequest).toBeNull();
  });

  it('forgets everything with the account', async () => {
    const { actions } = await setup();
    await actions.requestFromHall('b');
    socialStore.getState().setPendingHallRequest({ userId: 'c', handle: 'Carol' });
    socialStore.getState().resetHallRequests();
    expect(socialStore.getState()).toMatchObject({ hallRequested: [], pendingHallRequest: null, hallRequestFailure: null });
  });

  it('leads a pending request to the Handle then to the Hall of fame, once each', async () => {
    await setup();
    const { profile } = socialStore.getState();
    const pending = { userId: 'b', handle: 'Bob' };
    expect(pendingHallStep(pending, 'idle', null)).toBeNull();
    expect(pendingHallStep(pending, 'no-handle', null)).toBe('profile');
    expect(pendingHallStep({ ...pending, shown: 'profile' }, 'no-handle', null)).toBeNull();
    expect(pendingHallStep({ ...pending, shown: 'profile' }, 'ready', profile)).toBe('hall');
    expect(pendingHallStep({ ...pending, shown: 'hall' }, 'ready', profile)).toBeNull();
    expect(pendingHallStep(null, 'ready', profile)).toBeNull();
  });

  it('changes the setting', async () => {
    const { actions } = await setup();
    await actions.setAcceptsHallRequests(false);
    expect(socialStore.getState().profile).toMatchObject({ acceptsHallRequests: false, findable: true });
  });

  it('reads whether an entry accepts requests', () => {
    const row = { rank: 1, userId: 'u', cityId: 'c', cityName: 'Town', handle: 'Bob', avatar: null, citizens: 3 };
    expect(parseHallOfFame([{ ...row, acceptsRequests: true }])[0]?.acceptsRequests).toBe(true);
    expect(parseHallOfFame([row])[0]?.acceptsRequests).toBe(false);
  });
});
