import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { t } from '../../../i18n/t';
import type { HallOfFameEntry } from '../../../showcase/types';
import { VisitBannerView } from '../../system/VisitBannerView';
import { SocialTabs } from '../SocialTabs';
import { HallOfFameList } from './HallOfFameList';
import { HallOfFameNoticeView } from './HallOfFameNoticeView';
import { HallOfFameToggle } from './HallOfFameToggle';
import type { HallRequestState } from '../../../social/hallRequest';
import { HallRequestView } from './HallRequestView';
import { HallRequestsToggle } from './HallRequestsToggle';
import { PendingHallRequestView } from './PendingHallRequestView';

const noop = () => {};
const entries: HallOfFameEntry[] = [
  { rank: 1, userId: 'u1', cityId: 'c1', cityName: 'Alice Harbour', handle: 'Alice', avatar: null, citizens: 1200, acceptsRequests: true },
  { rank: 2, userId: 'u2', cityId: 'c2', cityName: 'Bobville', handle: 'Bob', avatar: 'character-male-a', citizens: 900, acceptsRequests: true },
];

const list = (props: Partial<Parameters<typeof HallOfFameList>[0]> = {}) =>
  renderToStaticMarkup(<HallOfFameList state="ready" entries={entries} visitBusy={false} visitFailure={null} onVisit={noop} onRefresh={noop} {...props} />);

describe('Hall of fame list', () => {
  it('shows rank, Handle, Citizens and a Visit button for each entry', () => {
    const html = list();
    expect(html).toContain('Alice');
    expect(html).toContain('Bob');
    expect(html).toContain(t('hall.citizens').replace('{N}', '1200'));
    expect(html.match(new RegExp(`>${t('hall.visit')}<`, 'g'))).toHaveLength(2);
  });

  it('says so when nobody is ranked yet', () => {
    expect(list({ entries: [] })).toContain(t('hall.empty'));
  });

  it('tells the player they are offline', () => {
    expect(list({ state: 'offline', entries: [] })).toContain(t('hall.offline'));
  });

  it('explains why a Visit failed', () => {
    expect(list({ visitFailure: 'newer-version' })).toContain(t('visit.fail.newer-version'));
  });

  it('disables the Visit buttons while a city is opening', () => {
    expect(list({ visitBusy: true })).toContain('disabled');
  });

  it('carries no Medals', () => {
    expect(list()).not.toContain('medal-list');
  });
});

describe('Friend request button', () => {
  const request = (state: HallRequestState, failure: string | null = null) => renderToStaticMarkup(<HallRequestView state={state} failure={failure} onSend={noop} onSetup={noop} />);

  it('offers the request, then says it was sent', () => {
    expect(request('offer')).toContain(t('hall.request.send'));
    expect(request('sent')).toContain(t('hall.request.sent'));
    expect(request('hidden')).toBe('');
  });

  it('stays visible and says what is missing', () => {
    expect(request('missing-handle')).toContain(t('hall.request.send'));
    expect(request('missing-handle')).toContain(t('hall.request.missing-handle').replace("'", '&#x27;'));
  });

  it('shows why a request failed', () => {
    expect(request('offer', 'Too many requests')).toContain('Too many requests');
  });

  it('is offered again once the setup is done', () => {
    expect(renderToStaticMarkup(<PendingHallRequestView handle="Bob" failure={null} onSend={noop} onDismiss={noop} />)).toContain('Bob');
  });

  it('can be refused from the profile', () => {
    expect(renderToStaticMarkup(<HallRequestsToggle accepts onChange={noop} />)).toContain('checked');
    expect(renderToStaticMarkup(<HallRequestsToggle accepts={false} onChange={noop} />)).not.toContain('checked');
  });
});

describe('Hall of fame toggle', () => {
  it('is checked by default, since the player is in unless they opt out', () => {
    expect(renderToStaticMarkup(<HallOfFameToggle optedOut={false} onChange={noop} />)).toContain('checked');
  });

  it('is unchecked once the player opted out', () => {
    expect(renderToStaticMarkup(<HallOfFameToggle optedOut onChange={noop} />)).not.toContain('checked');
  });
});

describe('Hall of fame notice', () => {
  it('offers to keep the city in or to opt out', () => {
    const html = renderToStaticMarkup(<HallOfFameNoticeView onKeep={noop} onOptOut={noop} />);
    expect(html).toContain(t('hall.notice.keep'));
    expect(html).toContain(t('hall.notice.optOut'));
  });
});

describe('Visit banner', () => {
  it('names the visited Handle and offers to leave', () => {
    const html = renderToStaticMarkup(<VisitBannerView handle="Bob" cityName="Bobville" onLeave={noop} />);
    expect(html).toContain('Bob');
    expect(html).toContain('Bobville');
    expect(html).toContain(t('visit.leave'));
  });
});

describe('Social tabs', () => {
  it('includes the Hall of fame', () => {
    const html = renderToStaticMarkup(<SocialTabs tab="hall" inboxPending={0} friendsPending={0} groupsPending={0} exchangesPending={0} onSelect={noop} />);
    expect(html).toContain(t('social.tab.hall'));
  });
});
