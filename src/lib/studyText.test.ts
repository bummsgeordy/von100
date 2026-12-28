import { describe, expect, it } from 'vitest';
import { reviewed, resolveStudy, studyParams, topics } from '../data/studies';
import { disclaimer } from './riskText';
import { estimateNnt, noComparison } from './nnt';
import { noCases, roundedMatch, sourcesFor, studyFigures, studyMarkdown } from './studyText';

const all = topics.flatMap(topic => topic.examples);
const trials = all.filter(t => t.design !== 'observation');

function result(id: string, outcome: string) {
  const trial = trials.find(example => example.id === id)!;
  return studyFigures(trial, trial.endpoints.find(endpoint => endpoint.id === outcome)!);
}

describe('Quellen und Datengrenzen', () => {
  it('trennt feste Beispiele, eindeutige Links und validierte Rohdaten', () => {
    expect(new Set(all.map(e => e.id)).size).toBe(all.length);
    for (const topic of topics) {
      for (const example of topic.examples) {
        const sources = sourcesFor(topic, example);
        expect(new Set(sources.map(s => s.url)).size).toBe(sources.length);
        for (const citation of sources) expect(new URL(citation.url).protocol).toBe('https:');
        if (example.design === 'observation') {
          const note = studyMarkdown(topic, example);
          expect(note).toContain(example.result);
          for (const citation of sources) expect(note).toContain(citation.url);
          expect(note).toContain(disclaimer);
          expect(note).not.toContain('Prozentpunkte');
          expect(note).toContain(noComparison);
          expect(note).not.toMatch(/NNT[BH] ≈/);
          continue;
        }
        expect(new Set(example.endpoints.map(e => e.id)).size).toBe(example.endpoints.length);
        for (const endpoint of example.endpoints) {
          if (endpoint.source) expect(sources).toContainEqual(endpoint.source);
          const link = studyParams(topic, example, endpoint.id);
          const resolved = resolveStudy(link);
          expect(resolved.invalid).toBe(false);
          expect(resolved.example).toBe(example);
          expect(resolved.endpoint).toBe(endpoint);
          const figures = studyFigures(example, endpoint);
          for (const input of [endpoint.values.control, endpoint.values.treatment]) {
            if (typeof input === 'number') {
              expect(input).toBeGreaterThanOrEqual(0);
              expect(input).toBeLessThanOrEqual(100);
            } else {
              expect(input.every(Number.isInteger)).toBe(true);
              expect(input[0]).toBeGreaterThanOrEqual(0);
              expect(input[1]).toBeGreaterThan(0);
              expect(input[0]).toBeLessThanOrEqual(input[1]);
            }
          }
          for (const value of [figures.a, figures.b]) {
            expect(value).toBeGreaterThanOrEqual(0);
            expect(value).toBeLessThanOrEqual(example.per);
            expect(Number.isInteger(value)).toBe(true);
          }
          const note = studyMarkdown(topic, example, endpoint);
          for (const citation of sources) expect(note).toContain(citation.url);
          for (const other of example.endpoints) {
            expect(note).toContain(other.label);
            expect(note).toContain(studyFigures(example, other).original);
            if (other.subgroup) expect(note).toContain(other.subgroup);
          }
          if (figures.warning) expect(note).toContain(figures.warning);
          for (const part of [example.population, endpoint.label, figures.period, figures.original, endpoint.method,
            endpoint.uncertainty, example.caution, (endpoint.source ?? example.source).url, disclaimer, topic.reviewed ?? reviewed]) {
            expect(note).toContain(part);
          }
          expect(note).not.toMatch(/NaN|undefined|Infinity/);
          expect(note).toContain(figures.nnt.label);
          if (example.design === 'cohort') {
            expect(note).toContain(example.noNntReason);
            expect(figures.effect).toBe('equal');
            expect(note).not.toMatch(/NNT[BH] ≈/);
          }
          if (endpoint.interpretation) expect(note).toContain(endpoint.interpretation);
          expect(figures.nnt.population).toContain(example.population);
          if (endpoint.subgroup) expect(figures.nnt.population).toContain(endpoint.subgroup);
          expect(figures.nnt.comparison).toContain(figures.period);
        }
      }
    }
  });

  it('weist unbekannte Links und nicht passende Erkrankungen zurück', () => {
    for (const params of ['thema=falsch', 'beispiel=arch', 'thema=basedow&ziel=stadium-3',
      'thema=knochen&beispiel=fit-ohne&ziel=herz', 'thema=knochen&beispiel=fit-ohne&beispiel=vero']) {
      expect(resolveStudy(new URLSearchParams(params)).invalid).toBe(true);
    }
  });
});

describe('Häufigkeiten aus den Publikationen', () => {
  it.each([
    ['step-4', 'zunahme', 82, 15, 'NNTB ≈ 2'],
    ['step-4', 'magen-darm', 26, 42, 'NNTH ≈ 7'],
    ['step-4', 'uebelkeit', 5, 14, 'NNTH ≈ 11'],
    ['step-4', 'abbruch', 2, 2, 'NNTH ≈ 524'],
    ['surmount-4', 'halten', 17, 90, 'NNTB ≈ 2'],
    ['surmount-4', 'durchfall', 5, 11, 'NNTH ≈ 17'],
    ['surmount-4', 'uebelkeit', 3, 8, 'NNTH ≈ 19'],
    ['surmount-4', 'abbruch', 1, 2, 'NNTH ≈ 112'],
    ['surmount-4', 'schwer', 3, 3, 'Keine endliche NNT'],
    ['maintain-5', 'halten', 10, 42, 'NNTB ≈ 4'],
    ['maintain-mtd', 'halten', 10, 78, 'NNTB ≈ 2'],
    ['maintain-5', 'uebelkeit', 2, 4, 'NNTH ≈ 50'],
    ['maintain-mtd', 'uebelkeit', 2, 6, 'NNTH ≈ 29'],
    ['maintain-5', 'durchfall', 1, 5, 'NNTH ≈ 27'],
    ['maintain-mtd', 'durchfall', 1, 7, 'NNTH ≈ 17'],
    ['maintain-5', 'erbrechen', 0, 1, 'NNTH ≈ 142'],
    ['maintain-mtd', 'erbrechen', 0, 6, 'NNTH ≈ 16'],
    ['dst', 'wirbel', 0, 4, 'NNTH ≈ 26'],
    ['trust', 'koerperlich', 37, 44, 'NNTH ≈ 15'],
    ['trust', 'geistig', 18, 16, 'NNTB ≈ 49'],
    ['siph', 'bruch', 33, 28, 'NNTB ≈ 22'],
    ['siph', 'sterblichkeit', 7, 8, 'NNTH ≈ 89'],
    ['steine', 'alle', 41, 54, 'Keine belastbare NNT'],
    ['steine', 'vorsteine', 164, 179, 'Keine belastbare NNT'],
    ['kuma', 'knoten-10', 11, 4, 'Keine belastbare NNT'],
    ['kuma', 'knoten-20', 17, 7, 'Keine belastbare NNT'],
    ['kim', 'rueckfall', 12, 37, 'NNTH ≈ 41'],
  ] as const)('prüft Häufigkeiten und NNT für %s, %s', (example, id, a, b, label) => {
    expect(result(example, id)).toMatchObject({ a, b, nnt: { label } });
  });

  it('berechnet mit ursprünglichen Nennern, auch bei gleicher gerundeter Grafik', () => {
    expect(result('surmount-5', 'ziel-15').nnt.label).toBe('NNTB ≈ 5');
    expect(result('surmount-5', 'uebelkeit').nnt.label).toBe('NNTB ≈ 121');
    expect(result('surmount-5', 'uebelkeit').nnt.caution).toContain('Nur rechnerisch');
    expect(result('tn10', 'stadium-3').nnt.label).toBe('NNTB ≈ 3');
    expect(result('tn10', 'ausschlag').nnt.label).toBe('NNTH ≈ 3');
    expect(result('active', 'andere').nnt.caution).toContain('Unsicherer Rechenwert');
  });
  it('rundet exakte Kehrwerte nicht wegen Gleitkommafehlern weiter auf', () => {
    expect(estimateNnt({ type: 'rates', control: 2.3, treatment: 1.3 }, false).nntOrNnh).toBe(100);
    expect(estimateNnt({ type: 'counts', control: [1, 3], treatment: [3, 9] }, true).nntOrNnh).toBeNull();
  });
  it('verwendet TN-10 nach einem Jahr und getrennte Sicherheitsfenster', () => {
    expect(result('tn10', 'stadium-3')).toMatchObject({
      a: 44, b: 7, change: 'Rund 37 Personen weniger', period: 'Im ersten Jahr',
      original: 'Gezählte Personen: Placebo 14 von 32 (43,75 %); Teplizumab 3 von 44 (6,82 %).',
    });
    expect(result('tn10', 'ausschlag')).toMatchObject({ a: 0, b: 36, period: expect.stringContaining('28 Tage'), warning: noCases });
    expect(result('tn10', 'lymphopenie')).toMatchObject({ a: 6, b: 73 });
  });

  it.each([
    ['fit-mit', 'klinisch', 182, 136], ['fit-mit', 'wirbel', 150, 80], ['fit-ohne', 'niedrig', 196, 131],
    ['fit-ohne', 'hoeher', 95, 109], ['fit-ohne', 'wirbel', 38, 21],
    ['horizon', 'huefte', 25, 14], ['horizon', 'wirbel', 109, 33], ['freedom', 'wirbel', 72, 23],
    ['osteopenie', 'fragilitaet', 190, 122], ['osteopenie', 'klinisch', 214, 163],
    ['zoledronat-maenner', 'wirbel', 49, 16], ['zoledronat-maenner', 'klinisch', 18, 10],
    ['zoledronat-maenner', 'fieber', 38, 243], ['fpt', 'wirbel', 143, 50], ['fpt', 'andere', 55, 26],
    ['frame', 'wirbel', 18, 5], ['frame', 'klinisch', 25, 16], ['frame', 'andere', 21, 16],
    ['freedom', 'ab-75', 23, 9], ['freedom', 'vorbrueche', 166, 75], ['freedom', 'huefte-t-wert', 28, 14],
    ['active', 'wirbel', 42, 5], ['active', 'andere', 36, 27], ['active', 'tachykardie', 4, 16],
    ['vero', 'wirbel', 120, 54], ['arch', 'wirbel', 119, 62], ['arch', 'herz', 19, 25],
    ['arch', 'klinisch', 130, 97], ['arch', 'huefte', 32, 20],
    ['thiamazol-beginn', 'ft4', 86, 96], ['thiamazol-beginn', 'nebenwirkungen', 14, 30],
    ['thiamazol-fortsetzen', 'rueckfall-36', 41, 11],
    ['carbimazol', 'rueckfall', 36, 29],
  ] as const)('prüft Vergleichsrichtung und Rundung für %s, %s', (example, id, a, b) => {
    expect(result(example, id)).toMatchObject({ a, b });
  });

  it('wertet unsichere Ergebnisse nicht als Vor- oder Nachteil', () => {
    expect(result('fit-ohne', 'klinisch').effect).toBe('equal');
    expect(result('carbimazol', 'rueckfall').effect).toBe('equal');
    expect(result('arch', 'herz').period).toBe('Im ersten Jahr');
    expect(result('active', 'andere')).toMatchObject({ period: 'In 19 Monaten', effect: 'equal' });
    expect(result('active', 'wirbel').original).toContain('25 von 600');
    expect(result('arch', 'wirbel').period).toContain('2 Jahren');
    expect(result('arch', 'huefte').period).toContain('33 Monaten');
  });

  it('beachtet unterschiedliche Bezugsgruppen in STEP 1 und STEP UP', () => {
    expect(result('step-1', 'ziel-15').original).toContain('612 von 1.212');
    expect(result('step-1', 'uebelkeit').original).toContain('577 von 1.306');
    expect(result('step-up', 'ziel-20')).toMatchObject({ a: 33, b: 48 });
    expect(result('step-up', 'missempfindung').original).toContain('230 von 1.004');
    expect(result('step-up', 'missempfindung').period).toContain('9 Wochen');
    expect(result('step-2', 'ziel-5').original).toContain('267 von 388');
    expect(result('step-2', 'ziel-15').original).toContain('100 von 388');
    expect(result('step-up-t2d', 'ziel-15')).toMatchObject({ a: 7, b: 41 });
    expect(result('step-up-t2d', 'missempfindung').original).toContain('58 von 307');
    expect(result('step-2', 'uebelkeit')).toMatchObject({
      original: expect.stringContaining('135 von 403'), period: expect.stringContaining('Woche 75'),
    });
    expect(result('surmount-2-10', 'ziel-15')).toMatchObject({ a: 3, b: 40 });
    expect(result('surmount-2-15', 'ziel-15')).toMatchObject({ a: 3, b: 48 });
  });

  it('behält beim Dosisvergleich von SURMOUNT-1 die gemeinsame Placebogruppe', () => {
    for (const [mg, n, nausea] of [[5, 48, 155], [10, 67, 212], [15, 71, 195]] as const) {
      expect(result('surmount-1-' + mg, 'ziel-15')).toMatchObject({ a: 9, b: n });
      const value = result('surmount-1-' + mg, 'uebelkeit').original;
      expect(value).toContain('61 von 643');
      expect(value).toContain(nausea + ' von ');
    }
  });

  it('verwechselt gerundete Grafiken nicht mit Originalwerten oder Mittelwerten', () => {
    expect(result('surmount-5', 'ziel-15')).toMatchObject({
      a: 40, b: 65, effect: 'benefit', points: '24,5 Prozentpunkte', change: 'Rund 25 Personen mehr',
    });
    expect(result('surmount-5', 'uebelkeit')).toMatchObject({
      a: 44, b: 44, change: 'Unterschied unter 1 Person', roundedApart: true,
      points: '0,83 Prozentpunkte weniger', warning: roundedMatch,
    });
    expect(result('surmount-5', 'durchfall').points).toBe('0,13 Prozentpunkte mehr');
    expect(result('surmount-1-10', 'schwer').warning).toBe(roundedMatch);
  });
});
