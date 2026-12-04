import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { INBOX_PROPS } from '../../../../.storybook/inboxFixtures';
import { SOCIAL_PROFILE } from '../../../../.storybook/socialFixtures';
import { t } from '../../../i18n/t';
import { InboxPanel, type InboxPanelProps } from './InboxPanel';

const panel = (props: Partial<InboxPanelProps> = {}) => renderToStaticMarkup(<InboxPanel {...INBOX_PROPS} {...props} />);

const buttonWith = (html: string, label: string) => html.match(new RegExp(`<button[^>]*>(?:(?!</button>).)*${label}`))?.[0] ?? '';

const [offer] = SOCIAL_PROFILE.offers;

describe('Inbox panel', () => {
  it('shows an offer with its receiving City and its answers', () => {
    const html = panel();
    expect(html).toContain(t('inbox.offer.city').replace('{C}', 'River Bend'));
    expect(buttonWith(html, t('exchanges.accept'))).not.toContain('disabled=""');
    expect(html).toContain(t('exchanges.refuse'));
    expect(html).toContain(t('inbox.otherCity'));
  });

  it('says how much is missing next to the disabled Accept', () => {
    const html = panel({ shortfallOf: () => ({ locked: false, storage: [{ compartment: 'materials', missing: 12 }], urbs: 40 }) });
    expect(buttonWith(html, t('exchanges.accept'))).toContain('disabled=""');
    expect(html).toContain(t('inbox.short.urbs').replace('{N}', '40'));
    expect(html).toContain(t('inbox.short.storage').replace('{N}', '12').replace('{C}', t('panel.materials')));
  });

  it('asks to open the City a claim is owed to, with its deadline', () => {
    const html = panel();
    expect(html).toContain(t('inbox.claim.elsewhere').replace('{C}', 'Hill Town'));
    expect(html).toContain(t('inbox.openCity').replace('{C}', 'Hill Town'));
    expect(html).toContain(t('inbox.claim.deadline').replace('{T}', '5 h'));
  });

  it('keeps the last known list offline, with its actions disabled and the reason', () => {
    const html = panel({ offline: true });
    expect(html).toContain(t('inbox.offline'));
    for (const label of [t('exchanges.accept'), t('exchanges.refuse'), t('inbox.openCity').replace('{C}', 'Hill Town')]) expect(buttonWith(html, label)).toContain('disabled=""');
  });

  it('names where an answered offer went', () => {
    if (!offer) throw new Error('no offer');
    const delivered = { ...SOCIAL_PROFILE, offers: [{ ...offer, state: 'accepted' as const, claimed: ['lot' as const] }] };
    expect(panel({ profile: delivered, answered: offer.id })).toContain(t('inbox.fate.delivered').replace('{C}', 'River Bend'));
  });

  it('tells the player when the offer reopened on is gone', () => {
    expect(panel({ focus: 'missing' })).toContain(t('inbox.fate.gone'));
  });

  it('says why a City switch was refused', () => {
    expect(panel({ switchRefused: true })).toContain(t('inbox.switchRefused'));
  });

  it('says when nothing waits', () => {
    expect(panel({ profile: { ...SOCIAL_PROFILE, friends: [], incoming: [], offers: [], elsewhere: [] }, groups: [] })).toContain(t('inbox.empty'));
  });
});
