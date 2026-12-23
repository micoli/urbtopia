import type { GameState, Petition } from '../../core';
import { t } from '../../i18n/t';
import { districtLabel } from './districtLabel';
import { causeLabel } from './causeLabel';
import { formatDays } from './formatDays';

export function PetitionRow({ petition, day, ownedParcels }: { petition: Petition; day: number; ownedParcels: GameState['ownedParcels'] }) {
  return (
    <li className="politics-row" data-escalated={petition.escalated}>
      <div className="politics-row-text">
        <strong>{t('politics.petition.missing').replace('{cause}', causeLabel(petition.cause))}</strong>
        <small>{districtLabel(ownedParcels, petition.parcel)} · {formatDays(Math.max(0, day - petition.since))}</small>
        {petition.escalated && <small className="politics-row-status">{t('politics.petition.escalated')}</small>}
      </div>
    </li>
  );
}
