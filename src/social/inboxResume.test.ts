import { describe, expect, it } from 'vitest';
import { saveInboxResume, takeInboxResume } from './inboxResume';

function storage() {
  const values = new Map<string, string>();
  return { getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, value: string) => void values.set(key, value), removeItem: (key: string) => void values.delete(key) };
}

describe('Inbox resume', () => {
  it('hands the offer back once', () => {
    const store = storage();
    saveInboxResume(store, 'o1');
    expect(takeInboxResume(store)).toBe('o1');
    expect(takeInboxResume(store)).toBeNull();
  });
});
