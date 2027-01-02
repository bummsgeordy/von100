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
    expect(medicines).toHaveLength(26);
    expect(settings).toHaveLength(76);
    expect(settings.flatMap(item => item.symptoms)).toHaveLength(275);
    const links = new Set<string>();
    for (const medicine of medicines) {
      expect(medicine.settings.length).toBeGreaterThan(0);
      for (const setting of medicine.settings) {
        expect(setting.sources.length).toBeGreaterThan(0);
        for (const source of setting.sources) expect(new URL(source.url).protocol).toBe('https:');
        expect(setting.symptoms.length).toBeGreaterThan(0);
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
            const [events, total] = typeof value === 'number' ? [value, values.type === 'published' ? values.per : 100] : value;
            if (typeof value !== 'number') expect(Number.isInteger(events) && Number.isInteger(total)).toBe(true);
            expect(total).toBeGreaterThan(0);
            expect(events).toBeGreaterThanOrEqual(0);
            expect(events).toBeLessThanOrEqual(total);
          }
          const f = comparison(medicine, setting, symptom);
          const scaled = comparison(medicine, setting, symptom, 1000);
          expect(scaled.icons.drug).toBeCloseTo(f.icons.drug * 10, 9);
          expect(scaled.icons.control).toBeCloseTo(f.icons.control * 10, 9);
          expect(scaled.nnt.label).toBe(f.nnt.label);
          expect(scaled.raw).toBe(f.raw);
          expect(resolveMedicine(medicineParams(medicine, setting, symptom, 1000))?.per).toBe(1000);
          expect(resolved?.per).toBe(100);
          expect(f.nnt.population).toContain(setting.population);
          expect(f.nnt.comparison).toContain(setting.dose);
          expect(f.nnt.baseline).toContain(f.control + (values.type === 'published' ? ' je ' : ' von '));
          if (symptom.subgroup) expect(f.nnt.population).toContain(symptom.subgroup);
          expect(Boolean(f.range)).toBe(values.type === 'counts' || Boolean(symptom.published)
            || (values.type === 'published' && Boolean(values.interval)));
          if (values.type === 'published') {
            expect(setting.observational).toBeTruthy();
            expect(f.nnt.label).toBe('Keine kausale NNT');
          }
          expect(f.nnt.comparison).toContain(setting.period ?? 'Kein einheitlicher Zeitraum');
          expect(f.nnt.caution).toBeTruthy();
          if (setting.arms) {
            const markdown = effectMarkdown(medicine, setting, symptom);
            expect(markdown).not.toMatch(/Placebo|Scheinmedikament/i);
            expect(markdown).toContain(setting.arms.note);
            expect(f.nnt.comparison).toContain(setting.arms.treatment + ' gegenüber ' + setting.arms.control);
            expect(f.nnt.baseline).toContain(setting.arms.control);
          }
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
      'Abbruch wegen unerwünschter Ereignisse', '100 Personen', 'Placebo', '95-%-Konfidenzintervall',
      leafletStudy.url, disclaimer, setting.sources[0]!.url, setting.population]) {
      expect(markdown).toContain(piece);
    }
    expect(markdown).not.toContain('SAFA');
  });
});

describe('Nebenwirkungen: absolute Unterschiede und Unsicherheit', () => {
  it('unterscheidet Kurzzeitdaten, Geschlecht und Sicherheitsgruppen der Langzeitstudien', () => {
    const short = result('mittel=dapagliflozin');
    expect(short.nnt.population).toContain('Nur Frauen: 598 mit Wirkstoff, 677 mit Placebo.');
    expect(short.change).toBe('5,4 mehr');
    expect(short.nnt.label).toBe('NNTH ≈ 19');
    expect(result('mittel=empagliflozin&gruppe=kurz-25&ereignis=harnwege').change).toBe('gleich berichtet');
    const long = result('mittel=dapagliflozin&gruppe=declare');
    expect(long.raw).toContain('76 von 8.574, Placebo 9 von 8.569');
    expect(long.nnt.comparison).toContain('4,2 Jahre');
    expect(long.nnt.population).not.toContain('Nur Frauen');
    const rare = result('mittel=empagliflozin&gruppe=empa-reg&ereignis=ketoazidose');
    expect(rare.control).toBe('0,043');
    expect(rare.icons.control).toBeCloseTo(100 / 2333, 10);
    expect(rare.raw).toContain('4 von 4.687, Placebo 1 von 2.333');
  });

  it('zählt behandelte Personen und trennt das Infusionsfenster von drei Jahren', () => {
    expect(result('mittel=alendronat').raw).toContain('19 von 2.214, Placebo 10 von 2.218');
    const fever = result('mittel=zoledronat');
    expect(fever.nnt.comparison).toContain('bis 3 Tage');
    expect(fever.raw).toContain('621 von 3.862, Placebo 79 von 3.852');
    const heart = result('mittel=zoledronat&gruppe=herz&ereignis=schwer');
    expect(heart.nnt.comparison).not.toContain('3 Tage');
    expect(heart.raw).toContain('50 von 3.862, Placebo 20 von 3.852');
    expect(result('mittel=denosumab').raw).toContain('118 von 3.886, Placebo 65 von 3.876');
  });

  it('rechnet mit den Fallzahlen statt mit den gerundeten Figuren', () => {
    const f = result('');
    expect(f.icons.drug).toBeCloseTo(28 * 100 / 364, 10);
    expect(f.icons.control).toBeCloseTo(7 * 100 / 176, 10);
    expect(f.change).toBe('3,7 mehr');
    expect(f.nnt.label).toBe('NNTH ≈ 27');
    expect(f.nnt.caution).toContain('unsicher');
    const interval = differenceInterval(counts([7, 176], [28, 364]))!;
    expect(interval.low).toBeCloseTo(-0.00910687, 7);
    expect(interval.high).toBeCloseTo(0.07509126, 7);
    expect(f.range).toContain('−0,91 bis 7,5 je 100');
  });

  it('unterscheidet 1.000er-Darstellung, echte Nullzellen und kleine Differenzen', () => {
    const hope = result('mittel=ramipril');
    expect(hope.change).toBe('5,5 mehr');
    expect(hope.nnt.label).toBe('NNTH ≈ 19');
    expect(hope.nnt.caution).toContain('statistisch erkennbar');
    const zero = result('mittel=cabergolin&ereignis=verstopfung');
    expect(zero.rounding).toContain('kein Fall');
    expect(zero.nnt.caution).toContain('unsicher');
    expect(zero.range).toContain('−7 bis 14,9');
    const small = result('mittel=metformin&ereignis=erbrechen');
    expect(small.change).toBe('0,019 weniger');
    expect(result('mittel=l-thyroxin').nnt.label).toBe('NNTB ≈ 188');
    expect(result('mittel=l-thyroxin').nnt.caution).toContain('unsicher');
  });

  it('erfindet weder Fallzahlen noch Zeiträume oder eine NNT bei gleichen Werten', () => {
    const rosu = result('mittel=rosuvastatin');
    expect(rosu.raw).toContain('7,6 %');
    expect(rosu.change).toBe('1 mehr');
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
    const { medicine, setting, symptom } = resolveMedicine(new URLSearchParams('mittel=metformin&gruppe=home'))!;
    expect(comparison(medicine, setting, symptom, 1000).range).toContain('23 bis 121 je 1.000');
  });

  it('unterscheidet Pillen mit demselben Gestagen und kehrt die Vergleichsarme vollständig um', () => {
    const mini = result('mittel=drospirenon&ereignis=akne');
    expect(mini.raw).toContain('Drospirenon 27 von 858, Desogestrel 19 von 332');
    expect(result('mittel=desogestrel&ereignis=akne').change).toBe('2,6 mehr');
    expect(mini.change).toBe('2,6 weniger');
    expect(result('mittel=drospirenon-ee').raw).toContain('Drospirenon 9 von 90, Chlormadinon 6 von 90');
    expect(result('mittel=chlormadinon-ee').raw).toContain('Chlormadinon 6 von 90, Drospirenon 9 von 90');
    expect(result('mittel=dienogest-ee').raw).toContain('22 von 525, Placebo 7 von 264');
    expect(result('mittel=levonorgestrel-ee').raw).toContain('77 von 349, Placebo 14 von 355');
    expect(result('mittel=desogestrel&gruppe=spaet&ereignis=ungeplant').raw).toContain('93 von 137, Drospirenon 243 von 374');
  });

  it('behält Risikospanne, Modellpräzision und publizierte Ratendifferenzen getrennt', () => {
    const vte = result('mittel=dienogest-ee&gruppe=venen');
    expect([vte.drug, vte.control, vte.change]).toEqual(['0,08–0,11', '0,02', '0,06–0,09 mehr']);
    expect(vte.icons.upper).toBe(0.11);
    const heart = result('mittel=desogestrel&gruppe=arterien&ereignis=herzinfarkt');
    expect(heart.change).toBe('0,004 mehr');
    expect(heart.range).toContain('−0,001 bis 0,009 je 100 Frauenjahre');
    expect(heart.rounding).not.toBe('');
    const breast = result('mittel=desogestrel&gruppe=brust&ereignis=ab-16');
    expect([breast.drug, breast.control, breast.change]).toEqual(['0,0925', '0,0841', '0,0084 mehr']);
    expect(result('mittel=levonorgestrel-ee&gruppe=brust&ereignis=ab-35').change).toBe('0,2651 mehr');
    expect(result('mittel=dienogest-ee&gruppe=organe').change).toBe('0,4 weniger');
    expect(resolveMedicine(new URLSearchParams('mittel=desogestrel&gruppe=organe'))).toBeNull();
  });
});
