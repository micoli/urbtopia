import { energyStats } from '../../core';
import { t } from '../../i18n/t';
import { useGame } from '../common/hooks';
import { Note } from '../common/Note';

export function PowerShortageNote({ inline = false }: { inline?: boolean } = {}) {
  const state = useGame((store) => store.state);
  if ((state.adaptationUntil ?? 0) > state.lastSeen) return null;
  const { economicRatio } = energyStats(state);
  if (economicRatio >= 1) return null;
  const message = economicRatio <= 0 ? t('power.halted') : t('power.slowed') + ' (' + Math.round(economicRatio * 100) + ' %)';
  return inline ? <>{message}</> : <Note>{message}</Note>;
}
