import type { StudyExample, Topic } from '../../types/study';
import { bones } from './bones';
import { diabetes } from './diabetes';
import { graves } from './graves';
import { pubmed } from './sources';
import { weight } from './weight';

export const topics = [diabetes, bones, weight, graves];
export const reviewed = '27.12.2026';

export const proposals = [
  {
    title: 'Gewicht nach Therapieänderung',
    question: 'Wie viele halten ihr Gewicht nach Fortführen, Dosisreduktion oder Absetzen? Wer die erste Phase nicht vertragen hat, fehlt in solchen Vergleichen oft.',
    sources: [pubmed(42119587, 'SURMOUNT-MAINTAIN · 2026'), pubmed(33755728, 'STEP 4 · 2021')],
  },
  {
    title: 'Nach Denosumab',
    question: 'Wie häufig sind Wirbelbrüche je nach Vorbehandlungsdauer und Anschlussbehandlung? Änderungen der Knochendichte getrennt von tatsächlichen Brüchen auswerten.',
    sources: [
      pubmed(36088628, 'Wirbelbrüche nach Absetzen · 2022'),
      pubmed(39527056, 'Anschluss mit Zoledronat · 2024'),
      pubmed(43140950, 'Systematische Übersicht · 2026'),
    ],
  },
  {
    title: 'Leichte Schilddrüsenunterfunktion',
    question: 'Hilft Levothyroxin ab 65 Jahren bei Müdigkeit und anderen Beschwerden, wenn nur das TSH erhöht ist? Symptomskalen nicht in erfundene Personenzahlen übersetzen.',
    sources: [pubmed(28402245, 'TRUST · 2017')],
  },
  {
    title: 'Milder primärer Hyperparathyreoidismus',
    question: 'Wie unterscheiden sich Operation und Beobachtung über zehn Jahre bei Knochenbrüchen und Nierensteinen? Ereignisse und betroffene Personen getrennt zählen.',
    sources: [pubmed(35436153, 'SIPH · 2022')],
  },
  {
    title: 'Papilläres Schilddrüsenmikrokarzinom',
    question: 'Wie oft wächst ein Niedrigrisiko-Tumor bei aktiver Überwachung? Wie häufig werden spätere Eingriffe nötig? Die Auswahl der beobachteten Personen berücksichtigen.',
    sources: [pubmed(37166389, 'Kuma Hospital · 2023')],
  },
];

export function resolveStudy(params: URLSearchParams) {
  const subject = params.get('thema');
  const id = params.get('beispiel');
  const outcome = params.get('ziel');
  const topic = topics.find(item => item.id === subject) ?? diabetes;
  const example = topic.examples.find(item => item.id === id) ?? topic.examples[0];
  const endpoint = example.design === 'trial'
    ? example.endpoints.find(item => item.id === outcome) ?? example.endpoints[0] : undefined;
  const invalid = ['thema', 'beispiel', 'ziel'].some(key => params.getAll(key).length > 1)
    || (subject !== null && subject !== topic.id) || (id !== null && id !== example.id)
    || (outcome !== null && outcome !== endpoint?.id);
  return { topic, example, endpoint, invalid };
}

export function studyParams(topic: Topic, example: StudyExample = topic.examples[0], preferred?: string) {
  const params = new URLSearchParams({ thema: topic.id, beispiel: example.id });
  if (example.design === 'trial') {
    const endpoint = example.endpoints.find(item => item.id === preferred) ?? example.endpoints[0];
    params.set('ziel', endpoint.id);
  }
  return params;
}
