import { describe, expect, it } from 'vitest';
import { defaultSocialTab } from './defaultSocialTab';

describe('defaultSocialTab', () => {
  it.each([
    [{ hasEmail: false, status: 'idle', pending: 3 }, 'friends'],
    [{ hasEmail: true, status: 'no-handle', pending: 0 }, 'profile'],
    [{ hasEmail: true, status: 'ready', pending: 2 }, 'inbox'],
    [{ hasEmail: true, status: 'offline', pending: 1 }, 'inbox'],
    [{ hasEmail: true, status: 'ready', pending: 0 }, 'friends'],
    [{ hasEmail: true, status: 'loading', pending: 0 }, 'friends'],
  ] as const)('lands %j on %s', (connected, tab) => {
    expect(defaultSocialTab(connected)).toBe(tab);
  });
});
