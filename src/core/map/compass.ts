import { GAME_CONFIG } from '../engine/config';
import type { Coord } from './coord';

export type CompassDirection = 'N' | 'NE' | 'E' | 'SE' | 'S' | 'SW' | 'W' | 'NW' | 'center';

const CLOCKWISE_FROM_NORTH: readonly CompassDirection[] = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
// Share of the way from the centre to the edge of the owned land that still counts as the centre.
const CENTER_SHARE = 1 / 3;

function extentOf(values: readonly number[]): { middle: number; half: number } {
  const min = Math.min(...values);
  const max = Math.max(...values) + 1;
  return { middle: (min + max) / 2, half: (max - min) / 2 };
}

// Where a point, in Parcels, lies in the land the player owns.
function directionInParcels(ownedParcels: readonly Coord[], x: number, y: number): CompassDirection {
  if (ownedParcels.length === 0) return 'center';
  const horizontal = extentOf(ownedParcels.map((parcel) => parcel.x));
  const vertical = extentOf(ownedParcels.map((parcel) => parcel.y));
  const dx = x - horizontal.middle;
  const dy = y - vertical.middle;
  if (Math.hypot(dx / horizontal.half, dy / vertical.half) < CENTER_SHARE) return 'center';
  const eighths = Math.round(Math.atan2(dx, -dy) / (Math.PI / 4));
  return CLOCKWISE_FROM_NORTH[(eighths + 8) % 8]!;
}

export function compassDirectionOfTile(ownedParcels: readonly Coord[], tile: Coord): CompassDirection {
  const size = GAME_CONFIG.parcelSizeInTiles;
  return directionInParcels(ownedParcels, (tile.x + 0.5) / size, (tile.y + 0.5) / size);
}

export function compassDirectionOfParcel(ownedParcels: readonly Coord[], parcel: Coord): CompassDirection {
  return directionInParcels(ownedParcels, parcel.x + 0.5, parcel.y + 0.5);
}
