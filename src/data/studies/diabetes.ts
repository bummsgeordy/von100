import type { Topic } from '../../types/study';
import { counts, ema, pubmed, rates } from './sources';

const safetySource = {
  title: 'DailyMed · TN-10, Tabelle 2 (US-Fachinformation)',
  url: 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=e8a39a5f-139c-4510-9777-71cbb00138fa',
};
const longTerm = { title: 'Lledó-Delgado et al. · JCI 2024, Abb. 1A', url: 'https://www.jci.org/articles/view/177492' };
const assessment = { title: 'G-BA · Beschluss vom 06.08.2026', url: 'https://www.g-ba.de/beschluesse/7951/' };

const safety = {
  kind: 'harm',
  period: 'Während der Behandlung und bis 28 Tage nach der letzten Infusion',
  source: safetySource,
  method: 'Nebenwirkungen in TN-10, zusammengefasste Begriffe der US-Fachinformation. Placebo: 32, Teplizumab: 44 Personen. Für die Anwendung in der EU gilt die europäische Fachinformation.',
} as const;

export const diabetes: Topic = {
  id: 'typ1', title: 'Typ-1-Diabetes',
  note: 'Stadium 2 ist bereits Typ-1-Diabetes. Hier geht es um die Zeit bis zur klinischen Diagnose im Stadium 3, nicht um eine Heilung.',
  examples: [{
    design: 'trial', id: 'tn10', name: 'Teplizumab bei Stadium 2', study: 'TrialNet TN-10',
    population: '76 Angehörige von Menschen mit Typ-1-Diabetes, ab 8 Jahren. Sie hatten mindestens zwei Inselautoantikörper und auffällige Zuckerwerte, aber noch keinen klinisch manifesten Diabetes.',
    control: 'Placebo', treatment: 'Teplizumab', period: 'Im ersten Jahr', per: 100,
    context: 'Eine Infusion täglich an 14 Tagen oder Placebo, zufällig zugeteilt und verblindet. Die kleine Studie spricht für eine Verzögerung, nicht für dauerhafte Prävention. Die Wirkung bei Menschen ohne betroffene Verwandte bleibt unsicher.',
    caution: 'Auch schwere Infektionen, die Reaktivierung von Viren und eine starke Entzündungsreaktion (Zytokinfreisetzungssyndrom) sind möglich. Die Lebensqualität wurde in TN-10 nicht erhoben.',
    source: pubmed(31180194, 'Herold et al. · NEJM 2019'),
    references: [
      longTerm, assessment,
      { title: 'IQWiG · TN-10, Beobachtungszeiten, Tabelle 10', url: 'https://www.iqwig.de/download/a26-11_teplizumab_nutzenbewertung-35a-sgb-v_v1-0.pdf#page=40' },
      safetySource,
    ],
    followUp: [
      {
        title: 'Wann erreichte die Hälfte Stadium 3?',
        text: 'Nach geschätzt 27,3 Monaten mit Placebo und 52,2 Monaten mit Teplizumab. Diese Gruppenmediane aus der längeren Nachbeobachtung sagen nicht voraus, wie viel Zeit eine einzelne Person gewinnt.',
        source: longTerm,
      },
      {
        title: 'Schwere unerwünschte Ereignisse',
        text: '3 von 32 mit Placebo und 26 von 44 mit Teplizumab hatten mindestens ein Ereignis ab Schweregrad 3, darunter auch auffällige Laborwerte. Die Beobachtung dauerte unterschiedlich lang: im Median 17,8 bzw. 27,5 Monate. Kein Vergleich über einen festen Zeitraum. „Schwer“ beschreibt die Ausprägung und ist nicht gleichbedeutend mit einer Krankenhauseinweisung.',
        source: assessment,
      },
    ],
    endpoints: [
      {
        id: 'stadium-3', label: 'Übergang in Stadium 3', kind: 'event', values: counts([14, 32], [3, 44]),
        method: 'Zeitlich begrenzte Auswertung des ersten Jahres, nicht der gesamte Studienverlauf. Der primäre Endpunkt war die Zeit bis zur Diagnose im Stadium 3.',
        uncertainty: 'Im ersten Jahr: unadjustierte Hazard Ratio 0,13 (95-%-KI 0,05 bis 0,34). In der Nachbeobachtung von 2024 (Median 80,46 Monate) lagen die 95-%-KI der medianen Zeit bei 9,5 bis 48,4 bzw. 30,5 bis 86,7 Monaten. Der G-BA sieht 2026 einen Anhaltspunkt für einen Zusatznutzen, dessen Ausmaß nicht bezifferbar ist.',
      },
      {
        ...safety, id: 'lymphopenie', label: 'Weniger Abwehrzellen (Lymphopenie)', values: rates(6, 73),
        uncertainty: 'Laborbefund: Eine niedrige Zahl von Lymphozyten ist nicht dasselbe wie eine Infektion. Kleine Gruppen, wenige Wochen Beobachtung.',
      },
      {
        ...safety, id: 'ausschlag', label: 'Hautausschlag', values: rates(0, 36),
        uncertainty: 'Bei nur 32 Personen mit Placebo und 44 mit Teplizumab sind die Häufigkeiten ungenau.',
      },
    ],
  }],
  guidance: [ema('Teizeild')],
};
