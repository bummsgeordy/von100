import type { EventDirection, RiskComparison, RiskScenario, RiskSource } from '../types/risk';
import { inputNnt, nntText, riskNote } from './nnt';
import {
  clinicalText, differenceText, formatCount, formatNaturalFrequency,
  percentagePoints, relativeText, validateComparison, validateScenario,
} from './riskMath';

export const disclaimer = 'von100 ist ein Hobbyprojekt nach bestem Wissen und Gewissen. Keine ärztliche Beratung. Diese Seite darf keine Therapieentscheidung begründen. Jede Entscheidung muss individuell ärztlich geprüft werden.';
export const teachBack = 'Damit ich weiß, ob ich es gut erklärt habe: Wie würden Sie den Unterschied in eigenen Worten beschreiben?';
export const preferenceQuestion = 'Welche der möglichen Folgen ist für Sie besonders wichtig?';
export const clinicalCaveat = 'Anzahl der Behandelten für einen zusätzlichen Nutzen (NNTB) oder Schaden (NNTH) gegenüber der Vergleichsgruppe. Das sind aufgerundete Schätzwerte für diesen Zeitraum. Sie setzen eine ursächliche Wirkung voraus.';
export const noBalance = 'Beide Ereignisse können dieselbe Person betreffen und unterschiedlich schwer wiegen. Die Unterschiede lassen sich nicht gegeneinander aufrechnen.';

export function directionLabel(direction: EventDirection) {
  return direction === 'wanted' ? 'Mehr ist günstiger' : 'Weniger ist günstiger';
}

export function buildPlainLanguageText(s: RiskScenario) {
  const { metrics: m } = validateScenario(s);
  if (!m) return '';
  const count = formatCount(m.denominator);
  const a = formatCount(m.baseline);
  const b = formatCount(m.intervention);
  if (s.tone === 'kurz') return `${s.baselineLabel}: ${a} von ${count}. ${s.interventionLabel}: ${b} von ${count}.`;
  if (s.tone === 'gespraech') {
    return `Stellen Sie sich zwei Gruppen mit je ${count} Menschen vor. In der ersten Gruppe tritt das Ereignis bei ${m.baseline === 1 ? 'einer Person' : `${a} Personen`} auf, in der zweiten bei ${m.intervention === 1 ? 'einer Person' : `${b} Personen`}.`;
  }
  const first = s.baselineLabel === 'Ohne Behandlung' ? s.baselineLabel : `In der Gruppe „${s.baselineLabel}“`;
  const second = s.interventionLabel === 'Mit Behandlung' ? s.interventionLabel : `In der Gruppe „${s.interventionLabel}“`;
  return `${first} tritt das Ereignis bei ${a} von ${count} Personen auf. ${second} ${m.intervention === 1 ? 'ist' : 'sind'} es ${b} von ${count}.`;
}

// Escape free text so pasted Markdown cannot add a remote image or HTML.
function escapeText(value: string) {
  return value.trim().replace(/\s+/g, ' ').replace(/[\\`*_{}[\]()<>#!|~]/g, '\\$&');
}

export function sourceDetail(source: RiskSource) {
  return source.note.trim() || (source.example ? '' : 'Zur Unsicherheit wurde nichts angegeben.');
}

// Only link a standalone HTTPS address. A citation or a malformed URL remains plain text.
export function sourceURL(title: string) {
  const text = title.trim();
  if (!/^https:\/\/[^\s<>]+$/i.test(text)) return null;
  try {
    const url = new URL(text);
    return url.username || url.password ? null : url.href;
  } catch {
    return null;
  }
}

function header(d: RiskScenario | RiskComparison) {
  const note = sourceDetail(d.source);
  const url = sourceURL(d.source.title);
  return [
    `**Personengruppe:** ${escapeText(d.targetGroup)}  `,
    `**Zeitraum:** ${escapeText(d.timeframe)}  `,
    `**Quelle:** ${url ? '<' + url + '>' : escapeText(d.source.title)}`,
    ...(note ? [`\n${escapeText(note)}`] : []),
  ].join('\n');
}

function group(label: string, value: number, denominator: RiskScenario['denominator']) {
  return `- ${escapeText(label)}: ${formatNaturalFrequency(value, denominator)} mit Ereignis, ${formatCount(denominator - value)} ohne.`;
}

export function buildMarkdownExport(s: RiskScenario) {
  const { metrics: m } = validateScenario(s);
  if (!m) return '';
  return [
    `# ${escapeText(s.event)}`, header(s), directionLabel(s.direction) + '.',
    [group(s.baselineLabel, m.baseline, m.denominator),
      group(s.interventionLabel, m.intervention, m.denominator),
      `- Absoluter Unterschied: ${differenceText(m.absoluteDifference)} je ${formatCount(m.denominator)} (${percentagePoints(m)}).`,
    ].join('\n'),
    escapeText(buildPlainLanguageText(s)),
    nntText(inputNnt(s, m, s.interventionLabel)).split('\n\n').map(escapeText).join('\n\n'),
    ...(s.showRelativeRisk ? [`Relatives Risiko: ${relativeText(m)}`] : []),
    teachBack, disclaimer,
  ].join('\n\n');
}

export function buildComparisonExport(c: RiskComparison) {
  const { results } = validateComparison(c);
  if (!results) return '';
  const rows = results.map(row => {
    const base = row.options[0]!.metrics.baseline;
    return [
      `## ${escapeText(row.event)}\n\n${directionLabel(row.direction)}.\n`,
      group(c.baselineLabel, base, c.denominator),
      ...row.options.map(({ name, metrics: m }) => {
        const clinical = c.showClinical && (clinicalText(m) ?? 'Keine endliche NNT');
        return group(name, m.intervention, c.denominator) +
          ` ${differenceText(m.absoluteDifference)} je ${formatCount(c.denominator)}.` +
          (clinical ? ` ${clinical}` : '');
      }),
    ].join('\n');
  });
  return ['# Optionen im Vergleich', header(c), ...rows, noBalance,
    ...(c.showClinical ? [clinicalCaveat, riskNote] : []), preferenceQuestion, disclaimer].join('\n\n');
}
