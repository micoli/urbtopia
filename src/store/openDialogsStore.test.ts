import { beforeEach, describe, expect, it } from 'vitest';
import { isAmbientBlocked, openDialogsStore } from './openDialogsStore';

const blocked = () => isAmbientBlocked(openDialogsStore.getState());

describe('openDialogsStore', () => {
  beforeEach(() => openDialogsStore.setState({ open: [] }));

  it('blocks nothing when no dialog is open', () => {
    expect(blocked()).toBe(false);
  });

  it('is blocked by a dialog that does not yield', () => {
    openDialogsStore.getState().register('settings', false);
    expect(blocked()).toBe(true);
  });

  it('is not blocked by dialogs that yield, such as itself', () => {
    openDialogsStore.getState().register('return-summary', true);
    openDialogsStore.getState().register('release-notes', true);
    expect(blocked()).toBe(false);
  });

  it('is free again once the blocking dialog closes', () => {
    openDialogsStore.getState().register('settings', false);
    openDialogsStore.getState().unregister('settings');
    expect(blocked()).toBe(false);
  });
});
