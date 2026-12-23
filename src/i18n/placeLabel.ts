import { compassDirectionOfTile, type Building, type Coord, type GameState } from '../core';
import { buildingNameWithType } from './buildingName';
import { t } from './t';

export function placeLabel(ownedParcels: GameState['ownedParcels'], { x, y }: Coord): string {
  return `${t(`compass.${compassDirectionOfTile(ownedParcels, { x, y })}`)} (${x}, ${y})`;
}

// A plain string, for the places that cannot hold a link, such as a button.
export function buildingLabel(state: Pick<GameState, 'seed' | 'ownedParcels'>, building: Building): string {
  return `${buildingNameWithType(state.seed, building)} · ${placeLabel(state.ownedParcels, building)}`;
}
