import * as Sentry from '@sentry/react';
import { describe, expect, it, vi } from 'vitest';
import type { BugReportClient, BugReportSubmission } from './types';
import { sendFeedbackToSentry, withSentryFeedback } from './withSentryFeedback';

vi.mock('@sentry/react', () => ({ withScope: vi.fn(), captureFeedback: vi.fn() }));

const report: BugReportSubmission = { description: 'broken', camera: null, context: {}, cityId: 'c1', citySeed: 'amber', screenshot: null, city: null };

const account = { userId: 'user-1', email: 'player@example.com' };

function fakeClient(send: BugReportClient['send']): BugReportClient {
  return { send, list: vi.fn(), get: vi.fn(), reply: vi.fn() };
}

describe('withSentryFeedback', () => {
  it('forwards the sent report and its id to the sink and returns the id', async () => {
    const sink = vi.fn();
    const client = withSentryFeedback(fakeClient(async () => 42), () => account, sink);
    await expect(client.send(report)).resolves.toBe(42);
    expect(sink).toHaveBeenCalledWith(report, 42, account);
  });

  it('does not call the sink when the send fails', async () => {
    const sink = vi.fn();
    const client = withSentryFeedback(fakeClient(async () => Promise.reject(new Error('offline'))), () => account, sink);
    await expect(client.send(report)).rejects.toThrow('offline');
    expect(sink).not.toHaveBeenCalled();
  });

  it('keeps the report sent when the sink throws', async () => {
    const client = withSentryFeedback(fakeClient(async () => 7), () => account, () => {
      throw new Error('sentry down');
    });
    await expect(client.send(report)).resolves.toBe(7);
  });

  it('keeps the methods of a client that is a class instance', async () => {
    class Instance implements BugReportClient {
      async send() { return 1; }
      async list() { return []; }
      async get(): Promise<never> { throw new Error('none'); }
      async reply() {}
    }
    const client = withSentryFeedback(new Instance(), () => account, vi.fn());
    await expect(client.list()).resolves.toEqual([]);
    await expect(client.get(1)).rejects.toThrow('none');
    await expect(client.reply(1, 'hi')).resolves.toBeUndefined();
  });

  it('tells Sentry who sent the report and from which City', () => {
    const scope = { setContext: vi.fn(), setTags: vi.fn(), setUser: vi.fn() };
    vi.mocked(Sentry.withScope).mockImplementation(((callback: (scope: unknown) => void) => callback(scope)) as typeof Sentry.withScope);
    const capture = vi.mocked(Sentry.captureFeedback);
    capture.mockClear();
    sendFeedbackToSentry(report, 5, account);
    expect(scope.setUser).toHaveBeenCalledWith({ id: 'user-1', email: 'player@example.com' });
    expect(scope.setTags).toHaveBeenCalledWith(expect.objectContaining({ userId: 'user-1', cityId: 'c1' }));
    expect(capture).toHaveBeenCalledWith({ message: 'broken', email: 'player@example.com' });
  });

  it('leaves out the email of an account without one, and the user of an anonymous player', () => {
    const scope = { setContext: vi.fn(), setTags: vi.fn(), setUser: vi.fn() };
    vi.mocked(Sentry.withScope).mockImplementation(((callback: (scope: unknown) => void) => callback(scope)) as typeof Sentry.withScope);
    const capture = vi.mocked(Sentry.captureFeedback);
    capture.mockClear();
    sendFeedbackToSentry(report, 5, { userId: 'user-2', email: null });
    expect(scope.setUser).toHaveBeenCalledWith({ id: 'user-2' });
    expect(capture).toHaveBeenLastCalledWith({ message: 'broken' });
    sendFeedbackToSentry(report, 6, null);
    expect(scope.setUser).toHaveBeenCalledTimes(1);
  });
});
