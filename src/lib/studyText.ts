import { reviewed } from '../data/studies';
import type { Count, Endpoint, StudyComparison, StudyExample, Topic } from '../types/study';
import { differenceText, formatCount } from './riskMath';
import { disclaimer, teachBack } from './riskText';
import { estimateNnt, nntNote, nntText, noComparison } from './nnt';

const percent = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 2 });
const rate = (value: number | Count) => typeof value === 'number' ? value : value[0] * 100 / value[1];
const original = (value: number | Count) => typeof value === 'number'
  ? percent.format(value) + ' %'
  : `${formatCount(value[0])} von ${formatCount(value[1])} (${percent.format(rate(value))} %)`;

export const rounding = 'Auf gleich große Gruppen umgerechnet. Anteile und Unterschied sind einzeln gerundet und können deshalb um eine Person abweichen.';
export const roundedMatch = 'Beide Gruppen sehen nach dem Runden gleich aus. Das belegt keine Gleichwertigkeit.';
export const noCases = 'In der Vergleichsgruppe wurde kein Fall beobachtet. Das schließt ein Risiko nicht aus.';
export const overlap = 'Eine Person kann mehrere Ereignisse haben. Die Zahlen nicht addieren oder gegeneinander aufrechnen.';
export const terms = '95-%-KI bedeutet 95-%-Konfidenzintervall. Es beschreibt die statistische Unsicherheit des jeweils genannten Maßes, nicht die Streuung persönlicher Risiken. Bei einem Verhältnis steht 1 für keinen Unterschied.';
export const drugNote = 'Alle Dosen beschreiben Studien, keine Empfehlung. Die Auswahl der Wirkungen und Risiken ist nicht vollständig.';
export const methodNote = 'Thiamazol heißt auch Methimazol. Der Körper wandelt Carbimazol in Thiamazol um. Die Milligrammangaben sind nicht austauschbar. Fieber oder Halsschmerzen unter einem der beiden Mittel erfordern sofortige ärztliche Abklärung mit Differenzialblutbild.';

export function studyFigures(trial: StudyComparison, endpoint: Endpoint) {
  const { control, treatment, type } = endpoint.values;
  const a = rate(control);
  const b = rate(treatment);
  // Round each original rate and the absolute change independently, never subtract icons.
  const scale = trial.per / 100;
  const gap = Math.abs(b - a) * scale;
  const delta = Math.round(gap + 1e-10);
  const small = gap < 1 - 1e-10;
  const change = a === b ? 'Kein beobachteter Unterschied'
    : small ? 'Unterschied unter 1 Person'
    : 'Rund ' + differenceText(b < a ? -delta : delta);
  const estimate = trial.design === 'trial' ? estimateNnt(endpoint.values, endpoint.kind === 'goal') : null;
  const effect = !estimate || endpoint.inconclusive || endpoint.kind === 'harm' || small
    ? 'equal' : estimate.effect;
  const shownA = Math.round(a * scale + 1e-10);
  const shownB = Math.round(b * scale + 1e-10);
  const points = Math.abs(b - a);
  const direction = small && a !== b ? b < a ? ' weniger' : ' mehr' : '';
  const measure = type === 'counts' ? 'Gezählte Personen' : type === 'estimate' ? 'Geschätzte Anteile' : 'Berichtete Anteile';
  const period = endpoint.period ?? trial.period;
  const population = trial.population + (endpoint.subgroup ? ' Davon: ' + endpoint.subgroup : '');
  const caution = endpoint.inconclusive
    ? 'Unsicherer Rechenwert: Auch kein Effekt oder die umgekehrte Wirkung ist möglich.'
    : endpoint.kind === 'harm'
      ? 'Nur rechnerisch: Der Unterschied bei unerwünschten Ereignissen belegt keine ursächliche Wirkung.'
      : 'Aufgerundeter Schätzwert für dieses Ergebnis, keine persönliche Vorhersage.';
  const nnt = !estimate
    ? { label: 'Keine belastbare NNT', meaning: trial.design === 'cohort' ? trial.noNntReason : noComparison,
        comparison: trial.treatment + ' gegenüber ' + trial.control + ' · ' + period,
        population: 'Personengruppe: ' + population, baseline: '', caution: '' }
    : nntNote(estimate, population, period, trial.control, trial.treatment, percent.format(a) + ' %',
      endpoint.interpretation ?? caution);
  if (endpoint.inconclusive && estimate?.nntOrNnh) {
    nnt.meaning = 'Nur ein Rechenwert für ' +
      (estimate.effect === 'benefit' ? 'einen möglichen zusätzlichen Nutzen.' : 'einen möglichen zusätzlichen Schaden.');
  }
  return {
    a: shownA, b: shownB, change, effect,
    points: percent.format(points) + (points === 1 ? ' Prozentpunkt' : ' Prozentpunkte') + direction,
    roundedApart: Math.abs(shownA - shownB) !== delta,
    warning: shownA === shownB ? roundedMatch : a === 0 ? noCases : undefined,
    period,
    nnt,
    original: `${measure}: ${trial.control} ${original(control)}; ${trial.treatment} ${original(treatment)}.`,
  };
}

export function weightText(trial: StudyComparison) {
  const mean = trial.meanWeight;
  if (!mean) return '';
  const weight = (value: number) => (value > 0 ? '+' : '') + percent.format(value).replace('-', '−') + ' %';
  return `${trial.control}: ${weight(mean.control)} · ${trial.treatment}: ${weight(mean.treatment)}`;
}

export function sourcesFor(topic: Topic, example: StudyExample) {
  return [example.source, ...example.references ?? [], ...topic.guidance];
}

export function studyMarkdown(topic: Topic, example: StudyExample, selected?: Endpoint) {
  const parts = [
    `# ${topic.title}: ${example.name} (${example.study})`, disclaimer, topic.note, example.population,
  ];
  if (example.design === 'observation') {
    parts.push('## Beobachtung ohne vergleichbare Kontrollgruppe', example.result, example.followUp, noComparison);
  } else {
    const endpoint = selected ?? example.endpoints[0];
    const f = studyFigures(example, endpoint);
    const per = formatCount(example.per);
    const complement = endpoint.kind === 'goal' ? 'Ziel nicht erreicht' : 'ohne Ereignis';
    parts.push(
      example.design === 'cohort' ? 'Beobachtungsstudie · keine zufällige Zuteilung' : 'Randomisierte Studie',
      '## ' + endpoint.label, ...(endpoint.subgroup ? ['Teilgruppe: ' + endpoint.subgroup] : []),
      f.period + ' · gerundet',
      `- ${example.control}: ${f.a} von ${per} (${complement}: ${example.per - f.a})\n- ${example.treatment}: ${f.b} von ${per} (${complement}: ${example.per - f.b})`,
      `Unterschied mit ${example.treatment} gegenüber ${example.control}: ${f.change} je ${per} (${f.points}).`,
      ...(f.warning ? [f.warning] : []),
      ...(endpoint.inconclusive ? ['Der Unterschied ist statistisch nicht gesichert.'] : []),
      rounding, f.original, nntText(f.nnt), endpoint.method, endpoint.uncertainty, terms,
      'Quelle für diesen Endpunkt: ' + (endpoint.source ?? example.source).title,
    );
    for (const note of example.followUp ?? []) {
      parts.push('## ' + note.title, note.text, 'Quelle: ' + note.source.title);
    }
    if (example.meanWeight) {
      parts.push('## Mittlere Gewichtsänderung · ' + example.period, weightText(example),
        'Unterschied: ' + example.meanWeight.difference + '. Dies sind keine Personenanteile.');
      if (example.meanWeight.population) parts.push(example.meanWeight.population);
    }
    if (example.endpoints.length > 1) {
      parts.push('## Weitere Ergebnisse', 'Gerundet je ' + per + ' Personen. ' + overlap,
        ...example.endpoints.filter(e => e.id !== endpoint.id).map(e => {
          const row = studyFigures(example, e);
          const subset = e.subgroup ? 'Teilgruppe: ' + e.subgroup + ' ' : '';
          return `- ${e.label} (${row.period}): ${example.control} ${row.a}, ${example.treatment} ${row.b}. ${subset}${e.inconclusive ? 'Statistisch nicht gesichert. ' : ''}${row.original} ${row.nnt.label}. ${e.interpretation ?? row.nnt.caution} Quelle: ${(e.source ?? example.source).title}.`;
        }));
    }
    parts.push(teachBack);
  }
  parts.push('## Einordnung', example.context, example.caution);
  if (topic.id !== 'phpt' && topic.id !== 'mikrokarzinom') parts.push(drugNote);
  if (topic.id === 'basedow') parts.push(methodNote);
  parts.push('## Quellen · ' + (topic.reviewed ?? reviewed), ...sourcesFor(topic, example).map(s => `- [${s.title}](${s.url})`));
  return parts.join('\n\n');
}
