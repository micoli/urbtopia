import * as Sentry from '@sentry/react';
import type { CloudAccount } from '../persistence/cloud/types';
import type { BugReportClient, BugReportSubmission } from './types';

export type FeedbackSink = (report: BugReportSubmission, reportId: number, account: CloudAccount | null) => void;

export const sendFeedbackToSentry: FeedbackSink = (report, reportId, account) => {
  Sentry.withScope((scope) => {
    scope.setContext('report', report.context);
    scope.setTags({ reportId: String(reportId), cityId: report.cityId ?? 'none', citySeed: report.citySeed ?? 'none', userId: account?.userId ?? 'none' });
    if (account) scope.setUser({ id: account.userId, ...(account.email ? { email: account.email } : {}) });
    Sentry.captureFeedback({ message: report.description, ...(account?.email ? { email: account.email } : {}) });
  });
};

// Sentry is a copy: a failure there never fails the report the player just sent.
export function withSentryFeedback(client: BugReportClient, getAccount: () => CloudAccount | null = () => null, sink: FeedbackSink = sendFeedbackToSentry): BugReportClient {
  // Delegates instead of spreading: a client that is a class instance keeps its methods on the prototype, which a spread drops.
  return {
    list: () => client.list(),
    get: (id) => client.get(id),
    reply: (id, body) => client.reply(id, body),
    async send(report) {
      const id = await client.send(report);
      try {
        sink(report, id, getAccount());
      } catch {
        return id;
      }
      return id;
    },
  };
}
