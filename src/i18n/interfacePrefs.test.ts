import { describe, expect, it } from 'vitest';
import { parsePrefs, savedPrefsOf } from './prefsStore';

describe('interface preferences', () => {
  it('keeps the existing legacy layout when the new preferences are missing or invalid', () => {
    expect(parsePrefs('{"layout":"B","interfaceMode":"other","interfaceTheme":123}'))
      .toMatchObject({ layout: 'B', interfaceMode: 'legacy', interfaceTheme: 'light' });
    expect(parsePrefs('{"layout":"A"}')).toMatchObject({ layout: 'A', interfaceMode: 'legacy' });
  });

  it('round-trips the two preferences independently without including them in city saves', () => {
    const prefs = parsePrefs('{"layout":"C","interfaceMode":"belvedere","interfaceTheme":"dark"}');
    expect(parsePrefs(JSON.stringify(prefs))).toEqual(prefs);
    expect(savedPrefsOf(prefs)).not.toHaveProperty('interfaceMode');
    expect(savedPrefsOf(prefs)).not.toHaveProperty('interfaceTheme');
  });
});
