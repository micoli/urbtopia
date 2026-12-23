import { afterEach, describe, expect, it } from 'vitest';
import { BUILDING_NAME_MAX_LENGTH, createBuilding, generatedNameSection } from '../core';
import { BUILDING_ENTRIES } from '../core/buildings/buildingDefinitions';
import { buildingName, buildingNameWithType } from './buildingName';
import { NAME_COMPLEMENTS, NAME_PATTERNS } from './buildingNameWords';
import { buildingLabel } from './placeLabel';
import { prefsStore } from './prefsStore';

const home = createBuilding(1, 'home', 8, 0, 0);

afterEach(() => prefsStore.getState().setLanguage('en'));

describe('building name', () => {
  it('is generated in the language of the player, and stays the same', () => {
    const movedAndUpgraded = { ...home, tier: 5, x: 40 };
    expect(buildingName('city', home)).toMatch(/ Residence$/);
    expect(buildingName('city', home)).toBe(buildingName('city', movedAndUpgraded));
    prefsStore.getState().setLanguage('fr');
    expect(buildingName('city', home)).toMatch(/^Résidence (des|du|de l'|de la) ?/);
  });

  it('is the typed one when there is one', () => {
    expect(buildingName('city', { ...home, name: 'Chez moi' })).toBe('Chez moi');
  });

  it('is the type and number of a stop, and the type of a decoration', () => {
    expect(buildingName('city', createBuilding(12, 'busStop', 0, 0, 0))).toBe('Bus stop #12');
    expect(buildingNameWithType('city', createBuilding(12, 'busStop', 0, 0, 0))).toBe('Bus stop #12');
    expect(buildingName('city', createBuilding(3, 'tree', 0, 0, 0))).not.toContain('{');
  });

  it('keeps the type of a Workshop, whose generated name looks like it in French', () => {
    prefsStore.getState().setLanguage('fr');
    expect(buildingNameWithType('city', createBuilding(4, 'workshop', 0, 0, 0))).toMatch(/^Ateliers .* \(Atelier\)$/);
  });

  it('is followed by the type, the direction and the coordinates in a label', () => {
    const label = buildingLabel({ seed: 'city', ownedParcels: [{ x: 0, y: 0 }] }, { ...home, name: 'Chez moi' });
    expect(label).toBe('Chez moi (Home) · north (8, 0)');
  });
});

describe('the words of the generated names', () => {
  it('holds no duplicate', () => {
    for (const language of [0, 1] as const) expect(new Set(NAME_COMPLEMENTS.map((complement) => complement[language])).size).toBe(NAME_COMPLEMENTS.length);
  });

  it('has a pattern for the section of every building with a generated name', () => {
    const sections = new Set(BUILDING_ENTRIES.map(({ id }) => generatedNameSection(id)).filter((section) => section !== null));
    for (const section of sections) expect(NAME_PATTERNS[section], section).toBeDefined();
  });

  it('never exceeds the length of a typed name', () => {
    for (const language of [0, 1] as const) {
      const longest = Math.max(...NAME_COMPLEMENTS.map((complement) => complement[language].length));
      for (const pattern of Object.values(NAME_PATTERNS)) expect(pattern[language].length - '{name}'.length + longest).toBeLessThanOrEqual(BUILDING_NAME_MAX_LENGTH);
    }
  });
});
