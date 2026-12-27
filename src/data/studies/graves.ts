import type { Endpoint, Topic } from '../../types/study';
import { counts, estimates, pubmed, rates } from './sources';

const mild = { title: 'Osman et al. · milde Verläufe, Kongressabstract 2025', url: 'https://www.endocrine-abstracts.org/ea/0109/ea0109oc4.3' };

function relapse(months: number, stopped: number, continued: number): Endpoint {
  return {
    id: 'rueckfall-' + months, label: 'Erneute Überfunktion · ' + months + ' Monate', kind: 'event',
    period: 'In ' + months + ' Monaten nach der Zuteilung', values: estimates(stopped, continued),
    method: 'Geschätzte kumulative Rückfallhäufigkeit. Ausgewertet wurden 90 Personen nach Absetzen und 83 nach Weiterbehandlung. Die Zeitpunkte beziehen sich auf dieselbe Gruppe.',
    uncertainty: 'Über den gesamten Studienverlauf: Hazard Ratio 0,27 (95-%-KI 0,12 bis 0,62). Elf Personen wurden nach der Zuteilung ausgeschlossen. Die Nachbeobachtungszeit war unterschiedlich lang.',
  };
}

export const graves: Topic = {
  id: 'basedow', title: 'Morbus Basedow',
  note: 'Bei manifester Überfunktion empfiehlt die europäische Leitlinie eine Behandlung. Für Thiamazol oder Carbimazol gegen bloßes Abwarten bei Erstdiagnose fehlt hier ein belastbarer direkter Vergleich. Abwarten ist keine gleichwertige Alternative.',
  guidance: [
    { title: 'Europäische Schilddrüsengesellschaft · Leitlinie 2018, Empfehlungen 5 und 8 bis 11', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6140607/' },
    { title: 'BfArM · Thiamazol und Carbimazol: Schwangerschaft und Pankreatitis', url: 'https://www.bfarm.de/SharedDocs/Risikoinformationen/Pharmakovigilanz/DE/RHB/2019/rhb-carbimazol_thiamazol.html?nn=591002' },
  ],
  examples: [
    {
      design: 'observation', id: 'verlauf', name: 'Verlauf ohne Thyreostatika', study: 'Historische Beobachtung · 1988',
      population: '26 Menschen mit einer Überfunktion bei Morbus Basedow erhielten anfangs ausschließlich Propranolol, einen Betablocker, für 1 bis 21 Monate.',
      result: '8 von 26 erreichten normale Laborwerte, die nach Absetzen von Propranolol 30 bis 48 Monate anhielten.',
      followUp: 'Die anderen 18 wurden wegen ausbleibender Besserung oder eines Rückfalls konventionell behandelt. Die Nachbeobachtung dauerte bis zu fünf Jahre.',
      context: 'Das war keine unbehandelte Kontrollgruppe. Es gab weder Zufallszuteilung noch einen einheitlichen Messzeitpunkt. Aus 8 von 26 lässt sich keine allgemeine Chance auf Spontanheilung ableiten.',
      caution: 'Keine Differenz zu einer Medikamentengruppe berechenbar. Eine unbehandelte Überfunktion kann unter anderem Vorhofflimmern und Knochenbrüche begünstigen.',
      source: pubmed(3417846, 'Codaccioni et al. · JCEM 1988'),
      references: [
        { title: 'BMJ Clinical Evidence · Vergleich mit Placebo', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2907936/' },
        mild,
      ],
    },
    {
      design: 'observation', id: 'milder-verlauf', name: 'Beobachtung bei milder Erkrankung', study: 'Kongressbericht · 2025',
      population: '87 Personen mit mildem Morbus Basedow in zwei britischen Zentren. Menschen mit Augenbeteiligung oder Unverträglichkeit der Medikamente waren ausgeschlossen.',
      result: 'Bei 15 von 87 wurde eine spontane Besserung beobachtet, die ohne Behandlung zwölf Monate anhielt.',
      followUp: 'Die 87 Personen waren keine einheitlich unbehandelte Gruppe. Ein Teil wurde medikamentös behandelt. Für 20 Personen fehlte ein auswertbares Ergebnis nach Behandlung.',
      context: 'Enge Auswahl: TSH ≤ 0,05 mU/l, fT4 < 30 pmol/l, fT3 < 9 pmol/l und TSH-Rezeptor-Antikörper von 1,8 bis 5,0 IU/l. Die Definition verlangt keine erhöhten freien Hormonwerte.',
      caution: 'Nur als Kongressbeitrag veröffentlicht. Keine zufällige Zuteilung. Die 15 von 87 sind keine Erfolgsquote für Abwarten bei manifester Überfunktion.',
      source: mild,
    },
    {
      design: 'trial', id: 'thiamazol-beginn', name: 'Thiamazol · Behandlungsbeginn', study: 'Nakamura · 2007',
      population: 'Menschen mit neu diagnostiziertem Morbus Basedow an vier japanischen Kliniken. Laborwerte und Nebenwirkungen wurden in unterschiedlich großen Gruppen ausgewertet.',
      control: 'Thiamazol 15 mg', treatment: 'Thiamazol 30 mg', period: 'Nach 12 Wochen', per: 100,
      context: 'Zufällige Zuteilung. Gezeigt werden zwei tägliche Thiamazol-Dosen, kein Vergleich mit Abwarten. Die dritte Gruppe erhielt Propylthiouracil.',
      caution: 'Ein normaler Laborwert unter Therapie ist keine dauerhafte Heilung. Bei der höheren Dosis traten mehr Nebenwirkungen auf. Keine Anleitung zur Dosiswahl.',
      source: pubmed(17389704, 'Nakamura et al. · JCEM 2007'),
      references: [{ title: 'American Thyroid Association · Tabellen 1 und 2, S. 5', url: 'https://www.thyroid.org/wp-content/uploads/publications/clinthy/clinthy_v192.pdf#page=5' }],
      endpoints: [{
        id: 'ft4', label: 'Schilddrüsenhormon fT4 im Normbereich', kind: 'goal', values: counts([94, 109], [82, 85]),
        method: 'Anteil mit normalem freiem Thyroxin (fT4). Nicht der Anteil ohne Symptome, ohne Rückfall oder ohne Therapie.',
        uncertainty: 'Unterschied über alle Schweregrade (p = 0,023). Bei einem fT4 unter 7 ng/dl zu Beginn zeigte sich kein klarer Gruppenunterschied.',
      }, {
        id: 'nebenwirkungen', label: 'Mindestens eine Nebenwirkung', kind: 'harm',
        period: 'In den ersten 12 Wochen', values: counts([19, 137], [39, 130]),
        method: 'Nebenwirkungen in der Sicherheitsauswertung (Tabelle 3), darunter Hautreaktionen und erhöhte Leberwerte.',
        uncertainty: 'Unterschied zwischen den beiden Dosisgruppen (p = 0,001). Seltene schwere Ereignisse lassen sich damit nicht zuverlässig einschätzen.',
      }, {
        id: 'haut', label: 'Hautausschlag oder Nesselsucht', kind: 'harm',
        period: 'In den ersten 12 Wochen', values: counts([9, 137], [29, 130]),
        method: 'Hautreaktionen in der Sicherheitsauswertung (Tabelle 3). Bereits bei den Nebenwirkungen insgesamt mitgezählt.',
        uncertainty: 'Unterschied zwischen den Dosisgruppen (p < 0,001). Die Angaben sind nicht auf Carbimazol-Dosen übertragbar.',
      }],
    },
    {
      design: 'trial', id: 'thiamazol-fortsetzen', name: 'Thiamazol · fortsetzen oder absetzen', study: 'Lertwattanarak · 2022',
      population: '184 Personen nach mindestens einem Jahr Thiamazol, davon mindestens sechs Monate stabil unter 2,5 bis 5 mg täglich. Zuvor keine Nebenwirkungen unter Thiamazol und keine schwere aktive Augenbeteiligung.',
      control: 'Absetzen', treatment: 'Weiter mit Thiamazol', period: 'In 36 Monaten nach der Zuteilung', per: 100,
      context: 'Je 92 Personen wurden zufällig dem Absetzen oder der Weiterbehandlung mit der bisherigen niedrigen Dosis zugeteilt. Sie hatten bereits normale Schilddrüsenwerte.',
      caution: 'Hier geht es um Rückfälle nach erfolgreicher Vorbehandlung. Das Ergebnis gilt nicht für Abwarten bei Erstdiagnose und belegt keine Heilung nach späterem Absetzen.',
      source: { title: 'Lertwattanarak et al. · Int J Endocrinol 2022, Tab. 2', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9578883/' },
      endpoints: [relapse(36, 41.2, 11), relapse(12, 18.4, 6.8), relapse(24, 35, 11)],
    },
    {
      design: 'trial', id: 'carbimazol', name: 'Carbimazol · Dauer der Behandlung', study: 'Maugendre · 1999',
      population: '134 Menschen mit Morbus Basedow. 62 erhielten 18 Monate und 72 erhielten 42 Monate Carbimazol in sinkender Dosis.',
      control: '18 Monate Carbimazol', treatment: '42 Monate Carbimazol', period: 'In 2 Jahren nach dem jeweiligen Absetzen', per: 100,
      context: 'Zufällige Zuteilung zu zwei Behandlungsdauern. Beide Gruppen wurden behandelt. Der Zeitraum der Rückfallbeobachtung begann zu unterschiedlichen Zeitpunkten.',
      caution: 'Ein Vorteil der längeren Behandlung ist nicht gesichert. Das ist weder ein Vergleich mit dem Spontanverlauf noch mit Thiamazol.',
      source: pubmed(10341866, 'Maugendre et al. · Clin Endocrinol 1999'),
      endpoints: [{
        id: 'rueckfall', label: 'Rückfall nach Carbimazol', kind: 'event', values: rates(36, 29), inconclusive: true,
        method: 'Klinischer Rückfall innerhalb von zwei Jahren nach Ende der Behandlung.',
        uncertainty: 'Kleine ältere Studie. Der Unterschied war nicht statistisch signifikant. Das beweist auch keine Gleichwertigkeit.',
      }],
    },
    {
      design: 'observation', id: 'agranulozytose', name: 'Thiamazol · seltene Blutbildveränderung', study: 'Japanische Kohorte · 2024',
      population: '18.259 Menschen mit Morbus Basedow unter Thiamazol in einer japanischen Klinik, nach Ausschluss früher Beobachtungsabbrüche. Unterschiedliche Behandlungsdauer, im Median 665 Tage.',
      result: '42 von 18.259 entwickelten eine Agranulozytose. Dabei fehlen fast alle Abwehrzellen einer bestimmten Art.',
      followUp: '39 dieser 42 Fälle traten in den ersten 90 Tagen auf. Bei einer Anfangsdosis von 10 mg pro Tag waren es 2 von 1.579, bei 30 mg pro Tag 10 von 2.117 Personen.',
      context: 'Beobachtungsstudie ohne zufällige Dosiszuteilung. Keine feste Jahresrate und keine unbehandelte Vergleichsgruppe.',
      caution: 'Die Zahlen gelten nur für Thiamazol. Eine Agranulozytose kann zu lebensbedrohlichen Infektionen führen.',
      source: pubmed(38710619, 'Yoshimura Noh et al. · Endocrine Journal 2024, Tab. 3'),
    },
  ],
};
