export const INTERFACE_DESTINATIONS = ['build', 'roads', 'parcels', 'market', 'events', 'stats', 'social', 'codex'] as const;
export type InterfaceDestination = (typeof INTERFACE_DESTINATIONS)[number];
export const MAX_INTERFACE_PINS = 4;
const DEFAULT_PINS: readonly InterfaceDestination[] = ['build', 'roads', 'market', 'events'];

export function interfacePinsOf(value: unknown): InterfaceDestination[] {
  if (!Array.isArray(value)) return [...DEFAULT_PINS];
  const known = value.filter((id): id is InterfaceDestination => INTERFACE_DESTINATIONS.some(destination => destination === id));
  if (known.length === 0 && value.length > 0) return [...DEFAULT_PINS];
  return [...new Set(known)].slice(0, MAX_INTERFACE_PINS);
}
