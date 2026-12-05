import { useEffect, useMemo } from 'react';
import { useStore } from 'zustand';
import { pendingSocialCount } from '../../social/pendingCount';
import { returnSummaryStore } from '../../store/returnSummaryStore';
import { uiStore } from '../../store/uiStore';
import { useCloud, useDialogs, useReadOnly, useSocial } from '../common/hooks';
import { useSignInPromptOpen } from '../system/useSignInPromptOpen';
import { awayHours, returnLines, type ReturnLine } from './returnLines';
import { ReturnSummaryDialog } from './ReturnSummaryDialog';

function showLine(line: ReturnLine) {
  const ui = uiStore.getState();
  if (line.kind === 'collect' || line.kind === 'productions') return ui.showBuilding(line.buildingId);
  if (line.kind === 'harvests') return ui.showTile(line.tile);
  if (line.kind === 'politics') return ui.openPolitics();
}

export function ReturnSummary() {
  const summary = useStore(returnSummaryStore, (store) => store.summary);
  const readOnly = useReadOnly();
  const signInPromptOpen = useSignInPromptOpen();
  const saveConflictOpen = useCloud((store) => store.status.kind === 'conflict');
  const recoveryOpen = useDialogs((store) => store.recovery !== null);
  const inboxCount = useSocial((store) => pendingSocialCount(store.profile, store.groups));
  const lines = useMemo(() => (summary ? returnLines(summary) : []), [summary]);
  const empty = summary !== null && lines.length === 0 && inboxCount === 0;

  // A return with nothing to say leaves the way to the news.
  useEffect(() => {
    if (empty) returnSummaryStore.getState().close();
  }, [empty]);

  // Like the news, it waits for the sign-in prompt, the Save conflict and the recovery screen.
  if (!summary || readOnly || signInPromptOpen || saveConflictOpen || recoveryOpen) return null;
  if (empty) return null;

  const close = () => returnSummaryStore.getState().close();
  const show = (line: ReturnLine) => {
    close();
    showLine(line);
  };
  const showInbox = () => {
    close();
    if (!uiStore.getState().socialOpen) uiStore.getState().toggleSocial();
  };

  return <ReturnSummaryDialog awayHours={awayHours(summary.awayMs)} lines={lines} inboxCount={inboxCount} onShow={show} onShowInbox={showInbox} onClose={close} />;
}
