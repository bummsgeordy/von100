import type { Endpoint, Topic, Trial, Values } from '../../types/study';
import { counts, ema, estimates, harmUncertainty, pubmed, rates } from './sources';

const vertebra = 'Neuer Wirbelbruch im Röntgenbild';
const xray = 'Mindestens ein neuer Wirbelbruch im Röntgenbild. Er kann ohne Beschwerden bleiben.';
const clinical = 'Mindestens ein klinisch festgestellter Knochenbruch, nicht nur ein auffälliger Röntgenbefund.';
const cardio = 'In der EU ist Romosozumab nach Herzinfarkt oder Schlaganfall kontraindiziert.';
const archAnalysis = 'Bis zur Hauptauswertung nach im Median 33 Monaten, ab Jahr 2 beide mit Alendronat';
const fit = 'Die Zuteilung zu Alendronat oder Placebo erfolgte per Zufall, doppelblind. Das sind historische Studiengruppen, keine heutigen DVO-Risikoklassen.';
const lowBmd = pubmed(9875874, 'Cummings et al. · JAMA 1998, Tab. 2 und 3');
const subgroup = pubmed(21411557, 'Boonen et al. · JCEM 2011');
const infections = { title: 'Watts et al. · Osteoporosis International 2012, Tab. 3', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3249159/' };

function fracture(id: string, label: string, values: Values, method: string, uncertainty: string): Endpoint {
  return { id, label, values, kind: 'event', method, uncertainty };
}

export const bones: Topic = {
  id: 'knochen', title: 'Osteoporose',
  note: 'Das Ausgangsrisiko ist der Wert in der Vergleichsgruppe. Alter, Vorbrüche, Knochendichte und Zeitraum unterscheiden sich. Keine Rangfolge über Studien hinweg und keine persönliche Risikoprognose.',
  guidance: [
    { title: 'DVO · Osteoporose, Kapitel 9', url: 'https://leitlinien.dv-osteologie.org/kapitel/9-therapie/' },
    { title: 'Cochrane · Alendronat 2025', url: 'https://www.cochrane.org/evidence/CD001155_does-alendronate-help-prevent-fractures-caused-osteoporosis-postmenopausal-women' },
  ],
  examples: [
    {
      design: 'trial', id: 'fit-mit', name: 'Alendronat · mit Wirbelbruch', study: 'FIT · mit Vorbruch',
      population: '2.027 Frauen von 55 bis 81 Jahren mit niedriger Knochendichte am Schenkelhals und mindestens einem früheren Wirbelbruch.',
      control: 'Placebo', treatment: 'Alendronat', per: 1000, period: 'In 3 Jahren',
      context: fit,
      caution: 'Nicht auf Personen ohne Vorbruch übertragen. Die Studie erfasst seltene Langzeitrisiken nur eingeschränkt.',
      source: pubmed(8950879, 'Black et al. · Lancet 1996'),
      endpoints: [
        fracture('klinisch', 'Klinisch festgestellter Bruch', counts([183, 1005], [139, 1022]), clinical,
          'Sekundärer Endpunkt. Hazard Ratio 0,72 (95-%-KI 0,58 bis 0,90).'),
        fracture('wirbel', vertebra, counts([145, 965], [78, 981]), xray + ' 1.946 Frauen hatten Kontrollaufnahmen.',
          'Primärer Endpunkt. Relatives Risiko 0,53 (95-%-KI 0,41 bis 0,68).'),
        fracture('symptomatisch', 'Wirbelbruch mit Beschwerden', counts([50, 1005], [23, 1022]),
          'Neu gemeldete Beschwerden mit im Röntgenbild bestätigtem Wirbelbruch.', 'Hazard Ratio 0,45 (95-%-KI 0,27 bis 0,72).'),
      ],
    },
    {
      design: 'trial', id: 'fit-ohne', name: 'Alendronat · ohne Wirbelbruch', study: 'FIT · ohne Vorbruch',
      population: '4.432 Frauen im Alter von 54 bis 81 Jahren mit niedriger Knochendichte, aber ohne Wirbelbruch zu Beginn.',
      control: 'Placebo', treatment: 'Alendronat', per: 1000, period: 'Im Mittel 4,2 Jahre',
      context: fit + ' Die Untergruppen beruhen auf dem T-Wert am Schenkelhals: Je negativer er ist, desto niedriger ist die Knochendichte.',
      caution: 'Für klinische Brüche insgesamt war der Unterschied statistisch nicht gesichert. Die Auswertungen nach Knochendichte sind Teilgruppen derselben Studie, keine Behandlungsgrenzen.',
      source: lowBmd,
      endpoints: [
        { ...fracture('klinisch', 'Klinischer Bruch · alle', counts([312, 2218], [272, 2214]), clinical,
          'Primärer Endpunkt. Hazard Ratio 0,86 (95-%-KI 0,73 bis 1,01). Auch kein Unterschied ist mit den Daten vereinbar.'), inconclusive: true },
        { ...fracture('niedrig', 'Klinischer Bruch · T-Wert bis −2,5', rates(19.6, 13.1), 'Untergruppe mit der niedrigsten Knochendichte am Schenkelhals, T-Wert ≤ −2,5. ' + clinical,
          'Untergruppenanalyse. Hazard Ratio 0,64 (95-%-KI 0,50 bis 0,82). Die Grenzen sind wie in der Publikation gerundet.'),
          subgroup: 'Nur die Gruppe mit der niedrigsten Knochendichte am Schenkelhals.' },
        { ...fracture('mittel', 'Klinischer Bruch · T-Wert −2,5 bis −2,0', rates(12.3, 12.7), 'Mittlere Knochendichte der drei Untergruppen am Schenkelhals. ' + clinical,
          'Untergruppenanalyse. Hazard Ratio 1,03 (95-%-KI 0,77 bis 1,39). Gerundete Bereichsgrenzen. Kein eindeutiger Unterschied.'),
          subgroup: 'Nur die Gruppe mit mittlerer Knochendichte am Schenkelhals.', inconclusive: true },
        { ...fracture('hoeher', 'Klinischer Bruch · T-Wert −2,0 bis −1,6', rates(9.5, 10.9), 'Höchste Knochendichte der drei Untergruppen am Schenkelhals. ' + clinical,
          'Untergruppenanalyse. Hazard Ratio 1,14 (95-%-KI 0,82 bis 1,60). Gerundete Bereichsgrenzen. Kein Nachweis eines Schadens.'),
          subgroup: 'Nur die Gruppe mit der höchsten Knochendichte am Schenkelhals.', inconclusive: true },
        fracture('wirbel', vertebra, counts([78, 2077], [43, 2057]), xray + ' Gesamte Gruppe mit auswertbaren Aufnahmen.',
          'Relatives Risiko 0,56 (95-%-KI 0,39 bis 0,80). Das ist nicht der primäre Endpunkt.'),
      ],
    },
    {
      design: 'trial', id: 'horizon', name: 'Zoledronat · Frauen mit Osteoporose', study: 'HORIZON-PFT',
      population: '7.765 Frauen nach den Wechseljahren mit Osteoporose, im Mittel 73 Jahre alt.',
      control: 'Placebo', treatment: 'Zoledronat', per: 1000, period: 'In 3 Jahren',
      context: 'Doppelblind, zufällig zugeteilt: eine Infusion mit 5 mg Zoledronsäure oder Placebo zu Beginn, nach einem und nach zwei Jahren.',
      caution: 'Die Auswertung der Wirbelbrüche betraf nur Frauen ohne weitere Osteoporosemedikation. Hüftbrüche wurden in der Gesamtgruppe ausgewertet.',
      source: pubmed(17476007, 'Black et al. · NEJM 2007'),
      references: [ema('Aclasta')],
      endpoints: [
        { ...fracture('wirbel', vertebra, counts([310, 2853], [92, 2822]), xray, 'Relatives Risiko 0,30 (95-%-KI 0,24 bis 0,38).'),
          subgroup: 'Frauen ohne weitere Osteoporosemedikation mit auswertbaren Röntgenbildern.' },
        fracture('huefte', 'Hüftbruch', estimates(2.5, 1.4), 'Kumulatives Risiko eines Hüftbruchs in der Gesamtgruppe.',
          'Hazard Ratio 0,59 (95-%-KI 0,42 bis 0,83).'),
        {
          id: 'vorhofflimmern', label: 'Schwerwiegendes Vorhofflimmern', kind: 'harm', values: counts([20, 3852], [50, 3862]),
          method: 'Als schwerwiegend gemeldetes Vorhofflimmern: 20 Fälle mit Placebo, 50 mit Zoledronat. Nicht alle Herzrhythmusstörungen.',
          uncertainty: 'Sicherheitssignal in dieser Studie vor zentraler Nachprüfung (p < 0,001). Kein sicherer Beleg für einen ursächlichen Zusammenhang.',
        },
      ],
    },
    {
      design: 'trial', id: 'osteopenie', name: 'Zoledronat · Frauen mit Osteopenie ab 65', study: 'Reid · 2018',
      population: '2.000 Frauen ab 65 Jahren mit Osteopenie, also verminderter Knochendichte. T-Wert an Hüfte oder Schenkelhals zwischen −1,0 und −2,5. Durchschnittsalter 71 Jahre.',
      control: 'Placebo', treatment: 'Zoledronat', per: 1000, period: 'In 6 Jahren',
      context: 'Doppelblind, zufällig zugeteilt: vier Infusionen mit 5 mg Zoledronsäure oder Placebo im Abstand von jeweils 18 Monaten. Das geschätzte Risiko für einen Hüftbruch über zehn Jahre lag zu Beginn im Median bei 2,3 %.',
      caution: 'Das Studienintervall weicht von der jährlichen Gabe laut EU-Fachinformation für Osteoporose ab. Weder ein Hinweis zur Dosierung noch eine Behandlungsgrenze. Ein Vorteil für Hüftbrüche allein war nicht gesichert.',
      source: pubmed(30575489, 'Reid et al. · NEJM 2018, Tab. 2'),
      references: [ema('Aclasta')],
      endpoints: [
        fracture('fragilitaet', 'Bruch bei geringer Belastung', counts([190, 1000], [122, 1000]),
          'Wirbelbruch oder anderer Fragilitätsbruch. Gezählt sind die betroffenen Frauen, nicht die 227 bzw. 131 einzelnen Brüche.',
          'Primärer Endpunkt. Hazard Ratio 0,63 (95-%-KI 0,50 bis 0,79).'),
        fracture('klinisch', 'Bruch mit Beschwerden', counts([214, 1000], [163, 1000]),
          'Wirbelbruch mit Beschwerden oder ein Bruch außerhalb der Wirbelsäule. Nicht nur Brüche bei geringer Belastung.',
          'Sekundärer Endpunkt. Hazard Ratio 0,73 (95-%-KI 0,60 bis 0,90).'),
        fracture('andere', 'Fragilitätsbruch außerhalb der Wirbelsäule', counts([148, 1000], [101, 1000]),
          'Bruch bei geringer Belastung außerhalb der Wirbelsäule. Bestimmte Knochen, etwa an Fingern und Zehen, wurden nicht mitgezählt.',
          'Erkundende Auswertung. Hazard Ratio 0,66 (95-%-KI 0,51 bis 0,85).'),
      ],
    },
    {
      design: 'trial', id: 'zoledronat-maenner', name: 'Zoledronat · Männer mit Osteoporose', study: 'Boonen · 2012',
      population: '1.199 Männer von 50 bis 85 Jahren mit primärer Osteoporose oder Osteoporose bei einem Mangel an Geschlechtshormonen.',
      control: 'Placebo', treatment: 'Zoledronat', per: 1000, period: 'In 2 Jahren',
      context: 'Doppelblind, zufällig zugeteilt: 5 mg Zoledronsäure oder Placebo als Infusion zu Beginn und nach einem Jahr. Beide Gruppen bekamen Kalzium und Vitamin D.',
      caution: 'Weniger Wirbelbrüche im Röntgenbild bedeuten nicht automatisch weniger spürbare Brüche. Für den zweiten Endpunkt gab es nur 17 betroffene Männer.',
      source: pubmed(23113482, 'Boonen et al. · NEJM 2012, Abb. 2, Tab. 2 und Anhang S6B'),
      references: [ema('Aclasta')],
      endpoints: [
        fracture('wirbel', vertebra, counts([28, 574], [9, 553]), xray + ' Nur Männer mit auswertbaren Aufnahmen. Teils gab es nur eine Kontrollaufnahme nach einem Jahr.',
          'Primärer Endpunkt. Relatives Risiko 0,33 (95-%-KI 0,16 bis 0,70).'),
        { ...fracture('klinisch', 'Klinisch festgestellter Bruch', counts([11, 611], [6, 588]), clinical,
          'Wenige klinische Brüche. Kein statistisch gesicherter Unterschied.'), inconclusive: true },
        {
          id: 'fieber', label: 'Fieber', kind: 'harm', values: counts([23, 611], [143, 588]),
          method: 'Mindestens einmal gemeldetes Fieber während der Studie. Keine Angabe pro Infusion.',
          uncertainty: 'Unterschied zwischen den Studiengruppen (p < 0,001). ' + harmUncertainty,
        },
        {
          id: 'muskelschmerzen', label: 'Muskelschmerzen', kind: 'harm', values: counts([25, 611], [129, 588]),
          method: 'Mindestens einmal gemeldete Muskelschmerzen während der Studie.',
          uncertainty: 'Unterschied zwischen den Studiengruppen (p < 0,001). ' + harmUncertainty,
        },
      ],
    },
    {
      design: 'trial', id: 'freedom', name: 'Denosumab · mit Risikogruppen', study: 'FREEDOM',
      population: '7.868 Frauen von 60 bis 90 Jahren mit Osteoporose nach den Wechseljahren. T-Wert an Lendenwirbelsäule oder Hüfte unter −2,5, aber nicht unter −4,0.',
      control: 'Placebo', treatment: 'Denosumab', per: 1000, period: 'In 3 Jahren',
      context: 'Doppelblind, zufällig zugeteilt: 60 mg Denosumab oder Placebo alle sechs Monate. 60 Frauen eines Zentrums wurden wegen Problemen mit der Datenqualität ausgeschlossen. Die Risikogruppen wurden nachträglich ausgewertet und können sich überschneiden.',
      caution: 'Die Zahlen gelten für die Behandlung, nicht für die Zeit danach. Nach dem Absetzen drohen Wirbelbrüche. Eine Anschlussbehandlung muss rechtzeitig ärztlich geplant werden.',
      source: pubmed(19671655, 'Cummings et al. · NEJM 2009'),
      references: [subgroup, infections, ema('Prolia'),
        { title: 'Studienregister · FREEDOM', url: 'https://clinicaltrials.gov/study/NCT00089791?tab=results' }],
      endpoints: [
        fracture('wirbel', vertebra, counts([264, 3691], [86, 3702]), xray + ' Nur Frauen mit auswertbaren Aufnahmen.',
          'Relatives Risiko 0,32 (95-%-KI 0,26 bis 0,41).'),
        { ...fracture('vorbrueche', 'Wirbelbruch · erhöhtes Risiko durch Vorbrüche', rates(16.6, 7.5),
          'Mindestens zwei Wirbelbrüche oder mindestens ein mittelschwerer oder schwerer Wirbelbruch zu Beginn. ' + xray,
          'Nachträgliche Untergruppenanalyse (p < 0,001). Sie belegt keine stärkere relative Wirksamkeit bei höherem Risiko.'),
          subgroup: '759 Frauen mit mehreren oder mindestens einem mittelschweren bis schweren Wirbelbruch.', source: subgroup },
        fracture('huefte', 'Hüftbruch · alle', estimates(1.2, 0.7), 'Kumulatives Risiko eines Hüftbruchs in der Gesamtgruppe.',
          'Hazard Ratio 0,60 (95-%-KI 0,37 bis 0,97).'),
        { ...fracture('ab-75', 'Hüftbruch · ab 75 Jahren', estimates(2.3, 0.9),
          'Nur Frauen ab 75 Jahren. Kumulatives Risiko eines Hüftbruchs.',
          'Nachträgliche Untergruppenanalyse (p < 0,01). Nicht unabhängig von der Gesamtgruppe.'),
          subgroup: '2.471 Frauen ab 75 Jahren.', source: subgroup },
        { ...fracture('huefte-t-wert', 'Hüftbruch · T-Wert bis −2,5', estimates(2.8, 1.4),
          'Kumulatives Risiko eines Hüftbruchs bei einem T-Wert am Schenkelhals von höchstens −2,5.',
          'Nachträgliche Untergruppenanalyse (p = 0,02). Nicht unabhängig von der Gesamtgruppe.'),
          subgroup: '2.790 Frauen mit einem T-Wert am Schenkelhals von −2,5 oder niedriger.', source: subgroup },
        fracture('andere', 'Bruch außerhalb der Wirbelsäule', estimates(8, 6.5),
          'Kumulatives Risiko eines nicht vertebralen Bruchs. Darin können auch Hüftbrüche enthalten sein.',
          'Hazard Ratio 0,80 (95-%-KI 0,67 bis 0,95).'),
        {
          id: 'haut', label: 'Schwerwiegende Hautinfektion', kind: 'harm', values: counts([3, 3876], [15, 3886]),
          source: infections, method: 'Als schwerwiegend eingestufte Hautinfektionen in der Sicherheitsauswertung. Keine Aussage über alle Infektionen.',
          uncertainty: 'Wenige Ereignisse. Eine nachträgliche Detailanalyse, kein sicherer Kausalnachweis.',
        },
      ],
    },
    {
      design: 'trial', id: 'fpt', name: 'Teriparatid oder Placebo', study: 'Fracture Prevention Trial',
      population: '1.637 Frauen nach den Wechseljahren mit Osteoporose, im Mittel rund 70 Jahre alt. Rund neun von zehn hatten zu Beginn bereits einen Wirbelbruch.',
      control: 'Placebo', treatment: 'Teriparatid', per: 1000, period: 'Beobachtung im Median 21 Monate',
      context: 'Zufällige Zuteilung. Gezeigt werden 20 Mikrogramm Teriparatid täglich oder Placebo. Eine dritte Gruppe erhielt 40 Mikrogramm. Die Behandlungszeit betrug im Median 19 Monate.',
      caution: 'Die Studie wurde vorzeitig beendet. Nicht alle Teilnehmerinnen hatten auswertbare Kontrollaufnahmen. Ein Schutz vor Hüftbrüchen allein wurde nicht nachgewiesen.',
      source: pubmed(11346808, 'Neer et al. · NEJM 2001'),
      references: [
        { title: 'EMA · Forsteo, Fachinformation, Tabelle 1', url: 'https://www.ema.europa.eu/de/documents/product-information/forsteo-epar-product-information_de.pdf#page=8' },
        { title: 'EMA · Forsteo, Auswertung der Röntgenbilder', url: 'https://www.ema.europa.eu/en/documents/scientific-discussion/forsteo-epar-scientific-discussion_en.pdf#page=12' },
      ],
      endpoints: [
        fracture('wirbel', vertebra, counts([64, 448], [22, 444]), xray + ' Nur Frauen mit auswertbaren Aufnahmen.',
          'Relatives Risiko 0,35 (95-%-KI 0,22 bis 0,55).'),
        fracture('andere', 'Fragilitätsbruch außerhalb der Wirbelsäule', rates(5.5, 2.6),
          'Bruch bei geringer Belastung außerhalb der Wirbelsäule. Anteile für 544 Frauen mit Placebo und 541 mit Teriparatid laut europäischer Fachinformation.',
          'Relatives Risiko 0,47 (95-%-KI 0,25 bis 0,87).'),
      ],
    },
    {
      design: 'trial', id: 'vero', name: 'Teriparatid oder Risedronat', study: 'VERO',
      population: '1.360 Frauen nach den Wechseljahren mit mindestens zwei mittelschweren oder einem schweren Wirbelbruch und einem T-Wert von höchstens −1,5.',
      control: 'Risedronat', treatment: 'Teriparatid', per: 1000, period: 'In 2 Jahren',
      context: 'Zufällige Zuteilung, doppelblind: wöchentlich Risedronat (Bisphosphonat) oder täglich Teriparatid (knochenaufbauend). Je 680 Frauen wurden zugeteilt.',
      caution: 'Beide Gruppen erhielten ein wirksames Medikament. Der Unterschied beschreibt nicht den Nutzen gegenüber keiner Behandlung. Die Studie war auf Wirbelbrüche ausgelegt.',
      source: pubmed(29129436, 'Kendler et al. · Lancet 2018'),
      references: [ema('Forsteo'), { title: 'Studienregister · VERO, auswertbare Aufnahmen', url: 'https://clinicaltrials.gov/study/NCT01709110?tab=results' }],
      endpoints: [
        fracture('wirbel', vertebra, counts([64, 533], [28, 516]), xray + ' Nicht für alle lagen auswertbare Kontrollbilder vor.',
          'Primärer Endpunkt. Relatives Risiko 0,44 (95-%-KI 0,29 bis 0,68).'),
        fracture('klinisch', 'Klinisch festgestellter Bruch', estimates(9.8, 4.8),
          'Kumulativer Anteil mit klinischem Wirbelbruch oder anderem symptomatischem Bruch.',
          'Hazard Ratio 0,48 (95-%-KI 0,32 bis 0,74).'),
        { ...fracture('andere', 'Fragilitätsbruch außerhalb der Wirbelsäule', estimates(6.1, 4),
          'Bruch bei geringer Belastung außerhalb der Wirbelsäule.',
          'Hazard Ratio 0,66 (95-%-KI 0,39 bis 1,10). Der Unterschied ist statistisch unsicher.'), inconclusive: true },
      ],
    },
    {
      design: 'trial', id: 'active', name: 'Abaloparatid · EU-Auswertung', study: 'ACTIVE',
      population: '2.070 Frauen nach den Wechseljahren mit Osteoporose und erhöhtem Bruchrisiko in der europäischen Auswertung aller drei Gruppen.',
      control: 'Placebo', treatment: 'Abaloparatid', per: 1000, period: 'In 18 Monaten',
      context: 'Zufällige Zuteilung. Hier nur der doppelblinde Vergleich von täglich 80 Mikrogramm Abaloparatid mit Placebo. Die dritte Gruppe erhielt offen Teriparatid.',
      caution: 'Wegen Qualitätsmängeln an zwei Zentren berücksichtigte die EMA nur 2.070 der ursprünglich 2.463 Frauen. Die Zahlen weichen deshalb von der Erstpublikation ab. Nicht alle hatten Kontrollaufnahmen.',
      source: { title: 'EMA · Eladynos, Fachinformation, Abschnitt 4.8 und Tabellen 2 und 3', url: 'https://www.ema.europa.eu/en/documents/product-information/eladynos-epar-product-information_en.pdf#page=9' },
      references: [
        { title: 'EMA · Bewertungsbericht zu ACTIVE', url: 'https://www.ema.europa.eu/en/documents/assessment-report/eladynos-epar-public-assessment-report_en.pdf' },
        pubmed(27533157, 'Miller et al. · JAMA 2016, ursprüngliche Studiengruppe'),
      ],
      endpoints: [
        fracture('wirbel', vertebra, counts([25, 600], [3, 583]), xray + ' Nur Frauen mit auswertbaren Aufnahmen.',
          'Primärer Endpunkt. Absolute Abnahme um 3,7 Prozentpunkte (95-%-KI 2,0 bis 5,6).'),
        { ...fracture('andere', 'Bruch außerhalb der Wirbelsäule', estimates(3.6, 2.7),
          'Zeit bis zum ersten Bruch außerhalb der Wirbelsäule. Geschätzter Anteil einschließlich eines Monats Nachbeobachtung.',
          'Absolute Abnahme um 0,9 Prozentpunkte (95-%-KI −1,1 bis 2,9). Auch eine Zunahme ist möglich.'),
          period: 'In 19 Monaten', inconclusive: true },
        {
          id: 'tachykardie', label: 'Beschleunigter Herzschlag', kind: 'harm', values: rates(0.4, 1.6),
          method: 'Als Nebenwirkung gemeldete Tachykardie oder Sinustachykardie, nicht jede kurzfristige Erhöhung des Pulses.',
          uncertainty: harmUncertainty,
        },
      ],
    },
    {
      design: 'trial', id: 'frame', name: 'Romosozumab oder Placebo', study: 'FRAME',
      population: '7.180 Frauen nach den Wechseljahren mit Osteoporose. T-Wert an Hüfte oder Schenkelhals zwischen −2,5 und −3,5.',
      control: 'Placebo', treatment: 'Romosozumab', per: 1000, period: 'Im ersten Jahr',
      context: 'Zufällige Zuteilung: im ersten Jahr monatlich 210 mg Romosozumab oder Placebo. Im zweiten Jahr erhielten beide Gruppen Denosumab. Hier ist nur das erste Jahr dargestellt.',
      caution: 'Anderes Ausgangsrisiko als bei ARCH. Die Ergebnisse lassen sich nicht mit dem Vergleich gegen Alendronat verrechnen. ' + cardio,
      source: pubmed(27641143, 'Cosman et al. · NEJM 2016, Abb. 2'),
      references: [ema('Evenity')],
      endpoints: [
        fracture('wirbel', vertebra, counts([59, 3322], [16, 3321]), xray + ' Nur Frauen mit auswertbaren Aufnahmen.',
          'Einer der beiden primären Endpunkte. Relatives Risiko 0,27 (95-%-KI 0,16 bis 0,47).'),
        fracture('klinisch', 'Klinisch festgestellter Bruch', counts([90, 3591], [58, 3589]),
          'Wirbelbruch mit Beschwerden oder ein Bruch außerhalb der Wirbelsäule.',
          'Sekundärer Endpunkt. Hazard Ratio 0,64 (95-%-KI 0,46 bis 0,89).'),
        { ...fracture('andere', 'Bruch außerhalb der Wirbelsäule', counts([75, 3591], [56, 3589]),
          'Bruch außerhalb der Wirbelsäule, bereits bei den klinischen Brüchen enthalten.',
          'Sekundärer Endpunkt (p = 0,10). Kein gesicherter Unterschied.'), inconclusive: true },
      ],
    },
    {
      design: 'trial', id: 'arch', name: 'Romosozumab, dann Alendronat', study: 'ARCH',
      population: '4.093 Frauen nach den Wechseljahren mit Osteoporose und einem früheren Bruch bei geringer Belastung.',
      control: 'Alendronat', treatment: 'Romosozumab', per: 1000, period: 'In 2 Jahren, ab Jahr 2 beide mit Alendronat',
      context: 'Zufällige Zuteilung: im ersten Jahr verblindet Alendronat oder Romosozumab. Danach erhielten beide Gruppen offen Alendronat.',
      caution: 'Die Bruchzahlen betreffen die gesamte Behandlungsfolge, die Herz-Kreislauf-Zahlen nur das erste Jahr. ' + cardio,
      source: pubmed(28892457, 'Saag et al. · NEJM 2017'),
      references: [ema('Evenity'), {
        title: 'EMA · Evenity, Fachinformation, Tabelle 1',
        url: 'https://www.ema.europa.eu/en/documents/product-information/evenity-epar-product-information_en.pdf#page=9',
      }],
      endpoints: [
        fracture('wirbel', vertebra, estimates(11.9, 6.2),
          xray + ' Die Publikation ergänzt fehlende Befunde nach 24 Monaten statistisch. Die EU-Fachinformation berichtet für eine kleinere Auswertungsgruppe 8,0 % mit Alendronat und 4,1 % nach Romosozumab. Das ist keine zweite Studie.',
          'Einer der beiden primären Endpunkte. Relatives Risiko 0,52 (95-%-KI 0,40 bis 0,66).'),
        { ...fracture('klinisch', 'Klinisch festgestellter Bruch', counts([266, 2047], [198, 2046]),
          'Wirbelbruch mit Beschwerden oder ein Bruch außerhalb der Wirbelsäule bis zur Hauptauswertung. Die Beobachtungszeit war nicht bei allen Frauen gleich.',
          'Einer der beiden primären Endpunkte. Hazard Ratio 0,73 (95-%-KI 0,61 bis 0,88).'), period: archAnalysis },
        { ...fracture('huefte', 'Hüftbruch', counts([66, 2047], [41, 2046]),
          'Mindestens ein Hüftbruch bis zur Hauptauswertung. Die Beobachtungszeit war nicht bei allen Frauen gleich.',
          'Sekundärer Endpunkt. Hazard Ratio 0,62 (95-%-KI 0,42 bis 0,92).'), period: archAnalysis },
        {
          id: 'herz', label: 'Schwerwiegendes Herz-Kreislauf-Ereignis', kind: 'harm',
          period: 'Im ersten Jahr', values: counts([38, 2014], [50, 2040]), inconclusive: true,
          method: 'Unabhängig bestätigte, schwerwiegende kardiovaskuläre Ereignisse in der Sicherheitsgruppe. Diese Definition ist weiter als der kombinierte Endpunkt aus Herzinfarkt, Schlaganfall und kardiovaskulärem Tod.',
          uncertainty: 'Odds Ratio 1,31 (95-%-KI 0,85 bis 2,00). Sicherheitssignal mit statistischer Unsicherheit.',
        },
      ],
    },
  ],
};

const trials = bones.examples.filter((example): example is Trial => example.design === 'trial');
export const boneGroups = Array.from(new Set(trials.map(trial => trial.treatment)), title => ({
  title, examples: trials.filter(trial => trial.treatment === title),
}));
