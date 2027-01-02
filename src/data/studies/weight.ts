import type { Citation, Endpoint, Topic, Trial, Values } from '../../types/study';
import { counts, ema, estimates, harmUncertainty, pubmed, rates } from './sources';

const entry = 'Erwachsene ohne Diabetes, mit einem BMI ab 30 oder ab 27 mit mindestens einer gewichtsbezogenen Begleiterkrankung.';
const stepWindow = 'In STEP 1 während der Behandlung und bis 49 Tage nach der letzten Gabe';
const window72 = 'In der 72-wöchigen Behandlungsphase';
const trialPolicy = 'Statistisch geschätzter Anteil, auch wenn die Behandlung vorzeitig beendet wurde. Fehlende Werte wurden statistisch ergänzt.';
const stepUpSource = {
  title: 'EMA · Wegovy, Fachinformation, STEP UP und STEP UP T2D, Tabelle 11',
  url: 'https://www.ema.europa.eu/en/documents/product-information/wegovy-epar-product-information_en.pdf#page=26',
};
const stepUpSafety = {
  title: 'EMA · STEP UP, Sicherheit und Beobachtungszeitraum',
  url: 'https://www.ema.europa.eu/en/documents/variation-report/wegovy-vr-0000284664-epar-assessment-report-variation_en.pdf#page=69',
};
const stepUpWindow = 'Sicherheitsauswertung: 72 Wochen Behandlung und bis zu 9 Wochen danach';

function goal(percent: number, values: Values, method: string, uncertainty: string): Endpoint {
  return { id: 'ziel-' + percent, label: 'Mindestens ' + percent + ' % Gewichtsabnahme', kind: 'goal', values, method, uncertainty };
}

function adverse(id: string, label: string, values: Values, period = window72): Endpoint {
  return {
    id, label, values, period, kind: 'harm',
    method: 'Personen mit mindestens einem solchen Ereignis in der Sicherheitsauswertung. Eine Person kann in mehreren Zeilen erscheinen.',
    uncertainty: harmUncertainty,
  };
}

const comparison: Trial = {
  design: 'trial', id: 'surmount-5', name: 'Semaglutid oder Tirzepatid', study: 'SURMOUNT-5',
  population: entry + ' 751 wurden zufällig zugeteilt, 750 erhielten mindestens eine Dosis.',
  control: 'Semaglutid', treatment: 'Tirzepatid', per: 100, period: 'Nach 72 Wochen',
  context: 'Direkter Vergleich mit begleitender Lebensstilberatung. Wöchentlich die höchste verträgliche Studiendosis: Semaglutid 1,7 oder 2,4 mg (376 Personen), Tirzepatid 10 oder 15 mg (374 Personen).',
  caution: 'Die Studie war offen: Alle wussten, welches Mittel sie erhielten. Das kann etwa die Angabe von Beschwerden beeinflussen. Semaglutid 7,2 mg wurde hier nicht untersucht.',
  source: pubmed(40353578, 'Aronne et al. · NEJM 2025, Tab. 2 und 3'),
  references: [{ title: 'Volltext · SURMOUNT-5', url: 'https://doi.org/10.1056/NEJMoa2416394' }],
  meanWeight: { control: -13.7, treatment: -20.2, difference: '−6,5 Prozentpunkte (95-%-KI −8,1 bis −4,9)' },
  endpoints: [
    goal(15, estimates(40.1, 64.6), trialPolicy, 'Relatives Risiko 1,6 (95-%-KI 1,4 bis 1,9).'),
    goal(10, estimates(60.5, 81.6), trialPolicy, 'Relatives Risiko 1,3 (95-%-KI 1,2 bis 1,5).'),
    goal(20, estimates(27.3, 48.4), trialPolicy, 'Relatives Risiko 1,8 (95-%-KI 1,5 bis 2,2).'),
    goal(25, estimates(16.1, 31.6), trialPolicy, 'Relatives Risiko 2,0 (95-%-KI 1,5 bis 2,6).'),
    adverse('uebelkeit', 'Übelkeit', counts([167, 376], [163, 374])),
    adverse('erbrechen', 'Erbrechen', counts([80, 376], [56, 374])),
    adverse('durchfall', 'Durchfall', counts([88, 376], [88, 374])),
    adverse('verstopfung', 'Verstopfung', counts([107, 376], [101, 374])),
    adverse('abbruch', 'Behandlungsabbruch wegen Beschwerden oder Befunden', counts([30, 376], [23, 374])),
    adverse('abbruch-gi', 'Abbruch wegen Magen-Darm-Beschwerden', counts([21, 376], [10, 374])),
    adverse('schwer', 'Schwerwiegendes unerwünschtes Ereignis', counts([13, 376], [18, 374])),
  ],
};

const observed = 'Beobachtete Anteile unter den Teilnehmenden mit Gewichtsmessung in Woche 68, auch nach Abbruch. Die publizierten Odds Ratios beruhen dagegen auf einem Modell mit ergänzten Daten.';
const semaglutide: Trial = {
  design: 'trial', id: 'step-1', name: 'Semaglutid 2,4 mg oder Placebo', study: 'STEP 1',
  population: entry + ' 1.961 Teilnehmende, davon 1.789 mit Messwert nach 68 Wochen.',
  control: 'Placebo', treatment: 'Semaglutid 2,4 mg', period: 'Nach 68 Wochen', per: 100,
  context: 'Zufällige Zuteilung, doppelblind: wöchentlich Semaglutid oder Placebo, jeweils mit Lebensstilberatung. Der Mittelwert wurde für die gesamte Gruppe geschätzt.',
  caution: 'Die Gewichtsziele beziehen sich nur auf Personen mit Messwert. Die Sicherheitsauswertung umfasst alle, die eine Dosis erhielten. Als Behandlungszeit galt eine Gabe in den vorigen 49 Tagen, ohne vorübergehende Unterbrechungen.',
  source: pubmed(33567185, 'Wilding et al. · NEJM 2021, Tab. 2 und 3'),
  references: [{ title: 'Volltext · STEP 1', url: 'https://doi.org/10.1056/NEJMoa2032183' }],
  meanWeight: { control: -2.41, treatment: -14.85, difference: '−12,44 Prozentpunkte (95-%-KI −13,37 bis −11,51)' },
  endpoints: [
    goal(15, counts([28, 577], [612, 1212]), observed, 'Odds Ratio 19,3 (95-%-KI 12,9 bis 28,8).'),
    goal(5, counts([182, 577], [1047, 1212]), observed, 'Odds Ratio 11,2 (95-%-KI 8,9 bis 14,2).'),
    goal(10, counts([69, 577], [838, 1212]), observed, 'Odds Ratio 14,7 (95-%-KI 11,1 bis 19,4).'),
    adverse('magen-darm', 'Magen-Darm-Beschwerden insgesamt', counts([314, 655], [969, 1306]), stepWindow),
    adverse('uebelkeit', 'Übelkeit', counts([114, 655], [577, 1306]), stepWindow),
    adverse('erbrechen', 'Erbrechen', counts([43, 655], [324, 1306]), stepWindow),
    adverse('durchfall', 'Durchfall', counts([104, 655], [412, 1306]), stepWindow),
    adverse('verstopfung', 'Verstopfung', counts([62, 655], [306, 1306]), stepWindow),
    adverse('galle', 'Gallenblasenerkrankung', counts([8, 655], [34, 1306]), stepWindow),
    adverse('abbruch', 'Behandlungsabbruch wegen Beschwerden oder Befunden', counts([20, 655], [92, 1306]), stepWindow),
    adverse('abbruch-gi', 'Abbruch wegen Magen-Darm-Beschwerden', counts([5, 655], [59, 1306]), stepWindow),
    adverse('schwer', 'Schwerwiegendes unerwünschtes Ereignis', counts([42, 655], [128, 1306]), stepWindow),
  ],
};

const stepUpMethod = 'Beobachtete Anteile in Woche 72 laut EMA, auch nach Dosisänderung oder Abbruch. Die Odds Ratios der Originalarbeit sind modelliert.';
const stepUp: Trial = {
  design: 'trial', id: 'step-up', name: 'Semaglutid 2,4 oder 7,2 mg', study: 'STEP UP',
  population: '1.407 Erwachsene mit BMI ab 30 ohne Diabetes, davon 201 in der 2,4-mg-Gruppe und 1.005 in der 7,2-mg-Gruppe. Eine weitere Gruppe erhielt Placebo.',
  control: 'Semaglutid 2,4 mg', treatment: 'Semaglutid 7,2 mg', period: 'Nach 72 Wochen', per: 100,
  context: 'Doppelblind, zufällige Zuteilung. Gezeigt werden die beiden Semaglutid-Gruppen mit wöchentlichen Injektionen und begleitenden Lebensstilmaßnahmen.',
  caution: 'Die Gruppen waren unterschiedlich groß. Eine Person in der höheren Dosisgruppe bekam keine Dosis und fehlt in der Sicherheitsauswertung. Kein Vergleich mit Tirzepatid.',
  source: pubmed(40961952, 'Wharton et al. · Lancet Diabetes Endocrinol 2025'),
  references: [stepUpSource, stepUpSafety],
  meanWeight: { control: -15.6, treatment: -18.7, difference: '−3,1 Prozentpunkte (95-%-KI −4,7 bis −1,6)' },
  endpoints: [
    { ...goal(20, rates(33.3, 47.7), stepUpMethod, 'Odds Ratio 1,8 (95-%-KI 1,3 bis 2,4).'), source: stepUpSource },
    { ...goal(25, rates(15.3, 31.2), stepUpMethod, 'Odds Ratio 2,4 (95-%-KI 1,6 bis 3,5).'), source: stepUpSource },
    adverse('magen-darm', 'Magen-Darm-Beschwerden', counts([123, 201], [711, 1004]), stepUpWindow),
    adverse('missempfindung', 'Missempfindungen der Haut', counts([12, 201], [230, 1004]), stepUpWindow),
    adverse('schwer', 'Schwerwiegendes unerwünschtes Ereignis', counts([22, 201], [68, 1004]), stepUpWindow),
  ],
};

interface Dose {
  mg: number;
  participants: number;
  mean: number;
  difference: string;
  goals: [number, number, number, number];
  intervals: [string, string, string, string];
  nausea: number;
  vomiting: number;
  diarrhea: number;
  constipation: number;
  discontinuation: number;
  serious: number;
}

// SURMOUNT-1, Tables 2 and 4. Same placebo group for all three doses.
const doses: Dose[] = [
  {
    mg: 5, participants: 630, mean: -15, difference: '−11,9 Prozentpunkte (95-%-KI −13,4 bis −10,4)',
    goals: [85.1, 68.5, 48, 30], intervals: ['81,6 bis 88,6', '64,5 bis 72,5', '43,9 bis 52,1', '26,4 bis 33,6'],
    nausea: 155, vomiting: 52, diarrhea: 118, constipation: 106, discontinuation: 27, serious: 40,
  },
  {
    mg: 10, participants: 636, mean: -19.5, difference: '−16,4 Prozentpunkte (95-%-KI −17,9 bis −14,8)',
    goals: [88.9, 78.1, 66.6, 50.1], intervals: ['85,9 bis 91,9', '74,4 bis 81,7', '62,6 bis 70,6', '46,0 bis 54,2'],
    nausea: 212, vomiting: 68, diarrhea: 135, constipation: 109, discontinuation: 45, serious: 44,
  },
  {
    mg: 15, participants: 630, mean: -20.9, difference: '−17,8 Prozentpunkte (95-%-KI −19,3 bis −16,3)',
    goals: [90.9, 83.5, 70.6, 56.7], intervals: ['88,0 bis 93,8', '80,0 bis 86,9', '66,7 bis 74,5', '52,6 bis 60,8'],
    nausea: 195, vomiting: 77, diarrhea: 145, constipation: 74, discontinuation: 39, serious: 32,
  },
];

function tirzepatide(dose: Dose): Trial {
  const events = (a: number, b: number) => counts([a, 643], [b, dose.participants]);
  const threshold = (i: 0 | 1 | 2 | 3, placebo: number, interval: string) => goal(
    (i + 1) * 5, estimates(placebo, dose.goals[i]), trialPolicy,
    `95-%-KI für die Anteile: Placebo ${interval} %, Tirzepatid ${dose.intervals[i]} %. Keine Intervalle für die Differenz.`,
  );
  return {
    design: 'trial', id: 'surmount-1-' + dose.mg, study: 'SURMOUNT-1', name: `Tirzepatid ${dose.mg} mg oder Placebo`,
    population: entry + ` Von 2.539 Teilnehmenden wurden 643 Placebo und ${dose.participants} dieser Dosis zugeteilt.`,
    control: 'Placebo', treatment: `Tirzepatid ${dose.mg} mg`, period: 'Nach 72 Wochen', per: 100,
    context: 'Zufällige Zuteilung, doppelblind: wöchentliche Injektion und begleitende Lebensstilmaßnahmen. Die Studie umfasste auch die Zeit der Dosissteigerung.',
    caution: 'Alle drei Dosierungen werden mit derselben Placebogruppe verglichen. Die Zahlen zeigen keinen direkten Vergleich mit Semaglutid.',
    source: pubmed(35658024, 'Jastreboff et al. · NEJM 2022, Tab. 2 und 4'),
    references: [{ title: 'Volltext · SURMOUNT-1', url: 'https://doi.org/10.1056/NEJMoa2206038' }],
    meanWeight: { control: -3.1, treatment: dose.mean, difference: dose.difference },
    endpoints: [
      threshold(2, 8.8, '5,9 bis 11,7'), threshold(0, 34.5, '29,8 bis 39,2'),
      threshold(1, 18.8, '14,9 bis 22,7'), threshold(3, 3.1, '1,1 bis 5,1'),
      adverse('uebelkeit', 'Übelkeit', events(61, dose.nausea)),
      adverse('erbrechen', 'Erbrechen', events(11, dose.vomiting)),
      adverse('durchfall', 'Durchfall', events(47, dose.diarrhea)),
      adverse('verstopfung', 'Verstopfung', events(37, dose.constipation)),
      adverse('abbruch', 'Behandlungsabbruch wegen Beschwerden oder Befunden', events(17, dose.discontinuation)),
      adverse('schwer', 'Schwerwiegendes unerwünschtes Ereignis', events(44, dose.serious)),
    ],
  };
}

const stepRegister = {
  title: 'ClinicalTrials.gov · STEP 2, Gewichtsziele und nicht schwerwiegende Ereignisse',
  url: 'https://clinicaltrials.gov/study/NCT03552757?tab=results',
};
const surmountRegister = {
  title: 'ClinicalTrials.gov · SURMOUNT-2, nicht schwerwiegende Ereignisse',
  url: 'https://clinicaltrials.gov/study/NCT04657003?tab=results',
};
const label = {
  title: 'FDA · SURMOUNT-2, Tabelle 2, Studie 2',
  url: 'https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/217806Orig1s041correctedlbl.pdf#page=16',
};

function registryEvents(source: Citation, week: number, placebo: number, n: number,
  rows: [id: string, label: string, control: number, treatment: number][]): Endpoint[] {
  return rows.map(([id, name, a, b]) => ({
    ...adverse(id, name + ' · nicht schwerwiegend', counts([a, placebo], [b, n]), 'Bis Woche ' + week + ' einschließlich Nachbeobachtung'),
    method: 'Nicht schwerwiegende Ereignisse laut Studienregister. Mindestens eine Dosis erhalten. Nicht gleichbedeutend mit allen oder nur durch die Behandlung verursachten Beschwerden.',
    source,
  }));
}

const type2 = 'Erwachsene mit Typ-2-Diabetes, BMI ab 27 und HbA1c von 7 bis 10 %.';

function step2Goal(percent: number, placebo: number, semaglutide: number): Endpoint {
  return {
    ...goal(percent, counts([placebo, 376], [semaglutide, 388]),
      'Personen mit Gewichtsmessung nach 68 Wochen. Andere Auswertungen, etwa in der Fachinformation, ergänzen fehlende Daten statistisch.',
      'Weitere Auswertung im Studienregister. Fehlende Messwerte können das Ergebnis verzerren.'),
    source: stepRegister,
  };
}

const step2: Trial = {
  design: 'trial', id: 'step-2', name: 'Semaglutid 2,4 mg oder Placebo', study: 'STEP 2',
  population: type2 + ' 1.210 Teilnehmende in drei Gruppen, davon 404 mit 2,4 mg Semaglutid und 403 mit Placebo.',
  control: 'Placebo', treatment: 'Semaglutid 2,4 mg', period: 'Nach 68 Wochen', per: 100,
  context: 'Doppelblind, zufällig zugeteilt: wöchentliche Injektion und begleitende Lebensstilmaßnahmen. Die weitere Gruppe mit 1 mg Semaglutid ist hier nicht dargestellt.',
  caution: 'Die Gewichtsziele beziehen sich auf die Personen mit Messwert. Die einzelnen Beschwerden betreffen nicht schwerwiegende Meldungen im Register bis Woche 75. Sie sind nicht direkt mit STEP 1 vergleichbar.',
  source: pubmed(33667417, 'Davies et al. · Lancet 2021'),
  references: [stepRegister],
  meanWeight: { control: -3.4, treatment: -9.6, difference: '−6,2 Prozentpunkte (95-%-KI −7,3 bis −5,2)' },
  endpoints: [
    goal(5, counts([107, 376], [267, 388]), 'Beobachtete Anteile in Woche 68, Placebo und Semaglutid 2,4 mg.',
      'Die modellierte Odds Ratio beträgt 4,88 (95-%-KI 3,58 bis 6,64). Fehlende Messwerte können die beobachteten Anteile verzerren.'),
    step2Goal(10, 31, 177), step2Goal(15, 12, 100), step2Goal(20, 6, 51),
    adverse('magen-darm', 'Magen-Darm-Beschwerden insgesamt', counts([138, 402], [256, 403]), 'In der Sicherheitsauswertung von STEP 2 (68 Wochen Behandlung)'),
    ...registryEvents(stepRegister, 75, 402, 403, [
      ['uebelkeit', 'Übelkeit', 37, 135], ['erbrechen', 'Erbrechen', 11, 86],
      ['durchfall', 'Durchfall', 48, 86], ['verstopfung', 'Verstopfung', 22, 70],
    ]),
  ],
};

const stepUpT2: Trial = {
  design: 'trial', id: 'step-up-t2d', name: 'Semaglutid 7,2 mg oder Placebo', study: 'STEP UP T2D',
  population: '512 Erwachsene mit Typ-2-Diabetes, BMI ab 30 und HbA1c von 7 bis 10 %. 307 erhielten 7,2 mg Semaglutid und 102 Placebo.',
  control: 'Placebo', treatment: 'Semaglutid 7,2 mg', period: 'Nach 72 Wochen', per: 100,
  context: 'Doppelblind, zufällige Zuteilung. Wöchentliche Injektionen mit begleitenden Lebensstilmaßnahmen. 103 weitere Personen erhielten 2,4 mg Semaglutid.',
  caution: 'Die Gruppen waren unterschiedlich groß. Hier ist nur der Vergleich mit Placebo gezeigt. Die Studie vergleicht nicht mit Tirzepatid oder mit anderen Diabetesmedikamenten.',
  source: pubmed(40961953, 'Lingvay et al. · Lancet Diabetes Endocrinol 2025'),
  references: [stepUpSource, stepUpSafety],
  meanWeight: { control: -3.9, treatment: -13.2, difference: '−9,3 Prozentpunkte (95-%-KI −11,0 bis −7,7)' },
  endpoints: [
    { ...goal(5, rates(34.7, 86.3), stepUpMethod, 'Odds Ratio 10,0 (95-%-KI 6,0 bis 16,9).'), source: stepUpSource },
    { ...goal(10, rates(11.6, 62.9), stepUpMethod, 'Odds Ratio 11,3 (95-%-KI 5,9 bis 21,4).'), source: stepUpSource },
    { ...goal(15, rates(7.4, 41.2), stepUpMethod, 'Odds Ratio 8,1 (95-%-KI 3,7 bis 17,7).'), source: stepUpSource },
    { ...goal(20, rates(2.1, 21.3), stepUpMethod, 'Odds Ratio 12,3 (95-%-KI 3,0 bis 51,0). Breites Intervall, ungenaue Schätzung.'), source: stepUpSource },
    adverse('magen-darm', 'Magen-Darm-Beschwerden', counts([26, 102], [163, 307]), stepUpWindow),
    adverse('missempfindung', 'Missempfindungen der Haut', counts([0, 102], [58, 307]), stepUpWindow),
    adverse('schwer', 'Schwerwiegendes unerwünschtes Ereignis', counts([9, 102], [28, 307]), stepUpWindow),
  ],
};

function surmount2(dose: 10 | 15): Trial {
  const high = dose === 15;
  const n = high ? 311 : 312;
  const target = (percent: number, placebo: number, active: number, interval: string) => ({
    ...goal(percent, estimates(placebo, active), trialPolicy,
      '95-%-KI für den modellierten Unterschied gegenüber Placebo: ' + interval + ' Prozentpunkte. Der Schätzwert kann durch Rundung von der einfachen Differenz abweichen.'),
    source: label,
  });
  return {
    design: 'trial', id: 'surmount-2-' + dose, study: 'SURMOUNT-2', name: `Tirzepatid ${dose} mg oder Placebo`,
    population: type2 + ` Von 938 Teilnehmenden wurden 315 Placebo und ${n} dieser Dosis zugeteilt.`,
    control: 'Placebo', treatment: `Tirzepatid ${dose} mg`, period: 'Nach 72 Wochen', per: 100,
    context: 'Zufällige Zuteilung, doppelblind: wöchentliche Injektion von Tirzepatid oder Placebo. Beide Dosierungen teilen dieselbe Placebogruppe.',
    caution: 'Gewichtsziele wurden auch nach Abbruch oder zusätzlicher Diabetesbehandlung ausgewertet. Für Beschwerden zeigt das Register nicht schwerwiegende Ereignisse bis Woche 76. Kein Direktvergleich mit Semaglutid.',
    source: pubmed(37385275, 'Garvey et al. · Lancet 2023'),
    references: [label, surmountRegister],
    meanWeight: {
      control: -3.2, treatment: high ? -14.7 : -12.8,
      difference: high ? '−11,6 Prozentpunkte (95-%-KI −13,0 bis −10,1)' : '−9,6 Prozentpunkte (95-%-KI −11,1 bis −8,1)',
    },
    endpoints: [
      target(5, 32.5, high ? 82.8 : 79.2, high ? '43,1 bis 57,8' : '39,5 bis 54,1'),
      target(10, 9.5, high ? 64.8 : 60.5, high ? '48,6 bis 62,0' : '44,4 bis 57,7'),
      target(15, 2.7, high ? 48 : 39.7, high ? '39,4 bis 51,4' : '31,1 bis 42,9'),
      target(20, 1, high ? 30.8 : 21.5, high ? '24,3 bis 35,0' : '15,7 bis 25,4'),
      ...registryEvents(surmountRegister, 76, 315, n, [
        ['uebelkeit', 'Übelkeit', 20, high ? 68 : 63], ['erbrechen', 'Erbrechen', 10, high ? 40 : 34],
        ['durchfall', 'Durchfall', 28, high ? 66 : 62], ['verstopfung', 'Verstopfung', 13, high ? 28 : 25],
      ]),
    ],
  };
}

export const weightPlaceboTrials = { semaglutide, tirzepatide: doses.map(tirzepatide) };
const withoutDiabetes = [semaglutide, stepUp, ...weightPlaceboTrials.tirzepatide];
const withDiabetes = [step2, stepUpT2, surmount2(10), surmount2(15)];
export const weightGroups = [
  { title: 'Ohne Diabetes', examples: [comparison, ...withoutDiabetes] },
  { title: 'Mit Typ-2-Diabetes', examples: withDiabetes },
];

export const weight: Topic = {
  id: 'gewicht', title: 'Adipositas',
  note: 'Ein Abnahmeziel bezieht sich auf das eigene Startgewicht. Die Zahlen sagen nicht, wie viel eine einzelne Person abnimmt oder nach dem Absetzen hält.',
  examples: [comparison, ...withoutDiabetes, ...withDiabetes],
  guidance: [ema('Wegovy'), ema('Mounjaro'), pubmed(42688617, 'Netzwerk-Metaanalyse · ohne Diabetes, 2026')],
};
