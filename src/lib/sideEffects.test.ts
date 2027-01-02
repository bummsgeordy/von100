import { describe, expect, it } from 'vitest';
import { leafletStudy, medicines, medicineParams, resolveMedicine } from '../data/medicines';
import { counts } from '../data/studies/sources';
import { disclaimer } from './riskText';
import { comparison, differenceInterval, effectMarkdown } from './sideEffects';

const settings = medicines.flatMap(item => item.settings);
function result(query: string) {
  const { medicine, setting, symptom } = resolveMedicine(new URLSearchParams(query))!;
  return comparison(medicine, setting, symptom);
}

describe('Nebenwirkungen: Quellen und Auswahl', () => {
  it('verknüpft jede Zeile eindeutig mit ihrer Studiengruppe und belastbaren Ausgangswerten', () => {
    expect(medicines).toHaveLength(13);
    expect(settings).toHaveLength(27);
    expect(settings.flatMap(item => item.symptoms)).toHaveLength(121);
    const links = new Set<string>();
    for (const medicine of medicines) {
      expect(medicine.settings.length).toBeGreaterThan(0);
      for (const setting of medicine.settings) {
        expect(setting.sources.length).toBeGreaterThan(0);
        for (const source of setting.sources) expect(new URL(source.url).protocol).toBe('https:');
        expect(setting.symptoms.length).toBeGreaterThan(1);
        for (const symptom of setting.symptoms) {
          const params = medicineParams(medicine, setting, symptom);
          const resolved = resolveMedicine(params);
          expect(resolved?.symptom).toBe(symptom);
          expect(resolved?.setting).toBe(setting);
          expect(resolved?.medicine).toBe(medicine);
          expect(links.has(params.toString())).toBe(false);
          links.add(params.toString());
          const { values } = symptom;
          expect(values.type).not.toBe('estimate');
          for (const value of [values.control, values.treatment]) {
            const [events, total] = typeof value === 'number' ? [value, 100] : value;
            if (typeof value !== 'number') expect(Number.isInteger(events) && Number.isInteger(total)).toBe(true);
            expect(total).toBeGreaterThan(0);
            expect(events).toBeGreaterThanOrEqual(0);
            expect(events).toBeLessThanOrEqual(total);
          }
          const f = comparison(medicine, setting, symptom);
          expect(f.nnt.population).toContain(setting.population);
          expect(f.nnt.comparison).toContain(setting.dose);
          expect(f.nnt.baseline).toContain(f.control + ' von ');
          if (symptom.subgroup) expect(f.nnt.population).toContain(symptom.subgroup);
          expect(Boolean(f.range)).toBe(values.type === 'counts' || Boolean(symptom.published));
          expect(f.nnt.comparison).toContain(setting.period ?? 'Kein einheitlicher Zeitraum');
          expect(f.nnt.caution).toBeTruthy();
        }
      }
    }
  });

  it.each(['mittel=unbekannt', 'mittel=metformin&gruppe=renaal', 'gruppe=start',
    'mittel=ramipril&ereignis=durchfall', 'mittel=losartan&mittel=ramipril',
    'mittel=metformin&gruppe=us&ereignis=erbrechen', 'ereignis=uebelkeit'])(
    'weist mehrdeutige oder unpassende Kombinationen zurück: %s', query => {
      expect(resolveMedicine(new URLSearchParams(query))).toBeNull();
    });

  it('exportiert die Teilgruppe, die ganze Vergleichstabelle, Fundstellen und Grenzen', () => {
    const { medicine, setting, symptom } = resolveMedicine(new URLSearchParams(
      'mittel=spironolacton&gruppe=rales&ereignis=brust'))!;
    const markdown = effectMarkdown(medicine, setting, symptom);
    for (const piece of ['Nur Männer.', '61 von 603', '9 von 614', 'NNTH ≈ 12', 'im Mittel 2 Jahre',
      'Abbruch wegen unerwünschter Ereignisse', '1.000 Personen', 'Placebo', '95-%-Konfidenzintervall',
      leafletStudy.url, disclaimer, setting.sources[0]!.url, setting.population]) {
      expect(markdown).toContain(piece);
    }
    expect(markdown).not.toContain('SAFA');
  });
});

describe('Nebenwirkungen: absolute Unterschiede und Unsicherheit', () => {
  it('rechnet mit den Fallzahlen statt mit den gerundeten Figuren', () => {
    const f = result('');
    expect(f.icons).toEqual({ drug: 8, control: 4 });
    expect(f.change).toBe('3,7 mehr');
    expect(f.nnt.label).toBe('NNTH ≈ 27');
    expect(f.nnt.caution).toContain('unsicher');
    const interval = differenceInterval(counts([7, 176], [28, 364]))!;
    expect(interval.low).toBeCloseTo(-0.00910687, 7);
    expect(interval.high).toBeCloseTo(0.07509126, 7);
    expect(f.range).toContain('−0,9 bis 7,5 je 100');
  });

  it('unterscheidet 1.000er-Darstellung, echte Nullzellen und kleine Differenzen', () => {
    const hope = result('mittel=ramipril');
    expect(hope.change).toBe('54,9 mehr');
    expect(hope.nnt.label).toBe('NNTH ≈ 19');
    expect(hope.nnt.caution).toContain('statistisch erkennbar');
    const zero = result('mittel=cabergolin&ereignis=verstopfung');
    expect(zero.rounding).toContain('kein Fall');
    expect(zero.nnt.caution).toContain('unsicher');
    expect(zero.range).toContain('−7 bis 14,9');
    const small = result('mittel=metformin&ereignis=erbrechen');
    expect(small.change).toBe('unter 0,1 weniger');
    expect(small.rounding).toContain('nicht sichtbar');
    expect(result('mittel=l-thyroxin').nnt.label).toBe('NNTB ≈ 188');
    expect(result('mittel=l-thyroxin').nnt.caution).toContain('unsicher');
  });

  it('erfindet weder Fallzahlen noch Zeiträume oder eine NNT bei gleichen Werten', () => {
    const rosu = result('mittel=rosuvastatin');
    expect(rosu.raw).toContain('7,6 %');
    expect(rosu.change).toBe('10 mehr');
    expect(rosu.nnt.label).toBe('NNTH ≈ 100');
    expect(rosu.range).toBe('');
    expect(result('mittel=losartan').nnt.label).toBe('Keine zeitbezogene NNT');
    expect(result('mittel=candesartan').nnt.label).toBe('Keine zeitbezogene NNT');
    const same = result('mittel=sitagliptin&ereignis=unterzuckerung');
    expect(same.change).toBe('gleich berichtet');
    expect(same.nnt.label).toBe('Keine endliche NNT');
    expect(result('mittel=sitagliptin&gruppe=glimepirid').raw).toContain('27 von 222, Placebo 4 von 219');
  });

  it('bewahrt die veröffentlichten Intervalle bei ersetzten Laborwerten in HOME', () => {
    const b12 = result('mittel=metformin&gruppe=home');
    expect(b12.range).toContain('2,3 bis 12,1 je 100');
    expect(b12.raw).toContain('9,9 %, Placebo 2,7 %');
    expect(b12.nnt.label).toBe('NNTH ≈ 14');
    expect(b12.nnt.caution).toContain('Laborwerte');
    expect(result('mittel=metformin&gruppe=home&ereignis=niedrig').range).toContain('4,6 bis 17,9');
  });
});
