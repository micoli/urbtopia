import { socialStore, type SocialActions } from '../store/socialStore';
import { uiStore } from '../store/uiStore';

// Reopens the Inbox on the offer a City switch left from, once the social state is back.
export function resumeInbox(offerId: string | null, actions: Pick<SocialActions, 'reconcileTrades' | 'poll'>): () => void {
  if (offerId === null) return () => {};
  const stop = socialStore.subscribe((store) => {
    if (!store.profile) return;
    stop();
    if (!uiStore.getState().socialOpen) uiStore.getState().toggleSocial();
    uiStore.getState().setSocialTab('inbox');
    socialStore.getState().setInboxFocus(offerId);
    void actions.reconcileTrades().then(() => actions.poll());
  });
  return stop;
}
