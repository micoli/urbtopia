import { useState } from 'react';
import { ActionButton } from './ActionButton';
import { IconButton } from './IconButton';
import { typedStepperValue } from './typedStepperValue';

interface NumberStepperProps {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
  maxLabel?: string;
  hideLabel?: boolean;
  // For a change too costly to apply on each keystroke: the typed value waits for Enter or blur.
  deferred?: boolean;
}

export function NumberStepper({ label, value, min, max, onChange, maxLabel, hideLabel, deferred }: NumberStepperProps) {
  const [draft, setDraft] = useState<string | null>(null);
  const update = (next: number) => {
    setDraft(null);
    onChange(Math.min(max, Math.max(min, Math.round(next))));
  };
  const type = (text: string) => {
    setDraft(text);
    if (deferred) return;
    const typed = typedStepperValue(text, min, max);
    if (typed === null) return;
    if (Number(text) > max) setDraft(String(typed));
    onChange(typed);
  };
  const commit = () => {
    if (draft === null) return;
    if (draft === '' || !Number.isFinite(Number(draft))) return setDraft(null);
    update(Number(draft));
  };
  return <div className="eco-number-field" role="group" aria-label={label}>
    {!hideLabel && <span>{label}</span>}
    <div className="eco-number-control">
      <IconButton label={`${label} −`} disabled={value <= min} onClick={() => update(value - 1)}>−</IconButton>
      <input className="eco-number-value" type="number" inputMode="numeric" aria-label={label} min={min} max={max} step={1}
        value={draft ?? String(value)} onFocus={event => event.currentTarget.select()} onChange={event => type(event.currentTarget.value)} onBlur={commit}
        onKeyDown={event => {
          if (event.key !== 'Enter') return;
          event.preventDefault();
          commit();
        }} />
      <IconButton label={`${label} +`} disabled={value >= max} onClick={() => update(value + 1)}>+</IconButton>
      {maxLabel ? <ActionButton disabled={value >= max} onClick={() => update(max)}>{maxLabel}</ActionButton> : null}
    </div>
  </div>;
}
