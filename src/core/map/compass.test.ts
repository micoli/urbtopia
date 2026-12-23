import { describe, expect, it } from 'vitest';
import { compassDirectionOfParcel, compassDirectionOfTile } from './compass';

const block = (x0: number, y0: number, size: number) => Array.from({ length: size * size }, (_, index) => ({ x: x0 + (index % size), y: y0 + Math.floor(index / size) }));

describe('Compass direction', () => {
  it('names the nine Parcels of a square', () => {
    const owned = block(3, 3, 3);
    expect(owned.map((parcel) => compassDirectionOfParcel(owned, parcel))).toEqual(['NW', 'N', 'NE', 'W', 'center', 'E', 'SW', 'S', 'SE']);
  });

  it('measures from the owned land, not from the map', () => {
    expect(compassDirectionOfTile(block(0, 0, 1), { x: 15, y: 8 })).toBe('E');
    expect(compassDirectionOfTile(block(0, 0, 1), { x: 8, y: 0 })).toBe('N');
    expect(compassDirectionOfTile(block(0, 0, 1), { x: 8, y: 8 })).toBe('center');
  });

  it('can change when a Parcel is bought', () => {
    const tile = { x: 15, y: 8 };
    expect(compassDirectionOfTile([{ x: 0, y: 0 }, { x: 1, y: 0 }], tile)).toBe('center');
  });
});
