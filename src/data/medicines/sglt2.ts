import { rates } from '../studies/sources';
import { dailyMed, doi, observed, percentages, type Medicine, type Setting, type Symptom } from './shared';

const warning = 'Bei Übelkeit, Erbrechen, Bauchschmerzen oder tiefer, schneller Atmung sofort ärztliche Hilfe suchen. Eine Übersäuerung des Blutes (Ketoazidose) ist auch ohne stark erhöhten Blutzucker möglich.';
const safety = {
  title: 'EMA · Warnzeichen einer Ketoazidose',
  url: 'https://www.ema.europa.eu/en/news/ema-confirms-recommendations-minimise-ketoacidosis-risk-sglt2-inhibitors-diabetes',
};
const groups = 'Die Kategorie Genitalinfektionen umfasst vor allem Pilzinfektionen, aber auch andere Meldungen. In diesen beiden Zeilen zählen nur Frauen bzw. nur Männer. Die übrigen Zeilen beziehen sich auf alle Teilnehmenden. Die Werte gelten nicht automatisch für Menschen ohne Diabetes.';

function genital(sex: 'Frauen' | 'Männer', control: number, treatment: number, nControl: number, nTreatment: number): Symptom {
  return {
    id: sex === 'Frauen' ? 'frauen' : 'maenner',
    label: sex === 'Frauen' ? 'Genitalinfektion bei Frauen' : 'Genitalinfektion bei Männern',
    values: rates(control, treatment), subgroup: 'Nur ' + sex + ': ' + nTreatment + ' mit Wirkstoff, ' + nControl + ' mit Placebo.',
  };
}

function shortEmpa(dose: 10 | 25): Setting {
  const low = dose === 10;
  return {
    id: 'kurz-' + dose, label: dose + ' mg', study: '5 Studien', dose: dose + ' mg täglich',
    population: 'Erwachsene mit Typ-2-Diabetes, im Mittel 56 Jahre alt.',
    period: '18 bis 24 Wochen', per: 1000,
    context: 'Eine Studie mit alleiniger Gabe, vier als Zusatztherapie. Mittlere Einnahmedauer 23 Wochen. ' +
      (low ? '999' : '977') + ' mit Empagliflozin, 995 mit Placebo. Zu Harnwegsinfekten zählten auch Bakterien im Urin ohne Beschwerden. ' + groups,
    sources: [dailyMed('Jardiance, Tab. 2', '59ed43d9-b4e0-72a2-e063-6394a90a327d'), safety],
    symptoms: [
      genital('Frauen', 1.5, low ? 5.4 : 6.4, 481, low ? 443 : 420),
      genital('Männer', 0.4, low ? 3.1 : 1.6, 514, low ? 556 : 557),
      ...percentages([
        ['harnwege', 'Harnwegsinfekt', 7.6, low ? 9.3 : 7.6],
        ['wasserlassen', 'Vermehrtes Wasserlassen', 1, low ? 3.4 : 3.2],
        ['uebelkeit', 'Übelkeit', 1.4, low ? 2.3 : 1.1],
      ]),
    ],
  };
}

export const empagliflozin: Medicine = {
  id: 'empagliflozin', name: 'Empagliflozin', aliases: 'Jardiance SGLT2', warning,
  settings: [shortEmpa(10), shortEmpa(25), {
    id: 'empa-reg', label: 'Langzeit', study: 'EMPA-REG OUTCOME', dose: '10 oder 25 mg täglich',
    population: 'Erwachsene mit Typ-2-Diabetes und bestehender Herz-Kreislauf-Erkrankung.',
    period: 'Behandlung im Median 2,6 Jahre', per: 1000,
    context: 'Beide Dosen zusammen, zusätzlich zur üblichen Behandlung. Nierenfunktion zu Beginn: eGFR mindestens 30 ml/min/1,73 m². Die Sicherheitstabelle zählt Ereignisse bis sieben Tage nach der letzten Dosis. Die Nachbeobachtung insgesamt dauerte im Median 3,1 Jahre.',
    sources: [doi('Zinman et al. · NEJM 2015, Tab. 2', '10.1056/NEJMoa1504720'), safety],
    symptoms: observed(2333, 4687, [
      ['genital', 'Genitalinfektion', 42, 301],
      ['harnwege', 'Harnwegsinfekt', 423, 842],
      ['kompliziert', 'Komplizierter Harnwegsinfekt', 41, 82],
      ['volumen', 'Anzeichen von Flüssigkeitsmangel', 115, 239],
      ['niere', 'Akute Nierenschädigung', 37, 45],
      ['ketoazidose', 'Diabetische Ketoazidose', 1, 4],
      ['bruch', 'Knochenbruch', 91, 179],
    ]),
  }],
};

export const dapagliflozin: Medicine = {
  id: 'dapagliflozin', name: 'Dapagliflozin', aliases: 'Forxiga Farxiga SGLT2', warning,
  settings: [{
    id: 'kurz', label: 'Kurzzeit', study: '12 Studien', dose: '10 mg täglich', period: '12 bis 24 Wochen', per: 1000,
    population: 'Erwachsene mit Typ-2-Diabetes, im Mittel 55 Jahre alt.',
    context: 'Vier Studien mit alleiniger Gabe, acht als Zusatztherapie. Mittlere Einnahmedauer 21 Wochen. 1.193 mit Dapagliflozin, 1.393 mit Placebo. Die Nierenfunktion war meist normal oder leicht eingeschränkt. ' + groups,
    sources: [dailyMed('Farxiga, Tab. 1', 'ef9e9c8c-5460-4193-952a-0c249dd071bd'), safety],
    symptoms: [
      genital('Frauen', 1.5, 6.9, 677, 598),
      genital('Männer', 0.3, 2.7, 716, 595),
      ...percentages([
        ['harnwege', 'Harnwegsinfekt', 3.7, 4.3],
        ['wasserlassen', 'Vermehrtes Wasserlassen', 1.7, 3.8],
        ['beschwerden', 'Beschwerden beim Wasserlassen', 0.7, 2.1],
      ]),
    ],
  }, {
    id: 'declare', label: 'Langzeit', study: 'DECLARE-TIMI 58', dose: '10 mg täglich',
    population: 'Erwachsene mit Typ-2-Diabetes und Gefäßerkrankung oder mehreren Herz-Kreislauf-Risikofaktoren.',
    period: 'im Median 4,2 Jahre', per: 1000,
    context: 'Nach einer vier- bis achtwöchigen Vorphase mit Placebo. Hier zählen nur Personen, die mindestens eine Studiendosis erhielten. Anders als in den Kurzzeitstudien wurden bei Genitalinfektionen nur schwerwiegende Fälle oder solche mit Therapieabbruch erfasst.',
    sources: [doi('Wiviott et al. · NEJM 2019, Tab. 2', '10.1056/NEJMoa1812389'), safety],
    symptoms: observed(8569, 8574, [
      ['genital', 'Genitalinfektion: schwerwiegend oder mit Therapieabbruch', 9, 76],
      ['ketoazidose', 'Diabetische Ketoazidose', 12, 27],
      ['volumen', 'Anzeichen von Flüssigkeitsmangel', 207, 213],
      ['niere', 'Akute Nierenschädigung', 175, 125],
      ['unterzuckerung', 'Schwere Unterzuckerung', 83, 58],
      ['abbruch', 'Abbruch wegen unerwünschter Ereignisse', 592, 693],
    ]),
  }],
};
