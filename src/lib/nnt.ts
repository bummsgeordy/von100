import { clinicalText, formatCount } from './riskMath';
import type { RiskContext, RiskMetrics } from '../types/risk';
import type { Values } from '../types/study';

export const noComparison = 'Keine NNT berechenbar: Es fehlt eine vergleichbare Kontrollgruppe.';
export const riskNote = 'Bei anderem Ausgangsrisiko kann die NNT anders ausfallen.';

type Estimate = Pick<RiskMetrics, 'nntOrNnh' | 'effect'>;

// Use the original arm denominators. Never subtract rounded pictogram counts.
export function estimateNnt(values: Values, goal: boolean): Estimate {
  let delta: number;
  let denominator: number;
  if (values.type === 'counts') {
    const [a, n] = values.control;
    const [b, m] = values.treatment;
    delta = b * n - a * m;
    denominator = n * m;
  } else {
    // Scale published percentage points to integers before subtracting (e.g. 2.3 - 1.3).
    const places = (x: number) => String(x).split('.')[1]?.length ?? 0;
    const scale = 10 ** Math.max(places(values.control), places(values.treatment));
    delta = Math.round(values.treatment * scale) - Math.round(values.control * scale);
    denominator = 100 * scale;
  }
  return {
    nntOrNnh: delta === 0 ? null : Math.ceil(denominator / Math.abs(delta)),
    effect: delta === 0 ? 'equal' : (delta > 0) === goal ? 'benefit' : 'harm',
  };
}

export function nntNote(estimate: Estimate, population: string, period: string, control: string,
  treatment: string, baseline: string, caution = '') {
  const label = clinicalText(estimate);
  const meaning = estimate.effect === 'benefit' ? 'einen zusätzlichen Nutzen' : 'einen zusätzlichen Schaden';
  return {
    label: label ?? 'Keine endliche NNT',
    meaning: label ? 'Behandelte im Mittel für ' + meaning + ' bei einer Person.' : 'Die Häufigkeiten sind gleich.',
    comparison: treatment + ' gegenüber ' + control + ' · ' + period,
    population: 'Personengruppe: ' + population,
    baseline: 'Ausgangswert (' + control + '): ' + baseline + '. ' + riskNote,
    caution: label ? caution : '',
  };
}

export function inputNnt(context: RiskContext, m: RiskMetrics, treatment: string) {
  return nntNote(m, context.targetGroup, context.timeframe, context.baselineLabel, treatment,
    formatCount(m.baseline) + ' von ' + formatCount(m.denominator),
    'Rechenbeispiel. Die Deutung als Wirkung setzt einen ursächlichen Zusammenhang voraus.');
}

export function nntText(note: ReturnType<typeof nntNote>) {
  return [note.label + ' · ' + note.meaning, note.comparison, note.population, note.baseline, note.caution]
    .filter(Boolean).join('\n\n');
}
