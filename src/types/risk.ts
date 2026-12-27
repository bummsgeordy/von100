export const denominators = [100, 1000, 10000] as const;
export type RiskDenominator = (typeof denominators)[number];

export type RiskTone = 'neutral' | 'kurz' | 'gespraech';
export type EventDirection = 'unwanted' | 'wanted';

export interface RiskSource {
  example?: boolean;
  title: string;
  note: string;
}

export interface RiskContext {
  denominator: RiskDenominator;
  timeframe: string;
  targetGroup: string;
  baselineLabel: string;
  source: RiskSource;
}

export interface RiskOutcome {
  event: string;
  direction: EventDirection;
  baselineEvents: string;
}

export interface RiskScenario extends RiskContext, RiskOutcome {
  interventionLabel: string;
  interventionEvents: string;
  tone: RiskTone;
  showRelativeRisk: boolean;
}

export const outcomeKeys = ['primary', 'secondary'] as const;
export type OutcomeKey = (typeof outcomeKeys)[number];

export interface RiskComparisonOption {
  id: number;
  name: string;
  events: Record<OutcomeKey, string>;
}

export interface RiskComparison extends RiskContext {
  outcomes: Record<OutcomeKey, RiskOutcome>;
  options: RiskComparisonOption[];
  selectedId: number;
  showClinical: boolean;
}

export interface RiskMetrics {
  baseline: number;
  intervention: number;
  denominator: RiskDenominator;
  absoluteDifference: number;
  relativeRisk: number | null;
  effect: 'benefit' | 'harm' | 'equal';
  nntOrNnh: number | null;
}
