import { checked, effectsTitle, intervalSource, leafletStudy, type Medicine, type Scale, type Setting, type Symptom } from '../data/medicines';
import type { Count, Values } from '../types/study';
import { estimateNnt, nntNote, nntText } from './nnt';
import { formatCount } from './riskMath';
import { disclaimer } from './riskText';

export const leafletSummary = 'Wie viele Beschwerden gehen auf das Mittel zurück? Mit Tabelle und Lesehilfe antworteten je nach Beispiel 43 bis 71 von 100 richtig, mit dem üblichen Beipackzettel nur 2 bis 3 von 100. Die randomisierte Online-Studie mit 397 Laien prüfte das Verständnis, nicht die Verträglichkeit.';
export function background(setting: Setting) {
  if (setting.observational === 'rate') return 'Ein Frauenjahr entspricht einer Frau, die ein Jahr lang beobachtet wird. Die Zahlen sind Ereignisse je Beobachtungszeit, keine Anteile betroffener Personen.';
  if (setting.observational === 'model') return 'Die Zahlen sind Schätzungen aus mehreren Beobachtungen. Sie beschreiben keine zufällig zugewiesenen Behandlungen.';
  const context = setting.arms ? 'Beide Gruppen wurden behandelt. Wie häufig die Beschwerden ohne Behandlung wären, ist hier nicht untersucht.'
    : 'Beschwerden können auch ohne den Wirkstoff auftreten. Die Vergleichsgruppe bekam ein Scheinmedikament (Placebo).';
  return context + ' Ein Gruppenunterschied erklärt nicht, was die Beschwerden einer einzelnen Person verursacht hat.';
}

export function groupLabels(medicine: Medicine, setting: Setting) {
  return setting.arms ?? { treatment: medicine.pill ? 'Mit Pille' : 'Mit ' + medicine.name, control: 'Ohne (Placebo)' };
}
export const limits = 'Auswahl, keine vollständige Nebenwirkungsliste. Dieselbe Person kann in mehreren Zeilen stehen. Nicht addieren oder verschiedene Studien direkt vergleichen. Die Dosen beschreiben Studien, keine Empfehlung.';
export const noPeriod = 'Kein einheitlicher Zeitraum angegeben';
export const scaleNote = 'Werte und Differenz sind getrennt gerundet. Ein gleicher Nenner macht unterschiedliche Zeiträume und Studiengruppen nicht vergleichbar.';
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

// Newcombe's uncorrected hybrid-score interval, independent groups, first display column minus second.
export function differenceInterval(values: Values) {
  if (values.type !== 'counts') return null;
  const a = wilson(values.treatment);
  const b = wilson(values.control);
  return {
    low: a.p - b.p - Math.hypot(a.p - a.low, b.high - b.p),
    high: a.p - b.p + Math.hypot(a.high - a.p, b.p - b.low),
  };
}

const precise = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 4 });
const small = new Intl.NumberFormat('de-DE', { maximumSignificantDigits: 2 });

export function frequency(n: number) {
  return Math.abs(n) < 1 ? small.format(n) : decimal.format(n);
}

export const unitFor = (setting: Setting) => setting.observational === 'rate' ? 'Frauenjahre' : 'Personen';

function span(low: number, high: number | undefined, format: (n: number) => string) {
  return high === undefined ? format(low) : format(low) + '–' + format(high);
}

function ciText(low: number, high: number, unit: string, format: (n: number) => string) {
  const signed = (n: number) => (n < 0 ? '−' : '') + format(Math.abs(n));
  return '95-%-Konfidenzintervall der Differenz: ' + signed(low) + ' bis ' + signed(high) + ' je ' + unit + '.';
}

export function comparison(medicine: Medicine, setting: Setting, symptom: Symptom, per: Scale = 100) {
  const { values, subgroup } = symptom;
  const { dose, period, arms, observational } = setting;
  const treatment = arms?.treatment ?? medicine.name;
  const reference = arms?.control ?? 'Placebo';
  const unit = formatCount(per);
  const population = [setting.population, subgroup].filter(Boolean).join(' ');
  const study = medicine.name + ' ' + dose + (arms ? ' · ' + treatment : '');
  const suffix = arms ? ' in der Gruppe „' + treatment + '“' : ' mit ' + medicine.name;

  if (values.type === 'published') {
    // Scale each published quantity separately. Rounded arm rates need not reproduce the reported difference.
    const rate = observational === 'rate';
    const scale = (x: number) => x * per / values.per;
    const icons = { drug: scale(values.treatment), control: scale(values.control),
      upper: values.upper === undefined ? undefined : scale(values.upper) };
    const drug = span(icons.drug, icons.upper, precise.format);
    const control = precise.format(icons.control);
    const delta = values.difference ?? values.treatment - values.control;
    const change = span(scale(Math.abs(delta)), values.upper === undefined ? undefined : scale(values.upper - values.control),
      precise.format) + (delta > 0 ? ' mehr' : ' weniger');
    const basis = unit + ' ' + unitFor(setting);
    const range = values.interval ? ciText(scale(values.interval[0]), scale(values.interval[1]), basis, precise.format) : '';
    const raw = 'Originalangaben je ' + formatCount(values.per) + ' ' + unitFor(setting) + ': ' + treatment + ' ' +
      span(values.treatment, values.upper, precise.format) + ', ' + reference + ' ' + precise.format(values.control) + '.';
    const description = treatment + ': ' + drug + ', ' + reference + ': ' + control + ' je ' + basis + '.';
    const difference = (rate ? 'Beobachtet: ' : 'Geschätzt: ') + change + ' je ' + basis
      + (rate ? ' unter ' + treatment : ' mit Pille');
    const rounding = values.difference !== undefined && Math.abs(values.treatment - values.control - delta) > 1e-8
      ? 'Die Studie rundet Raten und Differenz getrennt.' : '';
    const nnt = {
      label: 'Keine kausale NNT',
      meaning: rate ? 'Eine Ereignisrate pro Beobachtungszeit ist kein individuelles Risiko.' :
        'Diese Schätzwerte belegen nicht, dass die Pille den Unterschied verursacht hat.',
      comparison: dose + ' · ' + treatment + ' gegenüber ' + reference + ' · ' + period,
      population: 'Personengruppe: ' + population,
      baseline: 'Ausgangswert (' + reference + '): ' + control + ' je ' + basis + '.',
      caution: rate ? 'Beobachtungsdaten. Die Gruppen können sich auch in anderen Risikofaktoren unterscheiden.'
        : 'Schätzung für eine Gruppe, keine persönliche Vorhersage. Ein ursächlicher Zusammenhang ist damit nicht bewiesen.',
    };
    return { drug, control, icons, change, difference, description, rounding, range, raw, nnt };
  }

  const control = percent(values.control) * per / 100;
  const drug = percent(values.treatment) * per / 100;
  const estimate = estimateNnt(values, false);
  const change = estimate.effect === 'equal' ? 'gleich berichtet'
    : frequency(Math.abs(drug - control)) + (estimate.effect === 'harm' ? ' mehr' : ' weniger');
  const interval = differenceInterval(values);
  const bounds = symptom.published?.range;
  const range = bounds ? ciText(bounds[0] * per / 100, bounds[1] * per / 100, unit, precise.format)
    : interval ? ciText(interval.low * per, interval.high * per, unit, frequency) : '';
  const caution = observational
    ? 'Die Dosis wurde nicht zufällig zugeteilt. Unterschiede zwischen den Gruppen können das Ergebnis mit erklären.'
    : symptom.published?.note ?? (!interval
    ? 'Die Quelle nennt gerundete Anteile. Ob ein Unterschied über den Zufall hinausgeht, lässt sich daraus allein nicht ablesen.'
    : interval.low <= 0 && interval.high >= 0
      ? 'Der Unterschied ist unsicher. Auch kein Effekt oder die umgekehrte Richtung ist möglich.'
      : 'Der Unterschied ist statistisch erkennbar. Ob die Behandlung bei einer bestimmten Person die Ursache war, bleibt offen.');
  const nnt = nntNote(estimate, population, period ?? noPeriod, reference, study, frequency(control) + ' von ' + unit, caution);
  if (observational) {
    nnt.label = 'Keine kausale NNT';
    nnt.meaning = 'Aus diesem beobachteten Unterschied lässt sich kein verlässlicher Schaden durch die höhere Dosis ableiten.';
  } else if (!period) {
    nnt.label = 'Keine zeitbezogene NNT';
    nnt.meaning = 'Ohne gemeinsamen Zeitraum ist der Kehrwert hier nicht sinnvoll interpretierbar.';
  } else if (estimate.nntOrNnh === null) {
    nnt.meaning = 'Die berichteten Werte sind gleich. Das beweist keine Gleichwertigkeit.';
  } else {
    nnt.meaning = 'Falls die Behandlung den Unterschied verursacht hat: Unter ' + formatCount(estimate.nntOrNnh)
      + ' Behandelten wäre im Mittel eine Person ' + (estimate.effect === 'harm' ? 'mehr' : 'weniger') + ' betroffen.';
  }
  nnt.caution = caution;
  const description = arms
    ? treatment + ': ' + frequency(drug) + ' von ' + unit + ' Personen. ' + reference + ': ' + frequency(control) + ' von ' + unit + '.'
    : 'Mit ' + (medicine.pill ? 'der Kombipille' : medicine.name) + ' betraf es ' + frequency(drug) + ' von ' + unit
      + ' Personen, mit dem Scheinmedikament ' + frequency(control) + ' von ' + unit + '.';
  const difference = estimate.effect === 'equal' ? 'Beide Gruppen: gleich häufig berichtet'
    : 'Beobachtet: ' + change + ' je ' + unit + suffix;
  const raw = 'Originalangaben: ' + treatment + ' ' + original(values.treatment) + ', ' + reference + ' ' + original(values.control) + '.';
  const icons = { drug, control, upper: undefined };
  const rounding = [
    frequency(drug) === frequency(control) && estimate.effect !== 'equal' ? 'Der Unterschied ist in den gerundeten Zahlen nicht sichtbar.' : '',
    control === 0 || drug === 0 ? 'In der Gruppe „' + (control === 0 ? reference : treatment) + '“ wurde kein Fall beobachtet. Das schließt ein Risiko nicht aus.' : '',
  ].filter(Boolean).join(' ');
  return { drug: frequency(drug), control: frequency(control), icons, description, change, difference, range, nnt, raw, rounding };
}

export function effectMarkdown(medicine: Medicine, setting: Setting, selected: Symptom, per: Scale = 100) {
  const result = comparison(medicine, setting, selected, per);
  const labels = groupLabels(medicine, setting);
  const withInterval = setting.symptoms.some(row => row.values.type === 'counts');
  const parts = [
    '# ' + effectsTitle + ': ' + medicine.name + ' · ' + setting.dose, disclaimer,
    [setting.study, setting.period ?? noPeriod, setting.population].join(' · '),
    setting.arms?.note, setting.context, background(setting), limits, medicine.warning,
    '## ' + selected.label, result.description, result.difference, result.rounding,
    nntText(result.nnt), result.raw, result.range,
    '## Vergleich je ' + formatCount(per) + ' ' + unitFor(setting), scaleNote,
    ['| Ereignis | ' + labels.treatment + ' | ' + labels.control + ' | Unterschied |',
      '| --- | ---: | ---: | --- |',
      ...setting.symptoms.map(row => {
        const f = comparison(medicine, setting, row, per);
        return '| ' + row.label + ' | ' + f.drug + ' | ' + f.control + ' | ' + f.change + ' |';
      })].join('\n'),
    ...setting.symptoms.filter(row => row !== selected).map(row => {
      const f = comparison(medicine, setting, row, per);
      return [row.label + ':', row.subgroup, f.raw, f.range, f.nnt.label + '.', f.nnt.caution].filter(Boolean).join(' ');
    }),
    setting.observational ? '' : 'NNTH: rechnerischer zusätzlicher Schaden. NNTB: rechnerischer zusätzlicher Nutzen. Keine Wirkungsnachweise.',
    withInterval ? intervalNote : '',
    '## Warum dieser Vergleich?', leafletSummary, '## Quellen · ' + checked,
    ...[...setting.sources, leafletStudy, ...(withInterval ? [intervalSource] : [])]
      .map(source => '- [' + source.title + '](' + source.url + ')'),
  ];
  return parts.filter(Boolean).join('\n\n');
}
