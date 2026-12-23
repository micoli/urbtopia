const STOP_TYPES: readonly string[] = ['busStop', 'brtStation', 'railStation', 'metroStation', 'transitHub'];

export function isTransitStopType(type: string): boolean {
  return STOP_TYPES.includes(type);
}
