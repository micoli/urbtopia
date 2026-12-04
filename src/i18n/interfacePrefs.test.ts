import { describe, expect, it } from 'vitest';
import { interfacePinsOf } from './interfacePins';
import { parsePrefs, savedPrefsOf } from './prefsStore';

describe('interface preferences', () => {
  it('keeps the existing legacy layout when the new preferences are missing or invalid', () => {
    expect(parsePrefs('{"layout":"B","interfaceMode":"other","interfaceTheme":123}'))
      .toMatchObject({ layout: 'B', interfaceMode: 'legacy', interfaceTheme: 'dark' });
    expect(parsePrefs('{"layout":"A"}')).toMatchObject({ layout: 'A', interfaceMode: 'legacy' });
  });

  it('keeps at most four distinct destinations and preserves an intentionally empty rail', () => {
    expect(parsePrefs('{"interfacePins":[]}').interfacePins).toEqual([]);
    const prefs = parsePrefs('{"interfacePins":["codex","unknown","codex","events","market","build","social"]}');
    expect(prefs.interfacePins).toEqual(['codex', 'events', 'market', 'build']);
    expect(savedPrefsOf(prefs)).not.toHaveProperty('interfacePins');
  });

  it('round-trips the two preferences independently without including them in city saves', () => {
    const prefs = parsePrefs('{"layout":"C","interfaceMode":"belvedere","interfaceTheme":"dark"}');
    expect(parsePrefs(JSON.stringify(prefs))).toEqual(prefs);
    expect(savedPrefsOf(prefs)).not.toHaveProperty('interfaceMode');
    expect(savedPrefsOf(prefs)).not.toHaveProperty('interfaceTheme');
  });
});

describe('interface handedness', () => {
  it('defaults to right-handed and stays on the device', () => {
    expect(parsePrefs('{"interfaceHand":"both"}').interfaceHand).toBe('right');
    const prefs = parsePrefs('{"interfaceHand":"left"}');
    expect(parsePrefs(JSON.stringify(prefs)).interfaceHand).toBe('left');
    expect(savedPrefsOf(prefs)).not.toHaveProperty('interfaceHand');
  });
});

describe('interface pins', () => {
  it('falls back to the defaults when no stored pin is known', () => {
    expect(interfacePinsOf(['unknown'])).toEqual(interfacePinsOf(undefined));
  });

  it('keeps an empty list the player chose', () => {
    expect(interfacePinsOf([])).toEqual([]);
  });
});
