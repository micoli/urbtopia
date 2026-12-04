import { describe, expect, it } from 'vitest';
import { typedStepperValue } from './typedStepperValue';

describe('typedStepperValue', () => {
  it('applies a whole number within the bounds', () => {
    expect(typedStepperValue('12', 1, 20)).toBe(12);
  });

  it('caps a number above the maximum', () => {
    expect(typedStepperValue('50', 1, 20)).toBe(20);
  });

  it('waits while the text is empty, fractional or below the minimum', () => {
    expect(['', '1.5', '0', '-'].map((text) => typedStepperValue(text, 1, 20))).toEqual([null, null, null, null]);
  });
});
