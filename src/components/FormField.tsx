import { createContext, useContext, useId, useState } from 'react';
import { formatCount } from '../lib/riskMath';
import { denominators, type EventDirection, type RiskContext, type RiskDenominator } from '../types/risk';

export const ShowValidation = createContext(false);

interface Props {
  label: string;
  error?: string;
  value: string;
  onChange: (value: string) => void;
  count?: boolean;
  placeholder?: string;
  required?: boolean;
}

export default function FormField({ label, value, error, onChange, count, required = true, placeholder }: Props) {
  const id = useId();
  const [visited, setVisited] = useState(false);
  const submitted = useContext(ShowValidation);
  const showError = !!error && (submitted || visited || value.length > 0);
  const props = {
    id, value, required, placeholder, autoComplete: 'off',
    'data-error': error, 'aria-invalid': showError,
    'aria-describedby': showError ? id + '-error' : undefined,
    onBlur: () => setVisited(true),
  };
  function edit(text: string) {
    setVisited(true);
    onChange(text);
  }
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {count
        ? <input {...props} type="text" className="count" inputMode="numeric" onChange={e => edit(e.target.value)} />
        : <textarea {...props} rows={2} spellCheck={false} onChange={e => edit(e.target.value)} />}
      {showError && <p className="error" id={id + '-error'}>{error}</p>}
    </div>
  );
}

export function GroupSize<T extends RiskContext>({ value, change, convert }: {
  value: T;
  change: (draft: T) => void;
  convert: (draft: T, size: RiskDenominator) => T | null;
}) {
  const [blocked, setBlocked] = useState<{ draft: T; size: RiskDenominator }>();
  function resize(size: RiskDenominator) {
    const next = convert(value, size);
    setBlocked(next || size === value.denominator ? undefined : { draft: value, size });
    if (next && size !== value.denominator) change(next);
  }
  return (
    <fieldset>
      <legend>Personen pro Gruppe</legend>
      <div className="segments">
        {denominators.map(size => (
          <button key={size} type="button" aria-pressed={size === value.denominator}
            onClick={() => resize(size)}>{formatCount(size)}</button>
        ))}
      </div>
      {blocked?.draft === value && <p role="alert" className="error">
        Die Angaben lassen sich nicht exakt auf {formatCount(blocked.size)} Personen umrechnen.
        Die Gruppe bleibt bei {formatCount(value.denominator)}. Für einen Neustart kannst du die Zahlenfelder leeren.
      </p>}
    </fieldset>
  );
}

export function DirectionField({ value, onChange, label = 'Art des Ereignisses' }: {
  value: EventDirection;
  label?: string;
  onChange: (value: EventDirection) => void;
}) {
  return (
    <label className="field">
      {label}
      <select value={value} onChange={e => onChange(e.target.value as EventDirection)}>
        <option value="unwanted">Unerwünscht</option>
        <option value="wanted">Erwünscht</option>
      </select>
    </label>
  );
}

export function ContextFields({ value, change, errors, demo }: {
  value: RiskContext;
  change: (changes: Partial<RiskContext>) => void;
  errors: Record<string, string>;
  demo: boolean;
}) {
  return (
    <>
      <FormField label="Zeitraum" value={value.timeframe} placeholder="z. B. 5 Jahre"
        error={errors.timeframe} onChange={timeframe => change({ timeframe })} />
      <FormField label="Personengruppe" value={value.targetGroup} placeholder="z. B. Erwachsene ab 60 Jahren"
        error={errors.targetGroup} onChange={targetGroup => change({ targetGroup })} />
      {!demo && (
        <>
          <FormField label="Quelle" value={value.source.title} placeholder="Studie, Link oder eigene Annahme"
            error={errors.source} onChange={title => change({ source: { ...value.source, title } })} />
          <FormField label="Unsicherheit oder Hinweis (optional)" required={false}
            value={value.source.note} placeholder="z. B. Spannweite aus der Studie"
            onChange={note => change({ source: { ...value.source, note } })} />
        </>
      )}
    </>
  );
}
