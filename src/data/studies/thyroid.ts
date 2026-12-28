import type { Topic } from '../../types/study';
import { counts, estimates, pubmed } from './sources';

const trust = pubmed(28402245, 'Stott et al. · NEJM 2017, TRUST-Hauptstudie');
const fatigue = { title: 'Stuber et al. · 2020, Tabelle 2', url: 'https://academic.oup.com/biomedgerontology/article/75/9/e89/5861757' };
const method = 'Pittsburgh-Skala zur Ermüdbarkeit bei typischen Aktivitäten, 0 bis 50 Punkte. Die Schwellen wurden in dieser Studie nachträglich ausgewertet. Die Grafik zeigt den Zustand nach einem Jahr, nicht die Zahl der Menschen mit Besserung.';

export const hypothyroid: Topic = {
  id: 'unterfunktion', title: 'TSH erhöht', reviewed: '28.12.2026',
  note: 'Subklinische Hypothyreose bedeutet hier: TSH wiederholt erhöht, freies T4 normal. Die meisten hatten nur leicht erhöhte Werte. Kein Vergleich für eine manifeste Unterfunktion.',
  examples: [{
    design: 'trial', id: 'trust', name: 'Hilft Levothyroxin ab 65 gegen Ermüdbarkeit?', study: 'TRUST · Teilstudie',
    population: '230 selbstständig lebende Personen ab 65 Jahren in der Schweiz und Irland. TSH 4,60 bis 19,99 mIU/l, im Mittel 6,2. Freies T4 normal. Bereits vor Beginn war die Levothyroxin-Gruppe häufiger erschöpft.',
    control: 'Placebo', treatment: 'Levothyroxin', period: 'Nach einem Jahr', per: 100,
    source: fatigue, references: [trust],
    context: 'Nach Berücksichtigung der Ausgangswerte zeigte sich weder körperlich noch geistig ein gesicherter Unterschied.',
    caution: 'Die NNT beruht auf den unbereinigten Anteilen nach einem Jahr. Sie sagt nicht, wie viele Menschen sich durch Levothyroxin besser oder schlechter fühlen.',
    endpoints: [
      { id: 'koerperlich', label: 'Erhöhte körperliche Ermüdbarkeit', kind: 'event', values: counts([41, 111], [52, 119]), inconclusive: true,
        method: 'Mindestens 15 Punkte für körperliche Ermüdbarkeit. ' + method,
        interpretation: 'Vor Beginn: 33 von 111 mit Placebo, 55 von 119 mit Levothyroxin. Bereinigt kein Hinweis auf mehr Ermüdbarkeit (Odds Ratio 1,0).',
        uncertainty: 'Bereinigte Odds Ratio 1,0 (95-%-KI 0,5 bis 1,8). Primäre Auswertung als Skala: Unterschied 0,2 Punkte (95-%-KI −1,8 bis 2,1).' },
      { id: 'geistig', label: 'Erhöhte geistige Ermüdbarkeit', kind: 'event', values: counts([20, 111], [19, 119]), inconclusive: true,
        method: 'Mindestens 13 Punkte für geistige Ermüdbarkeit. ' + method,
        interpretation: 'Vor Beginn: 14 von 111 mit Placebo, 27 von 119 mit Levothyroxin. Auch nach Bereinigung kein gesicherter Vorteil.',
        uncertainty: 'Bereinigte Odds Ratio 0,6 (95-%-KI 0,3 bis 1,4). Primäre Auswertung als Skala: Unterschied −1,0 Punkte (95-%-KI −2,8 bis 0,8).' },
    ],
    followUp: [{
      title: 'Was zeigte die größere TRUST-Studie?',
      text: '737 Menschen ab 65 Jahren mit subklinischer Hypothyreose. Nach einem Jahr betrug der Unterschied auf Skalen von 0 bis 100 Punkten für Müdigkeit 0,4 (95-%-KI −2,1 bis 2,9) und für Beschwerden der Unterfunktion 0,0 (−2,0 bis 2,1). Als klinisch wichtig galten 9 Punkte. Aus Mittelwerten lässt sich keine NNT ableiten.',
      source: trust,
    }],
  }],
  guidance: [{ title: 'NICE NG145 · Subklinische Hypothyreose, Abschnitt 1.5', url: 'https://www.nice.org.uk/guidance/ng145/chapter/recommendations' }],
};

const kuma = { title: 'Miyauchi et al. · Thyroid 2023, Abb. 2, 3 und 5', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10354707/' };
const nodes = 'Bei anfänglicher Überwachung zählen neue Lymphknotenmetastasen und Rückfälle nach späterer Operation. Bei sofortiger Operation zählen Rückfälle in Lymphknoten. Die Anteile sind mit der Kaplan-Meier-Methode geschätzt.';

export const microcarcinoma: Topic = {
  id: 'mikrokarzinom', title: 'Mikrokarzinom', reviewed: '28.12.2026',
  note: 'Kleines papilläres Schilddrüsenkarzinom mit niedrigem Risiko. Aktive Überwachung bedeutet regelmäßige ärztliche Kontrollen mit Ultraschall. Die Eignung muss individuell fachärztlich geprüft werden.',
  examples: [
    {
      design: 'cohort', id: 'kuma', name: 'Papilläres Mikrokarzinom: überwachen oder sofort operieren?', study: 'Kuma Hospital · Japan',
      population: '5.646 Menschen ab 20 Jahren in Kobe mit papillärem Schilddrüsenkrebs bis 10 mm ohne relevante Ausbreitung über die Schilddrüse hinaus, ohne erkennbare Lymphknoten- oder Fernmetastasen. 3.222 wählten Überwachung, 2.424 die sofortige Operation.',
      control: 'Erst überwachen', treatment: 'Sofort operieren', period: 'In 10 Jahren', per: 1000,
      source: kuma, noNntReason: 'Die Gruppen wählten ihre Behandlung selbst. Die Ereignisse vor und nach einer Operation sind nicht identisch. Der Abstand ist kein nachgewiesener Operationseffekt.',
      context: 'Diagnosen von 1993 bis 2019 in einem spezialisierten Zentrum. Die Überwachung dauerte im Median 7,3 Jahre, die Nachsorge nach sofortiger Operation 11,9 Jahre. Niemand starb im beobachteten Zeitraum an Schilddrüsenkrebs.',
      caution: 'Zuletzt fehlte der weitere Verlauf bei 25,9 % bzw. 14,0 %. In der Gruppe mit früher Operation wurden bei 10,3 % vorbeugend seitliche Halslymphknoten entfernt. Die Ergebnisse sind nicht auf alle Schilddrüsentumoren übertragbar.',
      endpoints: [
        { id: 'knoten-10', label: 'Lymphknotenbefall oder Rückfall · 10 Jahre', kind: 'event', values: estimates(1.1, 0.4),
          method: nodes, uncertainty: 'Über den gesamten Verlauf: Hazard Ratio 0,42 (95-%-KI 0,20 bis 0,87) für sofortige Operation gegenüber anfänglicher Überwachung. Kein randomisierter Vergleich.' },
        { id: 'knoten-20', label: 'Lymphknotenbefall oder Rückfall · 20 Jahre', kind: 'event', values: estimates(1.7, 0.7),
          period: 'In 20 Jahren', method: nodes, uncertainty: 'Die meisten wurden kürzer als 20 Jahre beobachtet. Späte Schätzungen beruhen auf weniger Personen.' },
      ],
      followUp: [
        { title: 'Was passiert während der Überwachung?',
          text: 'Bei 124 von 3.222 wuchs der Tumor um mindestens 3 mm, bestätigt bei zwei Ultraschallterminen. Geschätzt 47 von 1.000 in zehn Jahren und 66 von 1.000 in 20 Jahren. Neue Lymphknotenmetastasen vor einer Operation: 10 bzw. 16 von 1.000. Die Grafik oben zählt zusätzlich Rückfälle nach späterer Operation.',
          source: kuma },
        { title: 'Wie oft wurde später operiert?',
          text: '394 von 3.222 (rund 12 von 100) wechselten über die gesamte Beobachtungszeit zur Operation. Nur bei 94 war Fortschreiten der Erkrankung der Grund. Das ist keine feste Zehnjahresquote.',
          source: kuma },
      ],
    },
    {
      design: 'trial', id: 'kim', name: 'Bei Operation: zusätzlich Lymphknoten entfernen?', study: 'Kim et al. · 2020',
      population: '164 Personen mit papillärem Schilddrüsenmikrokarzinom in Südkorea ohne klinisch erkennbaren Lymphknotenbefall. Alle waren für die Entfernung eines Schilddrüsenlappens vorgesehen.',
      control: 'Nur ein Lappen', treatment: 'Zusätzlich Lymphknoten', period: 'Bis zur letzten Kontrolle, im Mittel 73,4 Monate', per: 1000,
      source: pubmed(31664515, 'Kim et al. · randomisierte Studie, 2020'),
      references: [{ title: 'Kontrolle der Fallzahlen · Metaanalyse, Tabelle 1', url: 'https://onlinelibrary.wiley.com/doi/full/10.1111/ans.19210' }],
      context: 'Je 82 Personen wurden der Operation mit oder ohne vorsorgliche Entfernung zentraler Halslymphknoten auf der betroffenen Seite zugeteilt. In der Gruppe mit Lymphknotenentfernung wurde bei zehn Personen die Schilddrüse letztlich ganz entfernt.',
      caution: 'Die Studie vergleicht zwei Operationsumfänge. Sie beantwortet nicht, ob eine Operation besser ist als aktive Überwachung.',
      endpoints: [{
        id: 'rueckfall', label: 'Regionaler Rückfall', kind: 'event', values: counts([1, 82], [3, 82]), inconclusive: true,
        method: 'Anteile nach ursprünglicher Zuteilung bis zur letzten Kontrolle. Keine festen Fünfjahresrisiken.',
        uncertainty: 'Nur vier Rückfälle. Das rezidivfreie Überleben nach fünf Jahren unterschied sich nicht statistisch gesichert.',
        interpretation: 'Die rechnerische NNTH beruht auf nur vier Rückfällen. Sie belegt keinen Schaden durch den größeren Eingriff.',
      }],
    },
  ],
  guidance: [{ title: 'American Thyroid Association · Leitlinie 2025', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC13090833/' }],
};
