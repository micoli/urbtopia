import { totalCitizens, type Building } from '../core';
import { CURRENT_VERSION, parseEnvelope, serializeEnvelope, type ParseOptions } from '../persistence/envelope';

export interface ShowcaseContent {
  envelope: string;
  formatVersion: number;
  citizens: number;
}

// Visitors are strangers: a name typed by the player stays in the city.
const withoutTypedNames = (buildings: readonly Building[]): Building[] => buildings.map(({ name: _typed, ...building }) => building);

export function showcaseContent(envelope: string, options?: ParseOptions): ShowcaseContent | null {
  const parsed = parseEnvelope(envelope, options);
  if (!parsed.ok) return null;
  // A City in Replan is half laid out: visitors keep the last complete one.
  if (parsed.state.replan) return null;
  return {
    envelope: serializeEnvelope({ ...parsed.state, buildings: withoutTypedNames(parsed.state.buildings), tradeLedger: [] }, parsed.savedAt),
    formatVersion: CURRENT_VERSION,
    citizens: totalCitizens(parsed.state),
  };
}
