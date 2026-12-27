import type { RiskComparison, RiskContext, RiskScenario } from '../types/risk';

export const demoSource = 'Fiktives Rechenbeispiel';

const common: RiskContext = {
  denominator: 100,
  timeframe: '5 Jahre',
  targetGroup: 'Erwachsene mit vergleichbarem Ausgangsrisiko',
  baselineLabel: 'Ohne Behandlung',
  source: { title: demoSource, example: true, note: '' },
};

export function example(base = 10): RiskScenario {
  return {
    ...common,
    event: 'Krankenhausaufnahme',
    direction: 'unwanted',
    baselineEvents: String(base),
    interventionEvents: String(base * 7 / 10),
    interventionLabel: 'Mit Behandlung',
    tone: 'neutral',
    showRelativeRisk: false,
  };
}

export const comparisonExample: RiskComparison = {
  ...common,
  outcomes: {
    primary: { event: 'Krankenhausaufnahme', direction: 'unwanted', baselineEvents: '10' },
    secondary: { event: 'Übelkeit', direction: 'unwanted', baselineEvents: '2' },
  },
  options: [
    { id: 1, name: 'Behandlung A', events: { primary: '7', secondary: '5' } },
    { id: 2, name: 'Behandlung B', events: { primary: '8', secondary: '3' } },
  ],
  selectedId: 1, showClinical: false,
};

const blankContext = {
  timeframe: '',
  targetGroup: '',
  source: { title: '', note: '' },
};

export const emptyScenario: RiskScenario = {
  ...example(), ...blankContext, event: '', baselineEvents: '', interventionEvents: '',
};

export const emptyComparison: RiskComparison = {
  ...comparisonExample, ...blankContext,
  outcomes: {
    primary: { event: '', direction: 'unwanted', baselineEvents: '' },
    secondary: { event: '', direction: 'unwanted', baselineEvents: '' },
  },
  options: comparisonExample.options.map(({ id, name }) => ({
    id, name, events: { primary: '', secondary: '' },
  })),
};
