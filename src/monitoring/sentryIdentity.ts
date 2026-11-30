import * as Sentry from '@sentry/react';
import type { StoreApi } from 'zustand/vanilla';
import type { CloudStore } from '../store/cloudStore';

export interface IdentityScope {
  setUser: (user: { id: string; email?: string } | null) => void;
  setTag: (key: string, value: string) => void;
}

export function installSentryIdentity(
  store: Pick<StoreApi<CloudStore>, 'getState' | 'subscribe'>,
  cityId: string,
  scope: IdentityScope = Sentry.getGlobalScope(),
): void {
  scope.setTag('cityId', cityId);
  const apply = (account: CloudStore['account']) => {
    scope.setTag('userId', account?.userId ?? 'none');
    if (!account) return scope.setUser(null);
    scope.setUser({ id: account.userId, ...(account.email ? { email: account.email } : {}) });
  };
  apply(store.getState().account);
  store.subscribe((state, previous) => {
    if (state.account === previous.account) return;
    apply(state.account);
  });
}
