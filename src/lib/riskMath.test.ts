import { describe, expect, it } from 'vitest';
import { comparisonExample, example } from '../data/demo';
import {
  calculateRiskMetrics, clinicalText, differenceText, formatNaturalFrequency, normalizeEvents,
  parseCount, percentagePoints, relativeText, validateComparison, validateScenario,
} from './riskMath';
import { convertComparison, convertScenario } from './rescale';
import { buildComparisonExport, buildMarkdownExport, buildPlainLanguageText, sourceURL } from './riskText';
import { denominators, type RiskDenominator } from '../types/risk';

describe('Absolute Häufigkeiten', () => {
  it.each(['', ' ', '-1', '+3', '2,5', '0.5', '1e2', 'NaN', 'Infinity', '101', '30 %'])(
    'unterbindet Ergebnis und Export für "%s"', raw => {
      const bad = { ...example(), baselineEvents: raw };
      expect(parseCount(raw, 100)).toBeNull();
      expect(validateScenario(bad).metrics).toBeNull();
      expect(buildPlainLanguageText(bad)).toBe('');
      expect(buildMarkdownExport(bad)).toBe('');
    },
  );

  it('akzeptiert explizite Grenzwerte und ganze Zahlen', () => {
    expect(parseCount('0', 100)).toBe(0);
    expect(parseCount('10000', 10000)).toBe(10000);
    expect(parseCount(' 07 ', 100)).toBe(7);
    expect(formatNaturalFrequency(1, 10000)).toBe('1 von 10.000 Personen');
  });

  it('blockiert unvollständige Angaben auch mit relativer Zahl', () => {
    const s = { ...example(), baselineEvents: '', interventionEvents: '', showRelativeRisk: true };
    expect(validateScenario(s).metrics).toBeNull();
    expect(buildMarkdownExport(s)).toBe('');
    expect(validateScenario({ ...example(), denominator: 0 as RiskDenominator }).metrics).toBeNull();
    expect(validateScenario({ ...example(), interventionLabel: ' ohne Behandlung ' }).metrics).toBeNull();
    expect(validateScenario({ ...example(), source: { title: ' ', note: '' } }).metrics).toBeNull();
  });

  it.each(['timeframe', 'targetGroup', 'event', 'baselineLabel', 'interventionLabel'] as const)(
    'blockiert fehlendes Feld %s', field => {
      expect(validateScenario({ ...example(), [field]: ' ' }).errors[field]).toBeTruthy();
    },
  );

  it('erzwingt gültige Zahlen auch direkt am Rechenkern', () => {
    for (const invalid of [-1, 101, NaN, Infinity, 4.5]) {
      expect(() => calculateRiskMetrics(0, invalid, 100, 'unwanted')).toThrow(RangeError);
    }
  });

  it('skaliert beide Gruppen exakt oder lehnt den Wechsel ab', () => {
    expect(convertScenario(example(), 1000)).toMatchObject({ baselineEvents: '100', interventionEvents: '70' });
    expect(normalizeEvents('1', 10000, 100)).toBeNull();
    expect(normalizeEvents('0', 10000, 100)).toBe('0');
    expect(normalizeEvents('', 10000, 100)).toBe('');
    expect(convertScenario({ ...example(), baselineEvents: '3', denominator: 1000 }, 100)).toBeNull();
    const large = convertComparison(comparisonExample, 10000)!;
    expect(large.options[1]?.events.secondary).toBe('300');
    expect(convertComparison(large, 100)).toStrictEqual(comparisonExample);
    large.options[1]!.events.secondary = '299';
    expect(convertComparison(large, 100)).toBeNull();
  });
});

describe('Richtung, Nullfälle und Rundung', () => {
  it.each(denominators)('prüft Differenzen und Kehrwerte für alle Abstände von 0 bis %s', d => {
    for (let i = 1; i <= d; i++) {
      const worse = calculateRiskMetrics(0, i, d, 'unwanted');
      const better = calculateRiskMetrics(i, 0, d, 'unwanted');
      if (worse.effect !== 'harm' || better.effect !== 'benefit' ||
          worse.absoluteDifference !== i || better.absoluteDifference !== -i ||
          worse.nntOrNnh !== Math.ceil(d / i) || better.nntOrNnh !== worse.nntOrNnh ||
          worse.relativeRisk !== null || better.relativeRisk !== 0) throw new Error(`Fehler bei ${i}/${d}`);
    }
  });
  it('beachtet erwünschte Ereignisse auch bei NNTB und NNTH', () => {
    expect(clinicalText(calculateRiskMetrics(10, 7, 100, 'unwanted'))).toBe('NNTB ≈ 34');
    expect(clinicalText(calculateRiskMetrics(10, 7, 100, 'wanted'))).toBe('NNTH ≈ 34');
    expect(clinicalText(calculateRiskMetrics(2, 5, 100, 'wanted'))).toBe('NNTB ≈ 34');
    expect(clinicalText(calculateRiskMetrics(2, 5, 100, 'unwanted'))).toBe('NNTH ≈ 34');
    expect(differenceText(-1)).toBe('1 Person weniger');
    expect(differenceText(3)).toBe('3 Personen mehr');
  });
  it('zeigt bei gleichen Gruppen keine Behandlungskennzahl', () => {
    const same = calculateRiskMetrics(0, 0, 100, 'unwanted');
    expect(same.nntOrNnh).toBeNull();
    expect(clinicalText(same)).toBeNull();
    expect(relativeText(same)).toContain('Nicht berechenbar');
    expect(relativeText(calculateRiskMetrics(1, 1, 100, 'wanted'))).toBe('1 (unverändert)');
  });
  it('unterscheidet Prozentpunkte und relative Änderung', () => {
    const m = calculateRiskMetrics(10, 7, 100, 'unwanted');
    expect(percentagePoints(m)).toBe('−3 Prozentpunkte');
    expect(relativeText(m)).toBe('0,7 (30 % niedriger)');
    expect(percentagePoints(calculateRiskMetrics(0, 1, 10000, 'unwanted'))).toBe('+0,01 Prozentpunkte');
    expect(relativeText(calculateRiskMetrics(10000, 9999, 10000, 'wanted'))).toContain('0,9999');
  });
});

describe('Vergleich und Export', () => {
  it('erhält vollständige HTTPS-Quellen mit Fragment und lässt andere Eingaben als Text stehen', () => {
    const link = 'https://example.org/studie_a#ergebnisse';
    const scenario = { ...example(), source: { title: link, note: '' } };
    expect(buildMarkdownExport(scenario)).toContain('<' + link + '>');
    for (const invalid of ['Studie A', 'https://', 'https://test@beispiel.de', 'javascript:void(0)', 'https://test.de/>x']) {
      expect(sourceURL(invalid)).toBeNull();
    }
  });
  it('gibt nur gültige, unterschiedlich benannte Optionen und Ereignisse aus', () => {
    const draft = structuredClone(comparisonExample);
    expect(validateComparison(draft).results?.[0]?.options[1]?.metrics.absoluteDifference).toBe(-2);
    draft.options[1]!.name = ' BEHANDLUNG a ';
    expect(validateComparison(draft).results).toBeNull();
    draft.options[1]!.name = 'C';
    draft.outcomes.secondary.event = draft.outcomes.primary.event;
    expect(validateComparison(draft).results).toBeNull();
    draft.outcomes.secondary.event = 'Übelkeit';
    draft.options[0]!.events.primary = '102';
    expect(buildComparisonExport(draft)).toBe('');
  });
  it('hält die Herkunft und den absoluten Kontext im Text fest', () => {
    const s = example();
    const markdown = buildMarkdownExport(s);
    for (const value of [s.event, '10 von 100 Personen', '93 ohne', s.targetGroup, s.timeframe,
      s.source.title, 'Keine ärztliche Beratung', 'eigenen Worten']) expect(markdown).toContain(value);
    expect(markdown).not.toContain('Relatives Risiko');
    expect(buildMarkdownExport({ ...s, showRelativeRisk: true })).toContain('30 % niedriger');
    expect(buildMarkdownExport({ ...s, event: '![link](url)<img>' })).not.toMatch(/!\[|<img>/);
  });
  it('macht fehlende Unsicherheit kenntlich, ohne sie aus einem Bezugsnenner zu schätzen', () => {
    const scenario = { ...example(), source: { title: 'Schätzung', note: '' } };
    expect(buildMarkdownExport(scenario)).toContain('Zur Unsicherheit wurde nichts angegeben.');
    scenario.source.note = 'Bereich 2 bis 8 von 100';
    expect(buildMarkdownExport(scenario)).toContain('Bereich 2 bis 8 von 100');
    expect(buildMarkdownExport(scenario)).not.toContain('Zur Unsicherheit wurde nichts angegeben.');
    expect(buildMarkdownExport(example())).not.toContain('Zur Unsicherheit wurde nichts angegeben.');
  });
  it('formuliert auch Einzelpersonen und frei gewählte Gruppennamen verständlich', () => {
    const one = { ...example(), baselineEvents: '1', interventionEvents: '1', baselineLabel: 'A', interventionLabel: 'B' };
    expect(buildPlainLanguageText(one)).toContain('In der Gruppe „B“ ist es 1 von 100.');
    expect(buildPlainLanguageText({ ...one, tone: 'kurz' })).toBe('A: 1 von 100. B: 1 von 100.');
    expect(buildPlainLanguageText({ ...one, tone: 'gespraech' })).toContain('bei einer Person');
    expect(differenceText(0)).toBe('Gleich häufig');
  });
  it('enthält im Vergleich alle Optionen und standardmäßig NNTB/NNTH', () => {
    const text = buildComparisonExport({ ...comparisonExample, showClinical: false });
    expect(text).toContain('Behandlung B');
    expect(text).not.toContain('NNT');
    const clinical = buildComparisonExport(comparisonExample);
    expect(clinical).toContain('NNTB ≈ 34');
    expect(clinical).toContain('NNTH ≈ 34');
  });
});
