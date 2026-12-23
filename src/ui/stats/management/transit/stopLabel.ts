import type { Building } from '../../../../core';
import { stopName } from '../../../../i18n/buildingName.ts';

export function stopTitle(stop: Building | undefined, id: number): string {
  if (!stop) return `#${id}`;
  return stopName(stop);
}

// A plain string, for the places that cannot hold a link, such as the options of a list.
export function stopLabel(stop: Building | undefined, id: number): string {
  if (!stop || stop.name) return stopTitle(stop, id);
  return `${stopTitle(stop, id)} (${stop.x}, ${stop.y})`;
}
