import { checked, intervalSource, leafletStudy, type Medicine, type Setting, type Symptom } from '../data/medicines';
import type { Count, Values } from '../types/study';
import { estimateNnt, nntNote, nntText } from './nnt';
import { formatCount } from './riskMath';
import { disclaimer } from './riskText';

export const leafletSummary = 'Wie viele Beschwerden gehen auf das Mittel zurück? Mit Tabelle und Lesehilfe antworteten je nach Beispiel 43 bis 71 von 100 richtig, mit dem üblichen Beipackzettel nur 2 bis 3 von 100. Die randomisierte Online-Studie mit 397 Laien prüfte das Verständnis, nicht die Verträglichkeit.';
export const background = 'Beschwerden können auch ohne den Wirkstoff auftreten. Die Vergleichsgruppe bekam ein Scheinmedikament (Placebo). Der Unterschied zwischen den Gruppen erklärt nicht, was die Beschwerden einer einzelnen Person verursacht hat.';
export const limits = 'Auswahl, keine vollständige Nebenwirkungsliste. Dieselbe Person kann in mehreren Zeilen stehen. Nicht addieren oder verschiedene Studien direkt vergleichen. Die Dosen beschreiben Studien, keine Empfehlung.';
export const emergency = 'Bei Atemnot oder plötzlicher Schwellung von Zunge oder Rachen sofort 112 rufen.';
export const noPeriod = 'Kein einheitlicher Zeitraum angegeben';
export const scaleNote = 'Auf gleich große Gruppen umgerechnet. Werte und Differenz sind getrennt gerundet, die Grafik zeigt ganze Personen.';
export const intervalNote = 'Eigene Näherung aus Fallzahlen (Newcombe, 95 %). Ohne Anpassung für weitere Vergleiche, unterschiedliche Beobachtungszeiten oder Studiengruppen.';
const decimal = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 1 });
const percent = (x: number | Count) => typeof x === 'number' ? x : x[0] * 100 / x[1];
const original = (x: number | Count) => typeof x === 'number'
  ? decimal.format(x) + ' %' : formatCount(x[0]) + ' von ' + formatCount(x[1]);

function wilson([events, n]: Count) {
  const z = 1.959963984540054;
  const p = events / n;
  const center = (events + z ** 2 / 2) / (n + z ** 2);
  const margin = z * Math.sqrt(n * p * (1 - p) + z ** 2 / 4) / (n + z ** 2);
  return { p, low: center - margin, high: center + margin };
}

// Newcombe's uncorrected hybrid-score interval, independent groups, drug minus placebo.
export function differenceInterval(values: Values) {
  if (values.type !== 'counts') return null;
  const a = wilson(values.treatment);
  const b = wilson(values.control);
  return {
    low: a.p - b.p - Math.hypot(a.p - a.low, b.high - b.p),
    high: a.p - b.p + Math.hypot(a.high - a.p, b.p - b.low),
  };
}

function magnitude(x: number) {
  return Math.abs(x) > 0 && Math.abs(x) < 0.05 ? 'unter 0,1' : decimal.format(Math.abs(x));
}

export function comparison(medicine: Medicine, setting: Setting, symptom: Symptom) {
  const { values, subgroup } = symptom;
  const { per, dose, period } = setting;
  const control = percent(values.control) * per / 100;
  const drug = percent(values.treatment) * per / 100;
  const estimate = estimateNnt(values, false);
  const change = estimate.effect === 'equal' ? 'gleich berichtet'
    : magnitude(drug - control) + (estimate.effect === 'harm' ? ' mehr' : ' weniger');
  const unit = formatCount(per);
  const interval = differenceInterval(values);
  const signed = (v: number) => (v < 0 ? '−' : '') + (Math.abs(v * per) < 0.05 && v !== 0
    ? Math.abs(v * per).toLocaleString('de-DE', { maximumSignificantDigits: 2 }) : decimal.format(Math.abs(v * per)));
  const bounds = symptom.published?.range ?? (interval && signed(interval.low) + ' bis ' + signed(interval.high));
  const range = bounds ? '95-%-Konfidenzintervall der Differenz: ' + bounds + ' je ' + unit + '.' : '';
  const caution = symptom.published?.note ?? (!interval
    ? 'Die Quelle nennt gerundete Anteile. Ob ein Unterschied über den Zufall hinausgeht, lässt sich daraus allein nicht ablesen.'
    : interval.low <= 0 && interval.high >= 0
      ? 'Der Unterschied ist unsicher. Auch kein Effekt oder die umgekehrte Richtung ist möglich.'
      : 'Der Unterschied ist statistisch erkennbar. Ob das Mittel bei einer bestimmten Person die Ursache war, bleibt offen.');
  const population = [setting.population, subgroup].filter(Boolean).join(' ');
  const nnt = nntNote(estimate, population, period ?? noPeriod, 'Placebo',
    medicine.name + ' ' + dose, magnitude(control) + ' von ' + unit, caution);
  if (!period) {
    nnt.label = 'Keine zeitbezogene NNT';
    nnt.meaning = 'Ohne gemeinsamen Zeitraum ist der Kehrwert hier nicht sinnvoll interpretierbar.';
  } else if (estimate.nntOrNnh === null) {
    nnt.meaning = 'Die berichteten Werte sind gleich. Das beweist keine Gleichwertigkeit.';
  } else {
    nnt.meaning = 'Falls das Mittel den Unterschied verursacht hat: Unter ' + formatCount(estimate.nntOrNnh)
      + ' Behandelten wäre im Mittel eine Person ' + (estimate.effect === 'harm' ? 'mehr' : 'weniger') + ' betroffen.';
  }
  nnt.caution = caution;
  const description = 'Mit ' + medicine.name + ' betraf es ' + magnitude(drug) + ' von ' + unit
    + ' Personen, ohne den Wirkstoff (Placebo) ' + magnitude(control) + ' von ' + unit + '.';
  const difference = estimate.effect === 'equal' ? 'Beide Gruppen: gleich häufig berichtet'
    : 'Beobachtet: ' + change + ' je ' + unit + ' mit ' + medicine.name;
  const raw = 'Originalangaben: ' + medicine.name + ' ' + original(values.treatment) + ', Placebo ' + original(values.control) + '.';
  const icons = { drug: Math.round(drug), control: Math.round(control) };
  const rounding = icons.drug === icons.control && estimate.effect !== 'equal'
    ? 'Der Unterschied ist in den gerundeten Grafiken nicht sichtbar.'
    : control === 0 ? 'In der Placebogruppe wurde kein Fall beobachtet. Das schließt ein Risiko nicht aus.' : '';
  return { drug: magnitude(drug), control: magnitude(control), icons, description, change, difference, range, nnt, raw, rounding };
}

export function effectMarkdown(medicine: Medicine, setting: Setting, selected: Symptom) {
  const per = formatCount(setting.per);
  const result = comparison(medicine, setting, selected);
  const withInterval = setting.symptoms.some(row => row.values.type === 'counts');
  const parts = [
    '# Nebenwirkungen: ' + medicine.name + ' · ' + setting.dose, disclaimer,
    [setting.study, setting.period ?? noPeriod, setting.population].join(' · '),
    setting.context, background, limits, medicine.id === 'ramipril' ? emergency : '',
    '## ' + selected.label, result.description, result.difference, result.rounding,
    nntText(result.nnt), result.raw, result.range,
    '## Vergleich je ' + per + ' Personen', scaleNote,
    ['| Ereignis | Mit ' + medicine.name + ' | Ohne (Placebo) | Unterschied |',
      '| --- | ---: | ---: | --- |',
      ...setting.symptoms.map(row => {
        const f = comparison(medicine, setting, row);
        return '| ' + row.label + ' | ' + f.drug + ' | ' + f.control + ' | ' + f.change + ' |';
      })].join('\n'),
    ...setting.symptoms.filter(row => row !== selected).map(row => {
      const f = comparison(medicine, setting, row);
      return [row.label + ':', row.subgroup, f.raw, f.range, f.nnt.label + '.', f.nnt.caution].filter(Boolean).join(' ');
    }),
    'NNTH: rechnerischer zusätzlicher Schaden. NNTB: rechnerischer zusätzlicher Nutzen. Keine Wirkungsnachweise.',
    withInterval ? intervalNote : '',
    '## Warum dieser Vergleich?', leafletSummary, '## Quellen · ' + checked,
    ...[...setting.sources, leafletStudy, ...(withInterval ? [intervalSource] : [])]
      .map(source => '- [' + source.title + '](' + source.url + ')'),
  ];
  return parts.filter(Boolean).join('\n\n');
}
