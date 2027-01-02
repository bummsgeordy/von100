import type { Citation, Trial, Values } from '../types/study';
import { counts, pubmed, rates } from './studies/sources';
import { weightPlaceboTrials } from './studies/weight';

export interface Symptom {
  id: string;
  label: string;
  values: Values;
  subgroup?: string;
  published?: { range: string; note: string };
}

export interface Setting {
  id: string;
  label: string;
  cohort?: 'Ohne Diabetes' | 'Typ-2-Diabetes';
  study: string;
  dose: string;
  population: string;
  shortPopulation?: string;
  period: string | null;
  per: 100 | 1000;
  context: string;
  sources: Citation[];
  symptoms: Symptom[];
}

export interface Medicine {
  id: string;
  name: string;
  aliases?: string;
  settings: Setting[];
}

export const checked = '02.01.2027';
export const leafletStudy = {
  title: 'Mühlbauer et al. · PLOS ONE 2018, Abb. 1 und Tab. 3',
  url: 'https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0203800',
};
export const intervalSource = pubmed(9595617, 'Newcombe 1998 · Konfidenzintervall der Differenz');
const doi = (title: string, id: string): Citation => ({ title, url: 'https://doi.org/' + id });
const dailyMed = (title: string, id: string): Citation => ({
  title: 'DailyMed · ' + title, url: 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=' + id,
});

// All values follow von100's control-first convention, including when a source prints drug first.
type Row = [id: string, label: string, control: number, treatment: number];
const observed = (controlN: number, treatmentN: number, rows: Row[]): Symptom[] =>
  rows.map(([id, label, a, b]) => ({ id, label, values: counts([a, controlN], [b, treatmentN]) }));
const percentages = (rows: Row[]): Symptom[] =>
  rows.map(([id, label, a, b]) => ({ id, label, values: rates(a, b) }));

const initial = {
  study: 'Goldstein et al.', period: '24 Wochen',
  population: 'Menschen mit Typ-2-Diabetes, deren Blutzucker trotz Ernährungstherapie und Bewegung erhöht war.',
  sources: [
    dailyMed('Janumet, Tab. 2, Einzeltherapien und Placebo', 'b55ee3d9-7f0b-4dd9-9213-fbc69f09f567'),
    pubmed(17485570, 'Goldstein et al. · Diabetes Care 2007'),
  ],
};
const homeNote = 'Fehlende Laborwerte wurden teilweise durch frühere Messungen ersetzt. Es geht um Blutwerte, nicht um Beschwerden.';
const metformin: Medicine = {
  id: 'metformin', name: 'Metformin',
  settings: [{
    ...initial, id: 'start', label: '24 Wochen', dose: '500 oder 1.000 mg zweimal täglich', per: 100,
    context: 'Die Studie hatte sechs Gruppen. Hier sind nur die beiden Metformin-Dosen zusammengefasst und mit Placebo verglichen. Niemand in diesen drei Gruppen erhielt zusätzlich Sitagliptin als Studienmittel.',
    symptoms: observed(176, 364, [
      ['durchfall', 'Durchfall', 7, 28],
      ['uebelkeit', 'Übelkeit', 2, 20],
      ['bauch', 'Bauchschmerzen oder Bauchbeschwerden', 4, 14],
      ['erbrechen', 'Erbrechen', 1, 2],
    ]),
  }, {
    id: 'us', label: '29 Wochen', study: 'US-Studie', dose: 'bis 2.550 mg täglich',
    period: '29 Wochen', per: 100,
    population: 'Menschen mit Adipositas und Typ-2-Diabetes, deren Blutzucker unter einer Diät deutlich erhöht blieb.',
    context: '141 erhielten nicht retardiertes Metformin, 145 Placebo. Die US-Produktinformation listet nur in der Metformingruppe häufigere Beschwerden über 5 %. Andere Dosierungen und Studien können sehr andere Zahlen ergeben.',
    sources: [dailyMed('Metformin, Abschnitte 6.1 (Tab. 1) und 14.1 (29 Wochen)', '8c1848f9-c113-4552-b6ef-715e72630ad9')],
    symptoms: percentages([
      ['durchfall', 'Durchfall', 12, 53],
      ['uebelkeit-erbrechen', 'Übelkeit oder Erbrechen', 8, 26],
      ['blaehungen', 'Blähungen', 6, 12],
      ['schwaeche', 'Schwäche', 6, 9],
      ['verdauung', 'Verdauungsbeschwerden', 4, 7],
    ]),
  }, {
    id: 'home', label: 'Vitamin B12', study: 'HOME', dose: 'im Mittel 2.050 mg täglich',
    period: '4,3 Jahre', per: 100,
    population: 'Menschen von 30 bis 80 Jahren mit Typ-2-Diabetes. Beide Gruppen wurden mit Insulin behandelt.',
    context: 'Am letzten Termin lagen Blutproben von 256 der 390 Teilnehmenden vor. Fehlende Werte wurden durch die letzte Messung ersetzt. Früh erkannte Mängel wurden behandelt und in späteren Auswertungen ausgeschlossen. Die Intervalle stammen aus der Publikation.',
    sources: [{ title: 'de Jager et al. · BMJ 2010, Vitamin B12 bei Studienende',
      url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2874129/' }],
    symptoms: [
      { id: 'mangel', label: 'Vitamin-B12-Mangel (unter 150 pmol/l)', values: rates(2.7, 9.9),
        published: { range: '2,3 bis 12,1', note: homeNote } },
      { id: 'niedrig', label: 'Niedriges Vitamin B12 (150 bis 220 pmol/l)', values: rates(7, 18.2),
        published: { range: '4,6 bis 17,9', note: homeNote } },
    ],
  }],
};

const sitagliptin: Medicine = {
  id: 'sitagliptin', name: 'Sitagliptin',
  settings: [{
    ...initial, id: 'allein', label: 'Allein', dose: '100 mg täglich', per: 1000,
    context: 'Nur die beiden Gruppen Sitagliptin allein (179 Personen) und Placebo (176). Für symptomatische Unterzuckerungen war kein Messwert vorgeschrieben. Beide Anteile sind gerundet.',
    sources: [...initial.sources, dailyMed('Januvia, Abschnitt 6.1, Tab. 2 und Abschnitt zu Unterzuckerungen', '62c4f58b-2b28-4825-aeb6-213ab9b7a026')],
    symptoms: [
      ...observed(176, 179, [
        ['bauch', 'Bauchschmerzen oder Bauchbeschwerden', 4, 6],
        ['durchfall', 'Durchfall', 7, 5],
        ['uebelkeit', 'Übelkeit', 2, 2],
        ['kopf', 'Kopfschmerzen', 5, 2],
      ]),
      ...percentages([['unterzuckerung', 'Unterzuckerung mit Beschwerden', 0.6, 0.6]]),
    ],
  }, {
    id: 'glimepirid', label: 'Mit Glimepirid', study: 'Hermansen et al.', dose: '100 mg täglich',
    period: '24 Wochen', per: 100,
    population: 'Erwachsene mit Typ-2-Diabetes unter Glimepirid, teils zusätzlich mit Metformin.',
    context: 'Glimepirid wurde in beiden Gruppen weitergenommen. Unterzuckerungen wurden anhand der Beschwerden erfasst, auch ohne Messwert. Die Zahlen gelten nicht für Sitagliptin allein.',
    sources: [dailyMed('Januvia, Tab. 1 und 3, Zusatz zu Glimepirid', '62c4f58b-2b28-4825-aeb6-213ab9b7a026'),
      pubmed(17593236, 'Hermansen et al. · Diabetes Obesity and Metabolism 2007')],
    symptoms: observed(219, 222, [
      ['unterzuckerung', 'Unterzuckerung mit Beschwerden', 4, 27],
      ['kopf', 'Kopfschmerzen', 5, 13],
      ['rachen', 'Nasen-Rachen-Entzündung', 10, 14],
    ]),
  }],
};

const statinStudy = doi('CTT · Lancet 2022, Muskelsymptome bei Statinen', '10.1016/S0140-6736(22)01545-8');
const statinNote = 'In der großen CTT-Auswertung traten Muskelschmerzen oder Schwäche durch Statine vor allem im ersten Jahr etwas häufiger auf. Die meisten Meldungen waren nicht durch das Statin bedingt.';
const atorvastatin: Medicine = {
  id: 'atorvastatin', name: 'Atorvastatin',
  settings: [{
    id: 'pool', label: 'Alle Dosen', study: '17 Placebo-Studien', dose: '10 bis 80 mg täglich',
    period: 'Median 53 Wochen', per: 1000,
    population: 'Teilnehmende im Alter von 10 bis 93 Jahren aus 17 Studien zu Atorvastatin.',
    context: '8.755 mit Atorvastatin, 7.311 mit Placebo. Die US-Tabelle enthält nur häufigere Ereignisse unter Atorvastatin ab 2 %. Der zusammengefasste Unterschied berücksichtigt die einzelnen Studien nicht getrennt. ' + statinNote,
    sources: [dailyMed('Atorvastatin, Tab. 1, alle Dosierungen', '266d62d0-dd2b-32a4-e063-6394a90a2e5e'), statinStudy],
    symptoms: percentages([
      ['muskel', 'Muskelschmerzen', 3.1, 3.5],
      ['gelenk', 'Gelenkschmerzen', 6.5, 6.9],
      ['durchfall', 'Durchfall', 6.3, 6.8],
      ['uebelkeit', 'Übelkeit', 3.5, 4],
    ]),
  }],
};
const rosuvastatin: Medicine = {
  id: 'rosuvastatin', name: 'Rosuvastatin',
  settings: [{
    id: 'jupiter', label: 'Primärprävention', study: 'JUPITER', dose: '20 mg täglich',
    period: 'Median 1,9 Jahre', per: 1000,
    population: 'Männer ab 50 und Frauen ab 60 ohne bekannte Gefäßerkrankung oder Diabetes, mit LDL unter 130 mg/dl und erhöhtem Entzündungswert (hsCRP ab 2 mg/l).',
    context: 'Je 8.901 Personen. Die US-Tabelle listet nur unter Rosuvastatin häufiger gemeldete Ereignisse ab 2 %. ' + statinNote,
    sources: [dailyMed('Crestor, Tab. 4, JUPITER', '325a5d0e-9a72-4015-9fcd-1655fb504cee'),
      doi('Ridker et al. · NEJM 2008', '10.1056/NEJMoa0807646'), statinStudy],
    symptoms: percentages([
      ['muskel', 'Muskelschmerzen', 6.6, 7.6],
      ['diabetes', 'Neu gemeldeter Diabetes', 2.3, 2.8],
      ['gelenk', 'Gelenkschmerzen', 3.2, 3.8],
      ['verstopfung', 'Verstopfung', 3, 3.3],
      ['uebelkeit', 'Übelkeit', 2.3, 2.4],
    ]),
  }],
};

const ramipril: Medicine = {
  id: 'ramipril', name: 'Ramipril',
  settings: [{
    id: 'hope', label: 'Hohes Gefäßrisiko', study: 'HOPE', dose: 'Zieldosis 10 mg täglich',
    period: 'im Mittel rund 5 Jahre', per: 1000,
    population: 'Menschen ab 55 mit Gefäßerkrankung oder Diabetes plus weiterem Risikofaktor, ohne bekannte Herzschwäche oder deutlich verminderte Pumpfunktion.',
    context: 'Erfasst wurden Gründe für eine Pause oder das Absetzen nach einer Vorphase mit Ramipril und Placebo. Beschwerden ohne Unterbrechung sind hier nicht gezählt.',
    sources: [doi('HOPE · NEJM 2000, Tab. 2', '10.1056/NEJM200001203420301'),
      { title: 'Gebrauchsinformation Ramipril · Warnzeichen', url: 'https://www.patienteninfo-service.de/a-z-liste/r/ramipril-hexal-125mg-tabletten' },
      { title: 'gesund.bund.de · Notruf', url: 'https://gesund.bund.de/wege-im-gesundheitswesen/erwachsenenleben/notfaelle/notruf-und-notaufnahme' }],
    symptoms: observed(4652, 4645, [
      ['husten', 'Pause oder Abbruch wegen Husten', 85, 340],
      ['schwindel', 'Pause oder Abbruch wegen niedrigem Blutdruck oder Schwindel', 70, 88],
      ['angiooedem', 'Pause oder Abbruch wegen Angioödem (plötzliche Schwellung)', 7, 17],
    ]),
  }],
};

const candesartan: Medicine = {
  id: 'candesartan', name: 'Candesartan',
  settings: [{
    id: 'blutdruck', label: 'Bluthochdruck', study: 'Placebo-Studien', dose: 'verschiedene Dosen',
    period: null, per: 1000, population: 'Erwachsene mit Bluthochdruck.',
    context: 'Doppelblinde Studien, 1.388 Personen mit Candesartan und 573 mit Placebo. Die Tabelle nennt keinen gemeinsamen Zeitraum und keine Häufigkeiten pro Einzeldosis.',
    sources: [{ title: 'Health Canada · APO-Candesartan, Tab. 1', url: 'https://pdf.hres.ca/dpd_pm/00072427.PDF#page=9' }],
    symptoms: percentages([
      ['schwindel', 'Schwindel', 2.3, 2.5],
      ['kopf', 'Kopfschmerzen', 10.3, 10.4],
      ['muede', 'Müdigkeit', 1.6, 1.5],
      ['husten', 'Husten', 1.1, 1.6],
      ['ruecken', 'Rückenschmerzen', 0.9, 3.2],
    ]),
  }, {
    id: 'charm', label: 'Herzschwäche', study: 'CHARM', dose: 'bis 32 mg täglich',
    period: 'Median 38 Monate', per: 1000, population: 'Erwachsene mit Beschwerden durch chronische Herzschwäche.',
    context: '3.803 mit Candesartan, 3.796 mit Placebo. Drei Studien mit unterschiedlicher Pumpfunktion und Begleittherapie. Kein Vergleich bei reinem Bluthochdruck.',
    sources: [dailyMed('Atacand, Abschnitte 5.3 bis 5.5 und 6.1', '94a59260-d2b6-464a-b5b9-bbc599e57e10'),
      pubmed(13678868, 'Pfeffer et al. · Lancet 2003, CHARM-Overall')],
    symptoms: percentages([
      ['blutdruck', 'Niedriger Blutdruck', 9.8, 18.8],
      ['niere', 'Auffällige Nierenfunktion', 6.3, 12.5],
      ['kalium', 'Zu viel Kalium im Blut', 2.1, 6.3],
    ]),
  }],
};

const losartan: Medicine = {
  id: 'losartan', name: 'Losartan',
  settings: [{
    id: 'blutdruck', label: 'Bluthochdruck', study: 'Kontrollierte Studien', dose: 'allein, verschiedene Dosen',
    period: null, per: 1000, population: 'Menschen mit Bluthochdruck ohne erkennbare andere Ursache.',
    context: '2.085 mit Losartan allein und 535 mit Placebo. Die zusammengefasste Tabelle nennt keinen gemeinsamen Zeitraum und trennt die Dosen nicht.',
    sources: [{ title: 'Health Canada · Losartan, Tab. 2', url: 'https://pdf.hres.ca/dpd_pm/00070683.PDF#page=13' }],
    symptoms: percentages([
      ['schwindel', 'Schwindel', 2.4, 4.1],
      ['kopf', 'Kopfschmerzen', 17.2, 14.1],
      ['husten', 'Husten', 2.6, 3.1],
      ['schwaeche', 'Schwäche oder Müdigkeit', 3.9, 3.8],
      ['durchfall', 'Durchfall', 1.9, 1.9],
    ]),
  }, {
    id: 'renaal', label: 'Diabetische Nierenerkrankung', study: 'RENAAL', dose: '50 bis 100 mg täglich',
    period: 'im Mittel 3,4 Jahre', per: 100,
    population: 'Menschen mit Typ-2-Diabetes, eingeschränkter Nierenfunktion und deutlichem Eiweißverlust im Urin.',
    context: '751 mit Losartan, 762 mit Placebo. Andere Blutdruckmittel waren in beiden Gruppen möglich. Die historische US-Tabelle listet Ereignisse ab 4 %, die mit Losartan häufiger waren. Nicht auf unkomplizierten Bluthochdruck übertragbar.',
    sources: [{ title: 'FDA · Cozaar 2012, RENAAL, unerwünschte Ereignisse',
      url: 'https://www.accessdata.fda.gov/drugsatfda_docs/label/2012/020386s057lbl.pdf#page=14' },
      doi('Brenner et al. · NEJM 2001', '10.1056/NEJMoa011161')],
    symptoms: percentages([
      ['kalium', 'Zu viel Kalium im Blut', 3, 7],
      ['blutdruck', 'Niedriger Blutdruck', 3, 7],
      ['aufstehen', 'Blutdruckabfall beim Aufstehen', 1, 4],
      ['durchfall', 'Durchfall', 10, 15],
      ['schwaeche', 'Schwäche oder Müdigkeit', 10, 14],
    ]),
  }],
};

function weightSetting(trial: Trial, dose: string): Setting {
  const step = trial === weightPlaceboTrials.semaglutide;
  return {
    id: trial.id, cohort: 'Ohne Diabetes', label: dose, dose: dose + ' wöchentlich', study: trial.study,
    period: step ? '68 Wochen plus Nachbeobachtung' : '72 Wochen Behandlung', per: 100,
    population: 'Erwachsene ohne Diabetes, BMI ab 30 oder ab 27 mit gewichtsbezogener Begleiterkrankung.',
    context: 'Beide Gruppen erhielten Lebensstilberatung. ' + (step
      ? 'Gezählt wurde während der Behandlung und bis 49 Tage nach der letzten Gabe, ohne vorübergehende Unterbrechungen.'
      : 'Einschließlich Dosissteigerung. Alle drei Dosen nutzen dieselbe Placebogruppe.'),
    sources: [step ? doi('Wilding et al. · NEJM 2021, Tab. 3', '10.1056/NEJMoa2032183')
      : doi('Jastreboff et al. · NEJM 2022, Tab. 4', '10.1056/NEJMoa2206038')],
    symptoms: trial.endpoints.filter(e => e.kind === 'harm' &&
      ['uebelkeit', 'erbrechen', 'durchfall', 'verstopfung', 'galle', 'abbruch'].includes(e.id)),
  };
}

function sustain(dose: '0,5 mg' | '1 mg'): Setting {
  const low = dose === '0,5 mg';
  return {
    id: low ? 'sustain-1-05' : 'sustain-1-1', cohort: 'Typ-2-Diabetes', label: dose,
    study: 'SUSTAIN 1', dose: dose + ' wöchentlich', period: '30 Wochen plus 5 Wochen Nachbeobachtung', per: 100,
    population: 'Erwachsene mit Typ-2-Diabetes, bisher nur mit Ernährung und Bewegung behandelt. HbA1c von 7 bis 10 %.',
    context: 'Einschließlich Dosissteigerung. Gezählt sind Personen mit mindestens einer Gabe. Die beiden Placebogruppen wurden zusammengefasst. Kein Vergleich bei gleichzeitiger Insulintherapie.',
    sources: [doi('Sorli et al. · Lancet Diabetes Endocrinol 2017, Tab. 4', '10.1016/S2213-8587(17)30013-X'),
      { title: 'SUSTAIN 1 · Studienregister', url: 'https://clinicaltrials.gov/study/NCT02054897?tab=results' }],
    symptoms: observed(129, low ? 128 : 130, [
      ['uebelkeit', 'Übelkeit', 10, low ? 26 : 31],
      ['erbrechen', 'Erbrechen', 2, low ? 5 : 9],
      ['durchfall', 'Durchfall', 3, low ? 16 : 14],
      ['verstopfung', 'Verstopfung', 1, low ? 8 : 5],
      ['abbruch', 'Behandlungsabbruch wegen Beschwerden oder Befunden', 3, low ? 8 : 7],
    ]),
  };
}

function surpass(dose: 5 | 10 | 15): Setting {
  const [nausea, vomiting, diarrhea, constipation, stopped] = ({
    5: [14, 4, 14, 7, 4], 10: [16, 3, 17, 6, 6], 15: [22, 7, 14, 8, 8],
  } as const)[dose];
  return {
    id: 'surpass-1-' + dose, cohort: 'Typ-2-Diabetes', label: dose + ' mg', study: 'SURPASS-1',
    dose: dose + ' mg wöchentlich', period: '40 Wochen plus 4 Wochen Nachbeobachtung', per: 100,
    population: 'Erwachsene mit Typ-2-Diabetes und erhöhtem Blutzucker trotz Ernährungstherapie und Bewegung. Bisher keine Spritzen gegen Diabetes.',
    shortPopulation: 'Erwachsene mit Typ-2-Diabetes, bisher ohne Spritzen gegen Diabetes.',
    context: 'Einschließlich Dosissteigerung. Alle drei Dosen nutzen dieselbe Placebogruppe. Bei Bedarf waren zusätzliche Medikamente zur Blutzuckersenkung erlaubt.',
    sources: [doi('Rosenstock et al. · Lancet 2021, Tab. 3', '10.1016/S0140-6736(21)01324-6')],
    symptoms: observed(115, 121, [
      ['uebelkeit', 'Übelkeit', 7, nausea],
      ['erbrechen', 'Erbrechen', 2, vomiting],
      ['durchfall', 'Durchfall', 9, diarrhea],
      ['verstopfung', 'Verstopfung', 1, constipation],
      ['abbruch', 'Behandlungsabbruch wegen Beschwerden oder Befunden', 3, stopped],
    ]),
  };
}

const semaglutide: Medicine = {
  id: 'semaglutid', name: 'Semaglutid',
  settings: [weightSetting(weightPlaceboTrials.semaglutide, '2,4 mg'), sustain('0,5 mg'), sustain('1 mg')],
};
const tirzepatide: Medicine = {
  id: 'tirzepatid', name: 'Tirzepatid',
  settings: [
    ...weightPlaceboTrials.tirzepatide.map(trial => weightSetting(trial, trial.treatment.replace('Tirzepatid ', ''))),
    surpass(5), surpass(10), surpass(15),
  ],
};

const prednisolone: Medicine = {
  id: 'prednisolon', name: 'Prednisolon',
  settings: [{
    id: 'kurz', label: '7 Tage', study: 'Venekamp et al.', dose: '30 mg täglich', period: 'erste Woche', per: 100,
    population: 'Erwachsene mit akuter, unkomplizierter Nasennebenhöhlenentzündung in Hausarztpraxen.',
    context: 'Sieben Tage Einnahme. Nicht alle beantworteten jede Frage. Keine der gezeigten Beschwerden unterschied sich statistisch gesichert. Die Studie zeigte hier keinen klinisch relevanten Nutzen der alleinigen Kortisontherapie.',
    sources: [doi('Venekamp et al. · CMAJ 2012, Tab. 4, Woche 1', '10.1503/cmaj.120430')],
    symptoms: [
      { id: 'appetit', label: 'Mehr Appetit', values: counts([7, 84], [14, 86]) },
      { id: 'magen', label: 'Magenbeschwerden', values: counts([8, 84], [11, 86]) },
      { id: 'schlaf', label: 'Schlafstörungen', values: counts([28, 86], [24, 85]) },
      { id: 'stimmung', label: 'Stimmungsveränderungen', values: counts([15, 85], [13, 83]) },
      { id: 'durchfall', label: 'Durchfall', values: counts([10, 85], [14, 86]) },
    ],
  }, {
    id: 'gloria', label: 'Langzeittherapie', study: 'GLORIA', dose: '5 mg täglich',
    period: '2 Jahre geplant, im Mittel 19 Monate in der Studie', per: 100,
    population: 'Menschen ab 65 mit aktiver rheumatoider Arthritis, zusätzlich zur üblichen Therapie.',
    context: 'Der Sammelendpunkt umfasst unter anderem schwerwiegende Ereignisse, Therapieabbrüche und behandlungsbedürftige Infektionen. Letztere trugen besonders zum Unterschied bei. Erfasst wurde bis drei Monate nach Absetzen oder Beginn der Dosisreduktion. Für die Wirbelbrüche liegen nur bei einem Teil Bilder vor.',
    sources: [{ title: 'Boers et al. · Ann Rheum Dis 2022, Tab. 4 und 5', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9209692/' }],
    symptoms: [
      ...observed(225, 224, [
        ['auswahl', 'Mindestens ein besonders überwachtes Ereignis', 111, 134],
        ['schwer', 'Mindestens ein schwerwiegendes Ereignis', 21 + 25, 30 + 25],
      ]),
      { id: 'wirbel', label: 'Neuer oder verstärkter Wirbeleinbruch im Bild nach 2 Jahren',
        values: counts([19, 124], [23, 120]), subgroup: 'Nur mit auswertbaren Wirbelsäulenbildern nach zwei Jahren.' },
    ],
  }],
};

const cabergoline: Medicine = {
  id: 'cabergolin', name: 'Cabergolin', aliases: 'Carbergolin',
  settings: [{
    id: 'prolaktin', label: 'Erhöhtes Prolaktin', study: 'Dosisstudie', dose: '0,125 bis 1 mg zweimal pro Woche',
    period: '4 Wochen', per: 100,
    population: 'Frauen mit erhöhtem Prolaktinspiegel.',
    context: 'Vier Dosisgruppen zusammen, in der ersten Woche halbe Dosis. Nur 20 Frauen erhielten Placebo, schon eine Meldung verändert dort den Anteil um 5 Prozentpunkte. Für Langzeitfolgen zu kurz.',
    sources: [dailyMed('Cabergolin, 4-wöchige Placebo-Studie', '67db5c74-b0f8-4684-b025-d4c9837c62b6'),
      pubmed(1286524, 'Europäische Cabergolin-Dosisstudie')],
    symptoms: observed(20, 168, [
      ['uebelkeit', 'Übelkeit', 4, 45],
      ['kopf', 'Kopfschmerzen', 5, 43],
      ['schwindel', 'Schwindel', 1, 25],
      ['verstopfung', 'Verstopfung', 0, 16],
      ['schwaeche', 'Schwäche', 2, 15],
      ['aufstehen', 'Blutdruckabfall beim Aufstehen', 0, 6],
    ]),
  }],
};

const spironolactone: Medicine = {
  id: 'spironolacton', name: 'Spironolacton',
  settings: [{
    id: 'safa', label: 'Akne', study: 'SAFA', dose: '50 mg, ab Woche 6 bei Verträglichkeit 100 mg täglich',
    period: '24 Wochen', per: 100,
    population: 'Frauen ab 18 mit Gesichtsakne seit mindestens sechs Monaten, für die ein Antibiotikum zum Einnehmen infrage kam.',
    context: 'Ausgewählte Beschwerden aus Fragebögen bis Woche 24. Von den Einzelbeschwerden unterschieden sich nur Kopfschmerzen im Test der Studie statistisch. Kein Vergleich zur Behandlung eines Aldosteronüberschusses.',
    sources: [doi('Santer et al. · BMJ 2023, Tab. 4', '10.1136/bmj-2022-074349')],
    symptoms: observed(209, 201, [
      ['kopf', 'Kopfschmerzen', 25, 41],
      ['urin', 'Deutlich mehr Urin als sonst', 52, 62],
      ['schwindel', 'Schwindel oder Benommenheit', 26, 38],
      ['brust', 'Druckempfindliche Brust', 37, 40],
      ['muede', 'Müdigkeit', 29, 23],
    ]),
  }, {
    id: 'rales', label: 'Herzschwäche', study: 'RALES', dose: 'anfangs 25 mg täglich', period: 'im Mittel 2 Jahre',
    per: 1000, population: 'Menschen mit schwerer Herzschwäche und stark verminderter Pumpfunktion (höchstens 35 %).',
    context: 'Zusätzlich zur damaligen Standardtherapie und mit Kontrollen. Kalium über 5,0 mmol/l oder Kreatinin über 2,5 mg/dl führten zum Ausschluss. Brustbeschwerden wurden in der Tabelle nur für Männer ausgewiesen.',
    sources: [doi('Pitt et al. · NEJM 1999, Tab. 4', '10.1056/NEJM199909023411001')],
    symptoms: [
      ...observed(841, 822, [
        ['kalium', 'Stark erhöhter Kaliumwert', 10, 14],
        ['abbruch', 'Abbruch wegen unerwünschter Ereignisse', 40, 62],
      ]),
      { id: 'brust', label: 'Brustwachstum oder Brustschmerz bei Männern',
        subgroup: 'Nur Männer.', values: counts([9, 614], [61, 603]) },
    ],
  }],
};

const thyroxine: Medicine = {
  id: 'l-thyroxin', name: 'L-Thyroxin', aliases: 'Levothyroxin L Thyroxin',
  settings: [{
    id: 'trust', label: 'Subklinische Unterfunktion', study: 'TRUST', dose: 'angepasst, nach 1 Jahr im Median 50 µg täglich',
    period: 'Median 18 Monate, Placebo 17,3 Monate', per: 1000,
    population: 'Menschen ab 65 mit wiederholt erhöhtem TSH und normalem freiem T4 (subklinische Unterfunktion).',
    context: 'Wenige Ereignisse. Die Anteile berücksichtigen unterschiedliche Beobachtungszeiten nicht. Weder Schutz noch Schaden sind für diese Ereignisse gesichert. Nicht auf eine manifeste Unterfunktion, eine Überdosierung oder eine gezielte TSH-Unterdrückung übertragbar.',
    sources: [doi('Stott et al. · NEJM 2017, Tab. 3', '10.1056/NEJMoa1603825')],
    symptoms: observed(369, 368, [
      ['vorhofflimmern', 'Neues Vorhofflimmern', 13, 11],
      ['bruch', 'Knochenbruch', 8, 9],
      ['osteoporose', 'Neue Osteoporose-Diagnose', 4, 3],
      ['herz', 'Herzschwäche', 6, 3],
    ]),
  }],
};

export const medicines = [
  atorvastatin, cabergoline, candesartan, losartan, thyroxine, metformin, prednisolone,
  ramipril, rosuvastatin, semaglutide, sitagliptin, spironolactone, tirzepatide,
];

export function resolveMedicine(params: URLSearchParams) {
  const drug = params.get('mittel');
  const group = params.get('gruppe');
  const event = params.get('ereignis');
  const medicine = drug === null ? metformin : medicines.find(item => item.id === drug);
  const setting = group === null ? medicine?.settings[0] : medicine?.settings.find(item => item.id === group);
  const symptom = event === null ? setting?.symptoms[0] : setting?.symptoms.find(item => item.id === event);
  if (!medicine || !setting || !symptom || (drug === null && (group !== null || event !== null))
      || ['mittel', 'gruppe', 'ereignis'].some(key => params.getAll(key).length > 1)) return null;
  return { medicine, setting, symptom };
}

export function medicineParams(medicine: Medicine, setting = medicine.settings[0]!, symptom = setting.symptoms[0]!) {
  return new URLSearchParams({ mittel: medicine.id, gruppe: setting.id, ereignis: symptom.id });
}
