import * as Sentry from '@sentry/react';
import { getBugReportClient } from './bugReportClientHandle';
import { createBugReportInboxStore } from './createBugReportInboxStore';

export const bugReportInboxStore = createBugReportInboxStore(getBugReportClient, (error) => {
  Sentry.captureException(error instanceof Error ? error : new Error(`bug-report-inbox: ${JSON.stringify(error)}`), { tags: { area: 'bug-report-inbox' } });
});
