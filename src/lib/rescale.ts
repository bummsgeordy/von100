import { normalizeEvents } from './riskMath';
import type { RiskComparison, RiskDenominator, RiskScenario } from '../types/risk';

export function convertScenario(s: RiskScenario, to: RiskDenominator): RiskScenario | null {
  const baselineEvents = normalizeEvents(s.baselineEvents, s.denominator, to);
  const interventionEvents = normalizeEvents(s.interventionEvents, s.denominator, to);
  if (baselineEvents === null || interventionEvents === null) return null;
  return { ...s, denominator: to, baselineEvents, interventionEvents };
}

export function convertComparison(c: RiskComparison, to: RiskDenominator): RiskComparison | null {
  const scale = (value: string) => normalizeEvents(value, c.denominator, to);
  const first = scale(c.outcomes.primary.baselineEvents);
  const second = scale(c.outcomes.secondary.baselineEvents);
  if (first === null || second === null) return null;
  const options = [];
  for (const option of c.options) {
    const primary = scale(option.events.primary);
    const secondary = scale(option.events.secondary);
    if (primary === null || secondary === null) return null;
    options.push({ ...option, events: { primary, secondary } });
  }
  return {
    ...c, denominator: to, options,
    outcomes: {
      primary: { ...c.outcomes.primary, baselineEvents: first },
      secondary: { ...c.outcomes.secondary, baselineEvents: second },
    },
  };
}
