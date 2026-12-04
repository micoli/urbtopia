const RESUME_KEY = 'urbtopia-inbox-resume';

type ResumeStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

// A City switch reloads the page: the offer to reopen the Inbox on survives it here.
export function saveInboxResume(storage: ResumeStorage, offerId: string): void {
  storage.setItem(RESUME_KEY, offerId);
}

export function takeInboxResume(storage: ResumeStorage): string | null {
  const offerId = storage.getItem(RESUME_KEY);
  storage.removeItem(RESUME_KEY);
  return offerId;
}
