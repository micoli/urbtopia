import { describe, expect, it, vi } from 'vitest';
import { createStore } from 'zustand/vanilla';
import { installSentryIdentity } from './sentryIdentity';
import type { CloudStore } from '../store/cloudStore';

function setup() {
  const store = createStore<Pick<CloudStore, 'account'>>(() => ({ account: null }));
  const scope = { setUser: vi.fn(), setTag: vi.fn() };
  installSentryIdentity(store as never, 'c1', scope);
  return { store, scope };
}

describe('installSentryIdentity', () => {
  it('tags the city and starts anonymous', () => {
    const { scope } = setup();
    expect(scope.setTag).toHaveBeenCalledWith('cityId', 'c1');
    expect(scope.setUser).toHaveBeenLastCalledWith(null);
  });

  it('sets id and email when the account signs in, and clears them on sign out', () => {
    const { store, scope } = setup();
    store.setState({ account: { userId: 'u1', email: 'a@b.c' } as never });
    expect(scope.setUser).toHaveBeenLastCalledWith({ id: 'u1', email: 'a@b.c' });
    expect(scope.setTag).toHaveBeenLastCalledWith('userId', 'u1');
    store.setState({ account: null });
    expect(scope.setUser).toHaveBeenLastCalledWith(null);
  });
});
