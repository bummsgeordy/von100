import { pubmed } from '../studies/sources';
import { doi, observed, type Medicine, type Setting, type Symptom } from './shared';

const embolism = { title: 'gesund.bund.de · Warnzeichen einer Lungenembolie', url: 'https://gesund.bund.de/lungenembolie' };
const warning = 'Plötzliche Atemnot oder Brustschmerzen können auf eine Lungenembolie hinweisen. Sofort 112 rufen.';
const bfarm = {
  title: 'BfArM und PEI · Bulletin März 2026, Tab. 1 mit Fußnoten',
  url: 'https://www.bfarm.de/DE/Aktuelles/Publikationen/Bulletin/Ausgaben/2026/1-2026.pdf?__blob=publicationFile#page=12',
};
const ema = {
  title: 'EMA · Blutgerinnsel mit und ohne kombinierte hormonale Verhütung',
  url: 'https://www.ema.europa.eu/en/medicines/human/referrals/combined-hormonal-contraceptives',
};
const miniReview = {
  title: 'Tepper et al. · Systematische Übersicht zu Gestagenen und Thrombosen',
  url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12381897/',
};
const vte = 'Tiefe Beinvenenthrombose oder Lungenembolie';
const registry = 'Frauen von 15 bis 49 Jahren in Dänemark, ohne frühere Thrombose oder Krebs.';
const registerArms = (label: string, note: string) => ({
  treatment: label, control: 'Ohne', note: note + ' Vergleich: ohne hormonelle Verhütung.',
});

function venousCombined(name: string, low: number, high: number): Setting {
  return {
    id: 'venen', label: 'Thrombose', cohort: 'Gefäße', study: 'BfArM / EMA',
    dose: name + ' mit Ethinylestradiol', period: '1 Jahr', observational: 'model',
    population: 'Nicht schwangere Frauen im gebärfähigen Alter.',
    arms: { treatment: 'Kombipille', control: 'Ohne', note: 'Geschätzte Spanne im Vergleich zu Frauen ohne kombinierte hormonelle Verhütung.' },
    context: 'Venöse Thromboembolien sind Blutgerinnsel in den Venen, zum Beispiel eine tiefe Beinvenenthrombose oder eine Lungenembolie. Die Spanne ist kein Konfidenzintervall. Das Risiko ist besonders im ersten Anwendungsjahr und beim Neustart nach mindestens vier Wochen Pause erhöht. Die Schätzung gilt nicht für reine Gestagenpillen.',
    sources: [bfarm, ema],
    symptoms: [{ id: 'vte', label: 'Venöse Thromboembolie', values: {
      type: 'published', per: 10000, control: 2, treatment: low, upper: high,
    } }],
  };
}

function venousMini(desogestrel: boolean): Setting {
  return {
    id: 'venen', label: 'Thrombose', cohort: 'Gefäße', study: 'Yonis et al. · JAMA 2025',
    dose: desogestrel ? 'Desogestrel allein' : 'Minipillen als Gruppe', period: '2011 bis 2021', observational: 'rate',
    population: registry,
    arms: registerArms(desogestrel ? 'Minipille' : 'Minipillen', desogestrel ? 'Rate unter Desogestrel.' :
      'Keine belastbare Einzelrate für Drospirenon. Daten vorwiegend zu anderen Gestagenen.'),
    context: 'Erste Diagnose in dänischen Registern. Schwangerschaft und Operationen wurden zeitweise ausgeklammert. Blutgerinnungsstörungen und weitere Vorerkrankungen waren Ausschlussgründe. Für Drospirenon allein lagen nur 18 Frauenjahre vor. Eine frühere Übersicht mit Recherche bis 2022 fand für Minipillen meist keinen Anstieg, bei unsicherer Datenlage. Die neuere Registerstudie fand höhere Raten, kann aber Störfaktoren nicht ausschließen.',
    sources: [pubmed(39928320, 'Yonis et al. · JAMA 2025, Tabelle und Ergebnisteil'), miniReview],
    symptoms: [{ id: 'vte', label: vte, values: { type: 'published', per: 10000, control: 2,
      treatment: desogestrel ? 3.7 : 3.6, difference: desogestrel ? 1.7 : 1.6,
      interval: desogestrel ? [0.5, 2.8] : [0.7, 2.6] } }],
  };
}

function arteries(mini: boolean): Setting {
  return {
    id: 'arterien', label: 'Schlaganfall & Herzinfarkt', cohort: 'Gefäße', study: 'Yonis et al. · BMJ 2025',
    dose: mini ? 'Minipillen als Gruppe' : 'Kombipillen als Gruppe', period: '1996 bis 2021', observational: 'rate',
    population: registry,
    arms: registerArms(mini ? 'Minipillen' : 'Kombipillen', 'Keine Einzelwerte für dieses Präparat.'),
    context: 'Erste im Krankenhaus festgestellte Ereignisse. Standardisierte Raten aus dänischen Registern, keine persönlichen Jahresrisiken. Die Auswahl der Verhütung kann selbst vom Gefäßrisiko abhängen. ' +
      (mini ? 'Beim Herzinfarkt ist auch kein Unterschied mit den Daten vereinbar. ' : '') +
      'Die Studie gibt die Differenzen getrennt von den gerundeten Raten an.',
    sources: [pubmed(39938934, 'Yonis et al. · BMJ 2025, Ergebnisse'), ...(mini ? [miniReview] : [])],
    symptoms: [
      { id: 'schlaganfall', label: 'Schlaganfall durch Gefäßverschluss', values: { type: 'published', per: 100000,
        control: 18, treatment: mini ? 33 : 39, difference: mini ? 15 : 21, interval: mini ? [6, 24] : [18, 24] } },
      { id: 'herzinfarkt', label: 'Herzinfarkt', values: { type: 'published', per: 100000,
        control: 8, treatment: mini ? 13 : 18, difference: mini ? 4 : 10, interval: mini ? [-1, 9] : [7, 12] } },
    ],
  };
}

// S4 reports modelled totals per 100,000, not observed counts. Keep its extra decimal place.
function breastRow(age: number, control: number, treatment: number): Symptom {
  return { id: 'ab-' + age, label: 'Brustkrebs · Einnahme mit ' + age + ' bis ' + (age + 4) + ' Jahren',
    values: { type: 'published', per: 100000, control, treatment } };
}

const breast: Setting = {
  id: 'brust', label: 'Brustkrebs', cohort: 'Krebs', study: 'Fitzpatrick et al. 2023',
  dose: '5 Jahre Einnahme', period: '15 Jahre ab Beginn', observational: 'model',
  population: 'Frauen in England mit und ohne hormonelle Verhütung.',
  arms: { treatment: 'Mit Pille', control: 'Ohne', note: 'Gemeinsames Modell für Mini- und Kombipillen, kein Einzelwert für dieses Präparat.' },
  context: 'Das Modell umfasst fünf Jahre mit Pille und zehn Jahre danach. Es kombiniert altersabhängige Grundrisiken und Beobachtungsstudien. Die Zeilen beschreiben unterschiedliche Altersgruppen, keine aufeinanderfolgenden Phasen. Eine schwedische Registerstudie fand je nach Wirkstoff unterschiedliche Zusammenhänge. Der Gruppenwert gilt nicht automatisch für jede Pille.',
  sources: [doi('Fitzpatrick et al. · PLOS Medicine 2023', '10.1371/journal.pmed.1004188'),
    doi('Originaltabelle S4 · Summen über 15 Jahre', '10.1371/journal.pmed.1004188.s009'),
    pubmed(41165687, 'Hadizadeh et al. · JAMA Oncology 2025, Unterschiede nach Wirkstoff')],
  symptoms: [breastRow(16, 84.1, 92.5), breastRow(20, 199, 220.2), breastRow(25, 504.7, 565.8),
    breastRow(30, 1072.3, 1210.3), breastRow(35, 1952.9, 2218)],
};
const historical = {
  treatment: 'Mit Pille', control: 'Ohne',
  note: 'Historische Daten, überwiegend zu Kombipillen. Vergleich mit Frauen ohne Pilleneinnahme. Keine Einzelwerte für heutige Präparate.',
};
const otherCancer: Setting = {
  id: 'organe', label: 'Eierstock & Gebärmutter', cohort: 'Krebs', study: 'Zwei Studienauswertungen',
  dose: '10 Jahre Einnahme', period: 'bis vor dem 75. Geburtstag', observational: 'model',
  population: 'Frauen in Ländern mit hohem Einkommen.', arms: historical,
  context: 'Zwei getrennte Auswertungen von 45 bzw. 36 epidemiologischen Studien. Frühere Pilleneinnahme war mit weniger Diagnosen verbunden. Die Zahlen beziehen sich nicht auf zehn Jahre Erkrankungsrisiko. Für reine Gestagenpillen wird daraus kein Schutz abgeleitet.',
  sources: [pubmed(18294997, 'Collaborative Group · The Lancet 2008, Eierstockkrebs'),
    pubmed(26254030, 'Collaborative Group · Lancet Oncology 2015, Gebärmutterschleimhaut')],
  symptoms: [
    { id: 'eierstock', label: 'Eierstockkrebs', values: { type: 'published', per: 100, control: 1.2, treatment: 0.8 } },
    { id: 'endometrium', label: 'Krebs der Gebärmutterschleimhaut', values: { type: 'published', per: 100, control: 2.3, treatment: 1.3 } },
  ],
};
const cervix: Setting = {
  id: 'zervix', label: 'Gebärmutterhals', cohort: 'Krebs', study: 'Lancet 2007',
  dose: 'Einnahme etwa von 20 bis 30 Jahren', period: 'bis zum Alter von 50 Jahren', observational: 'model',
  population: 'Frauen in Industrieländern vor breiter HPV-Impfung.', arms: historical,
  context: 'Auswertung von 24 Beobachtungsstudien. Es geht um invasiven Krebs, nicht um Vorstufen. Eine anhaltende Infektion mit Hochrisiko-HPV spielt die entscheidende Rolle. Impfung und Früherkennung verändern das heutige Ausgangsrisiko.',
  sources: [pubmed(17993361, 'International Collaboration · The Lancet 2007, Gebärmutterhalskrebs'),
    { title: 'WHO · HPV und Gebärmutterhalskrebs', url: 'https://www.who.int/news-room/fact-sheets/detail/cervical-cancer' }],
  symptoms: [{ id: 'zervix', label: 'Gebärmutterhalskrebs', values: { type: 'published', per: 1000, control: 3.8, treatment: 4.5 } }],
};

// The selected product is always on the left. Reverse the original trial arms together.
type TrialRow = [string, string, number, number];
function direct(first: boolean, n: number, m: number, rows: TrialRow[]) {
  return first ? observed(m, n, rows.map(([id, label, a, b]) => [id, label, b, a])) : observed(n, m, rows);
}

function miniPill(desogestrel: boolean): Medicine {
  const name = desogestrel ? 'Desogestrel' : 'Drospirenon';
  const arms = {
    treatment: name, control: desogestrel ? 'Drospirenon' : 'Desogestrel',
    note: 'Zwei Minipillen: Desogestrel 75 µg durchgehend oder Drospirenon 4 mg an 24 von 28 Tagen.',
  };
  const study = { arms, study: 'CF111/302', cohort: 'Beschwerden' as const,
    dose: desogestrel ? '75 µg täglich' : '4 mg, Schema 24/4',
    population: 'Gesunde Frauen von 18 bis 45 Jahren mit Blutdruck unter 140/90 mmHg.' };
  const bleedingSource = doi('Palacios et al. · 2019, Tab. 3 und 4', '10.1007/s00404-019-05340-4');
  const bleeding = (late: boolean): Setting => ({
    ...study, id: late ? 'spaet' : 'frueh', label: late ? 'Zyklus 7–9' : 'Zyklus 2–4',
    period: late ? 'Zyklen 7 bis 9' : 'Zyklen 2 bis 4',
    context: 'Blutungstagebücher aus der gleichen randomisierten Studie. Es zählen nur auswertbare Tagebücher. Später lagen weniger vor, die Gruppen sind daher nicht über die Zeit direkt vergleichbar. Bei durchgehender Einnahme von Desogestrel gilt jede Blutung als ungeplant. Bei Drospirenon sind Blutungen rund um die Einnahmepause teilweise geplant.',
    sources: [bleedingSource],
    symptoms: direct(!desogestrel, late ? 374 : 527, late ? 137 : 222, [
      ['blutung', 'Blutung oder Schmierblutung', late ? 274 : 421, late ? 93 : 192],
      ['ungeplant', 'Ungeplante Blutung oder Schmierblutung', late ? 243 : 358, late ? 93 : 192],
    ]),
  });
  return {
    id: name.toLowerCase(), name, pill: 'Minipille', aliases: 'Gestagenpille östrogenfrei Verhütung ' + (desogestrel ? 'Cerazette' : 'Slinda'),
    settings: [{
      ...study, id: 'alltag', label: 'Alle Zyklen', period: '9 Zyklen',
      context: 'Randomisierte Doppelblindstudie. Unerwünschte Ereignisse im Sicherheitsbericht sind nicht dasselbe wie jede im Tagebuch notierte Blutung. Gezählt sind betroffene Frauen, nicht die Zahl einzelner Meldungen. Für seltene Risiken war die Studie zu klein.',
      sources: [{ title: 'Studienbericht CF111/302 · Tab. 49, S. 98',
        url: 'https://clinical-information.canada.ca/ci-rc-vu.pdf?file=m5%2F53-clin-stud-rep%2F535-rep-effic-safety-stud%2Fpregnancy-prevention%2F5351-stud-rep-contr%2Fstudy-report.pdf&id=242176#page=98' }, bleedingSource],
      symptoms: direct(!desogestrel, 858, 332, [
        ['blutung', 'Als unerwünscht gemeldete vaginale Blutung', 32, 24],
        ['kopf', 'Kopfschmerzen', 38, 17], ['akne', 'Akne', 27, 19], ['gewicht', 'Gewichtszunahme', 21, 6],
      ]),
    }, bleeding(false), bleeding(true), venousMini(desogestrel), arteries(true), {
      ...breast,
      context: breast.context + ' Für Eierstock-, Gebärmutterschleimhaut- und Gebärmutterhalskrebs fehlen hier ausreichend belastbare absolute Zahlen für reine Gestagenpillen. Die historischen Zahlen zu Kombipillen sind nicht übertragbar.',
    }],
  };
}

const levonorgestrel: Setting = {
  id: 'alltag', label: 'Beschwerden', cohort: 'Beschwerden', study: 'Zwei Akne-Studien', period: '6 Zyklen',
  dose: 'Levonorgestrel 100 µg + Ethinylestradiol 20 µg',
  population: 'Frauen mit mittelschwerer Akne.',
  context: 'Zwei randomisierte Studien mit einem Scheinmedikament. Hier zählen die 349 und 355 Frauen der Sicherheitsauswertung, nicht alle 721 randomisierten Frauen. Bei Zwischenblutungen verwenden wir die Fallzahlen der Tabelle; der gedruckte Prozentwert passt nicht exakt zum Nenner.',
  sources: [{ title: 'Alesse · Kanadische Produktinformation, Tab. 2, Studien 900 und 901',
    url: 'https://pdf.hres.ca/dpd_pm/00042160.PDF#page=18' }],
  symptoms: observed(355, 349, [
    ['blutung', 'Zwischenblutung', 14, 77], ['kopf', 'Kopfschmerzen', 107, 110],
    ['uebelkeit', 'Übelkeit', 40, 49], ['brust', 'Schmerzen in der Brustdrüse', 11, 16],
    ['bauch', 'Bauchschmerzen', 24, 27], ['regel', 'Regelschmerzen', 39, 27],
  ]),
};
const dienogest: Setting = {
  id: 'alltag', label: 'Beschwerden', cohort: 'Beschwerden', study: 'Palombo-Kinne et al. 2009', period: '6 Zyklen',
  dose: 'Dienogest 2 mg + Ethinylestradiol 30 µg',
  population: 'Frauen von 16 bis 45 Jahren mit leichter bis mittelschwerer Akne.',
  context: 'Randomisierte Doppelblindstudie. Gezeigt werden die Kombipille und das Scheinmedikament, nicht die dritte Gruppe mit Cyproteronacetat. Striche in der Quelle wurden nicht als null Fälle interpretiert. Nicht übertragbar auf Dienogest allein zur Behandlung der Endometriose.',
  sources: [pubmed(19272497, 'Palombo-Kinne et al. · Originalstudie'), {
    title: 'EMA · Sicherheitsauswertung A28501, Tab. 3',
    url: 'https://www.ema.europa.eu/en/documents/referral/dienogest-ethinylestradiol-article-31-referral-assessment-report_en.pdf#page=15',
  }],
  symptoms: observed(264, 525, [
    ['uebelkeit', 'Übelkeit', 7, 22], ['kopf', 'Kopfschmerzen', 14, 28],
    ['erbrechen', 'Erbrechen', 5, 16], ['gesamt', 'Mindestens ein unerwünschtes Ereignis', 86, 170],
  ]),
};

function headToHead(cma: boolean): Setting {
  return {
    id: 'alltag', label: 'Beschwerden', cohort: 'Beschwerden', study: 'Jaisamrarn et al. 2018', period: '6 Zyklen',
    dose: (cma ? 'Chlormadinonacetat 2 mg' : 'Drospirenon 3 mg') + ' + Ethinylestradiol 30 µg',
    population: 'Frauen von 18 bis 45 Jahren mit Akne und Regelschmerzen in Thailand.',
    arms: { treatment: cma ? 'Chlormadinon' : 'Drospirenon', control: cma ? 'Drospirenon' : 'Chlormadinon',
      note: 'Beide Kombipillen enthielten 30 µg Ethinylestradiol, dazu 2 mg Chlormadinonacetat oder 3 mg Drospirenon.' },
    context: 'Randomisierte Studie in Bangkok mit 90 Frauen je Gruppe, Schema 21/7. Nur die Untersuchenden waren verblindet. Die Studie war klein und auf Akne und Regelschmerzen ausgerichtet. Ähnliche Zahlen belegen keine gleich gute Verträglichkeit.',
    sources: [{ title: 'Jaisamrarn und Santibenchakul · 2018, Tab. 5', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5891982/' }],
    symptoms: direct(cma, 90, 90, [
      ['kopf', 'Kopfschmerzen', 6, 9], ['uebelkeit', 'Übelkeit', 9, 8],
      ['brust', 'Schmerzen in der Brustdrüse', 12, 12], ['schwindel', 'Schwindel', 11, 11],
      ['bauch', 'Bauchschmerzen', 2, 0],
    ]),
  };
}

function combined(name: string, brand: string, daily: Setting, low: number, high: number): Medicine {
  return {
    id: name.toLowerCase() + '-ee', name: name + ' + EE', pill: 'Kombipille',
    aliases: brand + ' Ethinylestradiol Östrogen Verhütung', warning,
    settings: [daily, venousCombined(name, low, high), arteries(false), breast, otherCancer, cervix]
      .map(setting => ({ ...setting, sources: [...setting.sources, embolism] })),
  };
}

export const pills = [
  miniPill(true), miniPill(false),
  combined('Chlormadinon', 'Belara Chlormadinonacetat', headToHead(true), 6, 9),
  combined('Dienogest', 'Valette', dienogest, 8, 11),
  combined('Drospirenon', 'Yasmin', headToHead(false), 9, 12),
  combined('Levonorgestrel', 'Levomin 20 Leios', levonorgestrel, 5, 7),
];
