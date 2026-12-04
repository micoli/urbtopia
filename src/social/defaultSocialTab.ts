import type { SocialTab } from '../store/uiStore';

// A player with an email but no Handle lands on Profile, where the Handle is chosen; a signed-out player lands on Friends
// (the Social window then shows the sign-in prompt); everyone else lands on the Inbox when something waits, else on Friends.
export function defaultSocialTab(connected: { hasEmail: boolean; status: string; pending: number }): SocialTab {
  if (!connected.hasEmail) return 'friends';
  if (connected.status === 'no-handle') return 'profile';
  return connected.pending > 0 ? 'inbox' : 'friends';
}
