import { afterEach, describe, expect, it, vi } from 'vitest';
import type { SocialState } from './types';

vi.stubGlobal('window', { location: { search: '' } });
const { socialStore } = await import('../store/socialStore');
const { uiStore } = await import('../store/uiStore');
const { resumeInbox } = await import('./resumeInbox');

const profile: SocialState = { revision: 1, handle: 'Alice', avatar: null, findable: true, acceptsHallRequests: true, handleChangedAt: 0, friends: [], incoming: [], outgoing: [], blocked: [], offers: [], elsewhere: [] };

describe('resumeInbox', () => {
  afterEach(() => {
    uiStore.setState({ socialOpen: false, socialTab: 'friends' });
    socialStore.setState({ profile: null, inboxFocus: null });
  });

  it('reopens the Inbox on the offer once the profile is back, then claims', async () => {
    const actions = { reconcileTrades: vi.fn(async () => {}), poll: vi.fn(async () => {}) };
    resumeInbox('o1', actions);
    expect(uiStore.getState().socialOpen).toBe(false);
    socialStore.getState().setProfile(profile);
    expect(uiStore.getState()).toMatchObject({ socialOpen: true, socialTab: 'inbox' });
    expect(socialStore.getState().inboxFocus).toBe('o1');
    await vi.waitFor(() => expect(actions.poll).toHaveBeenCalledOnce());
    socialStore.getState().setProfile({ ...profile, revision: 2 });
    expect(actions.reconcileTrades).toHaveBeenCalledOnce();
  });

  it('does nothing without an offer to resume', () => {
    resumeInbox(null, { reconcileTrades: vi.fn(), poll: vi.fn() });
    socialStore.getState().setProfile(profile);
    expect(uiStore.getState().socialOpen).toBe(false);
  });
});
