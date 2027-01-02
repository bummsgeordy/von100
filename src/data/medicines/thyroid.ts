import { pubmed } from '../studies/sources';
import { doi, observed, type Medicine } from './shared';

const warning = 'Bei Fieber, Halsschmerzen oder Entzündungen im Mund das Mittel sofort absetzen und unverzüglich ärztlich das Blutbild prüfen lassen. Es kann ein gefährlicher Mangel an Abwehrzellen vorliegen (Agranulozytose).';
const eta = {
  title: 'Europäische Schilddrüsengesellschaft · Warnzeichen und Blutbild',
  url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6140607/',
};
const thiamazoleInfo = {
  title: 'Gebrauchsinformation · Thiamazol, Abschnitt 2',
  url: 'https://www.patienteninfo-service.de/a-z-liste/t/thiamazol-5-mg-henning',
};
const doseComparison = {
  dose: 'Anfangsdosis 30 oder 15 mg täglich',
  arms: { treatment: '30 mg', control: '15 mg', note: 'Beide Gruppen nahmen Thiamazol. Der Vergleich bezieht sich auf die Anfangsdosis.' },
};

export const thiamazole: Medicine = {
  id: 'thiamazol', name: 'Thiamazol', aliases: 'Methimazol Methimazole Thyrozol', warning,
  settings: [{
    ...doseComparison, id: 'nakamura', label: '12 Wochen', study: 'Nakamura et al.', per: 100, period: '12 Wochen',
    population: 'Menschen mit neu diagnostiziertem Morbus Basedow in vier japanischen Zentren.',
    context: 'Zufällige Zuteilung zu den Behandlungen. Anfangs zweimal 15 mg oder einmal 15 mg pro Tag, danach Anpassung nach Laborwerten. Gezeigt sind die Sicherheitsdaten der beiden Thiamazol-Gruppen, nicht die dritte Gruppe mit Propylthiouracil.',
    sources: [pubmed(17389704, 'Nakamura et al. · JCEM 2007, Tab. 3'), thiamazoleInfo, eta],
    symptoms: observed(137, 130, [
      ['haut', 'Hautausschlag oder Nesselsucht', 9, 29],
      ['gesamt', 'Mindestens eine Nebenwirkung', 19, 39],
      ['wechsel', 'Medikamentenwechsel wegen Nebenwirkungen', 10, 28],
      ['leber', 'Leberwerte über dem Doppelten der oberen Normgrenze', 9, 9],
    ]),
  }, {
    ...doseComparison, id: 'agranulozytose', label: 'Agranulozytose', study: 'Yoshimura Noh et al. · Beobachtungsstudie',
    period: 'Behandlung im Median 665 Tage über alle Dosen', per: 1000, observational: true,
    population: 'Menschen mit Morbus Basedow in einer japanischen Spezialklinik (2005 bis 2022).',
    context: 'Weniger als 500 Granulozyten pro µl Blut. Die Nenner schließen frühe Ausfälle vor Tag 90 aus. Es ist kein 90-Tage-Risiko. Die mediane Behandlungsdauer gilt für alle 18.259 mit Thiamazol Behandelten, nicht für die einzelne Dosis. Krankheitsschwere und Behandlungsjahr können die Gruppen unterscheiden.',
    sources: [doi('Yoshimura Noh et al. · Endocrine Journal 2024, Tab. 3', '10.1507/endocrj.EJ24-0135'), thiamazoleInfo, eta],
    symptoms: observed(13225, 2117, [['agranulozytose', 'Agranulozytose', 27, 10]]),
  }],
};

const carbimazoleInfo = {
  title: 'Gebrauchsinformation · Carbimazol, Abschnitt 2',
  url: 'https://www.patienteninfo-service.de/a-z-liste/c/carbimazol-5-mg-henning',
};
const arms = {
  treatment: 'Mit T4', control: 'Angepasst',
  note: 'Beide Gruppen nahmen Carbimazol: höhere Dosis plus L-Thyroxin (T4) oder angepasste Dosis ohne T4.',
};

export const carbimazole: Medicine = {
  id: 'carbimazol', name: 'Carbimazol', aliases: 'Carbimazole', warning,
  settings: [{
    arms, id: 'edmonds', label: '15 bis 65 Jahre', study: 'Edmonds et al.', per: 100, period: '12 Monate',
    dose: 'zunächst in beiden Gruppen 60 mg täglich',
    population: '15- bis 65-Jährige mit erstmals diagnostiziertem Morbus Basedow in Großbritannien.',
    context: 'Historische Studie: Erst nach einem Monat unterschieden sich die Behandlungen. Eine Gruppe blieb bei 60 mg und erhielt zusätzlich L-Thyroxin, die andere reduzierte die Dosis. Von 95 zufällig zugeteilten Personen beendeten 70 die Therapie. Fallzahlen für Hautausschlag laut Cochrane. Zu Abbrüchen wegen Nebenwirkungen nennen Cochrane und NICE unterschiedliche Zahlen. Dafür zeigen wir keine Schätzung.',
    sources: [pubmed(8075780, 'Edmonds und Tellez · 1994, Originalstudie'),
      doi('Abraham et al. · Cochrane, Analysen 5.1 und 5.3', '10.1002/14651858.CD003420.pub4'), {
        title: 'NICE NG145 · Evidenzbericht J, S. 49 und 50',
        url: 'https://www.nice.org.uk/guidance/ng145/evidence/j-management-of-thyrotoxicosis-anti-thyroid-drugs-pdf-250827180372#page=50',
      }, carbimazoleInfo, eta],
    symptoms: observed(46, 49, [['haut', 'Hautausschlag', 5, 7]]),
  }, {
    arms, id: 'wood', label: 'Kinder und Jugendliche', study: 'Wood et al.', per: 100,
    dose: 'ab Monat 6 im Mittel 0,61 bzw. 0,30 mg/kg täglich',
    period: '3 Jahre Therapie, 1 Jahr Nachbeobachtung',
    population: 'Kinder von 2 bis unter 17 Jahren mit neu festgestellter Schilddrüsenüberfunktion in Großbritannien.',
    context: 'Offene randomisierte Studie in 15 Zentren. Daten für 81 von 82 Kindern. Die Dosisangaben gelten von Monat 6 bis Ende Jahr 3. Fünf Kinder der Kombinationsgruppe und zwei der Vergleichsgruppe wechselten auf Propylthiouracil. Eine Neutropenie unter 1.000/µl ist nicht gleichbedeutend mit einer Agranulozytose. Keine Hochrechnung auf Erwachsene.',
    sources: [pubmed(33107439, 'Wood et al. · European Journal of Endocrinology 2020'),
      doi('Wood et al. · Volltext, Tab. 2', '10.1530/EJE-20-0617'), carbimazoleInfo, eta],
    symptoms: observed(41, 40, [
      ['haut', 'Hautausschlag', 9, 6],
      ['kopf', 'Kopfschmerzen', 9, 8],
      ['gelenk', 'Gelenkbeschwerden', 5, 5],
      ['magen', 'Magen-Darm-Beschwerden', 5, 5],
      ['neutropenie', 'Zu wenige neutrophile Abwehrzellen (unter 1.000/µl)', 0, 3],
    ]),
  }],
};
