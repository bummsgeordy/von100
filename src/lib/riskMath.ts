import {
  denominators, outcomeKeys,
  type EventDirection, type RiskComparison, type RiskContext, type RiskDenominator,
  type RiskMetrics, type RiskScenario,
} from '../types/risk';

const integers = new Intl.NumberFormat('de-DE');
const ratios = new Intl.NumberFormat('de-DE', { maximumSignificantDigits: 5 });
const decimals = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 2 });
export const formatCount = (value: number) => integers.format(value);

export function formatNaturalFrequency(events: number, denominator: RiskDenominator) {
  return `${formatCount(events)} von ${formatCount(denominator)} Personen`;
}

export function parseCount(raw: string, denominator: RiskDenominator): number | null {
  if (!/^\d+$/.test(raw.trim())) return null;
  const n = Number(raw);
  return Number.isSafeInteger(n) && n <= denominator ? n : null;
}

// A smaller denominator is allowed only if no person would be rounded away.
export function normalizeEvents(raw: string, from: RiskDenominator, to: RiskDenominator) {
  if (!raw.trim()) return '';
  const count = parseCount(raw, from);
  if (count === null || (count * to) % from !== 0) return null;
  return String((count * to) / from);
}

export function calculateRiskMetrics(
  baseline: number, intervention: number, denominator: RiskDenominator, direction: EventDirection,
): RiskMetrics {
  if (!denominators.includes(denominator) ||
      ![baseline, intervention].every(n => Number.isInteger(n) && n >= 0 && n <= denominator)) {
    throw new RangeError('Ungültige absolute Häufigkeiten.');
  }
  const difference = intervention - baseline;
  const benefit = direction === 'wanted' ? difference > 0 : difference < 0;
  return {
    baseline, intervention, denominator,
    absoluteDifference: difference,
    relativeRisk: baseline === 0 ? null : intervention / baseline,
    effect: difference === 0 ? 'equal' : benefit ? 'benefit' : 'harm',
    nntOrNnh: difference === 0 ? null : Math.ceil(denominator / Math.abs(difference)),
  };
}

export function differenceText(delta: number) {
  if (!delta) return 'Gleich häufig';
  return `${formatCount(Math.abs(delta))} ${Math.abs(delta) === 1 ? 'Person' : 'Personen'} ${delta < 0 ? 'weniger' : 'mehr'}`;
}

export function percentagePoints({ absoluteDifference, denominator }: RiskMetrics) {
  const magnitude = Math.abs(absoluteDifference) * 100 / denominator;
  const sign = absoluteDifference < 0 ? '−' : absoluteDifference > 0 ? '+' : '';
  return `${sign}${decimals.format(magnitude)} ${magnitude === 1 ? 'Prozentpunkt' : 'Prozentpunkte'}`;
}

export function relativeText({ relativeRisk, absoluteDifference, baseline }: RiskMetrics) {
  if (relativeRisk === null) return 'Nicht berechenbar bei einem Ausgangsrisiko von 0.';
  if (!absoluteDifference) return '1 (unverändert)';
  const change = Math.abs(absoluteDifference) * 100 / baseline;
  return `${ratios.format(relativeRisk)} (${decimals.format(change)} % ${absoluteDifference < 0 ? 'niedriger' : 'höher'})`;
}

export function clinicalText(metrics: Pick<RiskMetrics, 'nntOrNnh' | 'effect'>) {
  if (metrics.nntOrNnh === null) return null;
  const label = metrics.effect === 'benefit' ? 'NNTB' : 'NNTH';
  return `${label} ≈ ${formatCount(metrics.nntOrNnh)}`;
}

export type FieldErrors = Record<string, string>;
function validateContext(context: RiskContext): FieldErrors {
  const errors: FieldErrors = {};
  if (!denominators.includes(context.denominator)) errors.denominator = 'Ungültige Gruppengröße.';
  if (!context.timeframe.trim()) errors.timeframe = 'Zeitraum angeben.';
  if (!context.targetGroup.trim()) errors.targetGroup = 'Personengruppe angeben.';
  if (!context.baselineLabel.trim()) errors.baselineLabel = 'Vergleichsgruppe benennen.';
  if (!context.source.title.trim()) errors.source = 'Quelle angeben.';
  return errors;
}

function readCount(raw: string, context: RiskContext, errors: FieldErrors, field: string) {
  const count = parseCount(raw, context.denominator);
  if (count === null) errors[field] = `Ganze Zahl von 0 bis ${formatCount(context.denominator)} eingeben, nur Ziffern.`;
  return count;
}

const keyOf = (name: string) => name.trim().replace(/\s+/g, ' ').toLocaleLowerCase('de-DE');

export function validateScenario(s: RiskScenario) {
  const errors = validateContext(s);
  if (!s.event.trim()) errors.event = 'Ereignis benennen.';
  if (!s.interventionLabel.trim()) errors.interventionLabel = 'Zweite Gruppe benennen.';
  else if (keyOf(s.interventionLabel) === keyOf(s.baselineLabel)) {
    errors.interventionLabel = 'Gruppen unterschiedlich benennen.';
  }
  const base = readCount(s.baselineEvents, s, errors, 'baselineEvents');
  const withTreatment = readCount(s.interventionEvents, s, errors, 'interventionEvents');
  const metrics = base !== null && withTreatment !== null && !Object.keys(errors).length
    ? calculateRiskMetrics(base, withTreatment, s.denominator, s.direction)
    : null;
  return { errors, metrics };
}

export function validateComparison(c: RiskComparison) {
  const errors = validateContext(c);
  const names = new Set([keyOf(c.baselineLabel)]);
  if (c.options.length < 2) errors.options = 'Mindestens zwei Optionen angeben.';
  for (const { id, name } of c.options) {
    if (!name.trim()) errors[`name-${id}`] = 'Option benennen.';
    else if (names.has(keyOf(name))) errors[`name-${id}`] = 'Gruppen unterschiedlich benennen.';
    names.add(keyOf(name));
  }
  if (keyOf(c.outcomes.primary.event) === keyOf(c.outcomes.secondary.event)) {
    errors.secondary = 'Zwei verschiedene Ereignisse angeben.';
  }
  const results = outcomeKeys.map(key => {
    const row = c.outcomes[key];
    if (!row.event.trim()) errors[key] = 'Ereignis benennen.';
    const base = readCount(row.baselineEvents, c, errors, `base-${key}`);
    const options = c.options.flatMap(option => {
      const current = readCount(option.events[key], c, errors, `${key}-${option.id}`);
      if (base === null || current === null || errors.denominator) return [];
      return [{ id: option.id, name: option.name, metrics: calculateRiskMetrics(base, current, c.denominator, row.direction) }];
    });
    return { key, event: row.event, direction: row.direction, options };
  });
  return { errors, results: Object.keys(errors).length ? null : results };
}
