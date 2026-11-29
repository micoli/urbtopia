import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createBuilding, newGame, type GameState } from '../../core';
import { prefsStore } from '../../i18n/prefsStore';
import { NextCollection } from './NextCollection';

const context = vi.hoisted(() => ({ state: null as GameState | null }));

vi.mock('../common/hooks', () => ({
  useGame: (selector: (store: { state: GameState }) => unknown) => selector({ state: context.state! }),
}));

const HOUR = 3_600_000;

function cityAt(minutes: number, options: { powered: boolean; lastPass?: { at: number; amount: number } }): { state: GameState; office: ReturnType<typeof createBuilding> } {
  const office = { ...createBuilding(1, 'taxOffice', 55, 57, 0), ...(options.lastPass ? { taxPass: options.lastPass } : {}) };
  const state = { ...newGame({ seed: 'next-collection', now: 0 }), buildings: [office], lastSeen: minutes * 60_000, adaptationUntil: options.powered ? 100 * HOUR : 0 };
  return { state, office };
}

beforeEach(() => prefsStore.getState().setLanguage('en'));

describe('NextCollection', () => {
  it('shows the time before the next hour and the Urbs of the last pass', () => {
    const { state, office } = cityAt(80, { powered: true, lastPass: { at: HOUR, amount: 1234 } });
    context.state = state;
    const html = renderToStaticMarkup(<NextCollection building={office} />);
    expect(html).toContain('Next collection');
    expect(html).toContain('40:00');
    expect(html).toContain('Last collection');
    expect(html).toContain('1234');
    expect(html).toContain('Share collected');
    expect(html).toContain('20 %');
  });

  it('shows no last pass before the first one', () => {
    const { state, office } = cityAt(10, { powered: true });
    context.state = state;
    expect(renderToStaticMarkup(<NextCollection building={office} />)).not.toContain('Last collection');
  });

  it('reads stopped when the Tax office has no power', () => {
    const { state, office } = cityAt(10, { powered: false });
    context.state = state;
    const html = renderToStaticMarkup(<NextCollection building={office} />);
    expect(html).toContain('Stopped, no power');
    expect(html).not.toContain('50:00');
  });
});
