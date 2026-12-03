// The value a stepper can apply while the player is still typing, or null when the text is not usable yet.
export function typedStepperValue(text: string, min: number, max: number): number | null {
  const typed = Number(text);
  if (text === '' || !Number.isInteger(typed) || typed < min) return null;
  return Math.min(typed, max);
}
