import { advance, GAME_CONFIG } from '../core';
import { gameStore } from '../store/gameStore';
import { returnSummaryStore } from '../store/returnSummaryStore';
import { ActionButton } from '../ui/common/ActionButton';

const HOUR_MS = 60 * 60 * 1000;
const DEV_ABSENCE_MS = GAME_CONFIG.offlineCapMs + 2 * HOUR_MS;

// The summary is modal and would leave the dev tools out of reach: they close first.
export function ReturnSummaryDevButton({ onDone }: { onDone: () => void }) {
  const show = () => {
    const before = gameStore.getState().state;
    const after = advance(before, before.lastSeen + GAME_CONFIG.offlineCapMs).state;
    returnSummaryStore.getState().open({ before, after, awayMs: DEV_ABSENCE_MS, forfeitedMs: DEV_ABSENCE_MS - GAME_CONFIG.offlineCapMs, achievements: [] });
    onDone();
  };
  return (
    <>
      <ActionButton onClick={show}>Afficher le résumé de retour</ActionButton>
      <small>Simule une absence plus longue que le plafond hors ligne, sur la ville courante (sans la modifier).</small>
    </>
  );
}
