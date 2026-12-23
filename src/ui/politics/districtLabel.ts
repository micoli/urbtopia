import { compassDirectionOfParcel, type GameState, type ParcelCoord } from '../../core';
import { t } from '../../i18n/t';

export function districtLabel(ownedParcels: GameState['ownedParcels'], parcel: ParcelCoord): string {
  return t('politics.petition.district')
    .replace('{direction}', t(`compass.${compassDirectionOfParcel(ownedParcels, parcel)}`))
    .replace('{x}', String(parcel.x))
    .replace('{y}', String(parcel.y));
}
