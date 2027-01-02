import { pubmed } from '../studies/sources';
import { doi, observed, type Medicine } from './shared';

const nogg = {
  title: 'NOGG · Osteoporosetherapie und Absetzen von Denosumab',
  url: 'https://www.nogg.org.uk/full-guideline/section-6-pharmacological-treatment-options',
};

export const alendronate: Medicine = {
  id: 'alendronat', name: 'Alendronat', aliases: 'Alendronsäure Fosamax Bisphosphonat',
  settings: [{
    id: 'fit', label: 'FIT', study: 'FIT', dose: 'täglich 5 mg, nach 2 Jahren 10 mg',
    population: 'Frauen nach den Wechseljahren, 54 bis 81 Jahre, mit niedriger Knochendichte am Schenkelhals und ohne Wirbelbruch.',
    period: 'im Mittel 4,2 Jahre', per: 1000,
    context: 'Die Studie prüfte die tägliche Einnahme, nicht 70 mg einmal wöchentlich. Ausgeschlossen waren unter anderem Frauen, die wegen Magenbeschwerden täglich Arzneimittel brauchten oder kürzlich ein Magen- oder Zwölffingerdarmgeschwür hatten.',
    sources: [pubmed(9875874, 'Cummings et al. · JAMA 1998'), {
      title: 'FIT · Volltext, Tab. 4',
      url: 'https://escholarship.org/content/qt8kb7z34h/qt8kb7z34h_noSplash_45822d16e4829d298d829861124456f1.pdf?t=ppfpiy#page=5',
    }, nogg],
    symptoms: observed(2218, 2214, [
      ['speiseroehre', 'Speiseröhrenentzündung', 10, 19],
      ['reflux', 'Saures Aufstoßen oder Reflux', 194, 204],
      ['bauch', 'Bauchschmerzen', 325, 322],
      ['magen', 'Ereignisse im oberen Verdauungstrakt insgesamt', 1047, 1052],
      ['abbruch', 'Dauerhafter Abbruch wegen unerwünschter Ereignisse', 227, 221],
    ]),
  }],
};

const horizon = {
  study: 'HORIZON-PFT', dose: '5 mg als jährliche Infusion',
  population: 'Frauen nach den Wechseljahren, 65 bis 89 Jahre, mit Osteoporose.',
  per: 1000 as const,
  sources: [doi('Black et al. · NEJM 2007, Tab. 3', '10.1056/NEJMoa067312'), nogg],
};

export const zoledronate: Medicine = {
  id: 'zoledronat', name: 'Zoledronat', aliases: 'Zoledronsäure Aclasta Bisphosphonat',
  settings: [{
    ...horizon, id: 'infusion', label: 'Nach Infusion', period: 'jeweils bis 3 Tage nach Infusion über 3 Jahre',
    context: 'Geplant waren drei jährliche Infusionen. Alle erhielten zusätzlich Calcium und Vitamin D. Pro Symptom zählen die Frauen, die es nach mindestens einer Infusion meldeten, nicht die Zahl der Infusionen. Die Beschwerden waren nach der ersten Gabe am häufigsten.',
    symptoms: observed(3852, 3862, [
      ['fieber', 'Fieber', 79, 621],
      ['muskel', 'Muskelschmerzen', 66, 365],
      ['grippe', 'Grippeähnliche Beschwerden', 61, 301],
      ['kopf', 'Kopfschmerzen', 90, 273],
      ['gelenk', 'Gelenkschmerzen', 76, 245],
    ]),
  }, {
    ...horizon, id: 'herz', label: 'Herzrhythmus', period: '3 Jahre',
    context: 'Zusätzlich zu Calcium und Vitamin D. Hier zählen Meldungen im gesamten Studienzeitraum, nicht nur kurz nach der Infusion. Die als schwerwiegend gemeldeten Fälle sind eine Teilgruppe der Gesamtzahl. Das Signal in dieser Studie ist kein sicherer Nachweis einer Ursache.',
    symptoms: observed(3852, 3862, [
      ['vorhofflimmern', 'Vorhofflimmern insgesamt', 73, 94],
      ['schwer', 'Als schwerwiegend gemeldetes Vorhofflimmern', 20, 50],
    ]),
  }],
};

export const denosumab: Medicine = {
  id: 'denosumab', name: 'Denosumab', aliases: 'Prolia',
  warning: 'Denosumab nicht eigenständig verschieben oder absetzen. Eine Anschlussbehandlung muss rechtzeitig ärztlich geplant werden.',
  settings: [{
    id: 'freedom', label: 'FREEDOM', study: 'FREEDOM', dose: '60 mg alle 6 Monate unter die Haut',
    population: 'Frauen nach den Wechseljahren, 60 bis 90 Jahre, mit Osteoporose.',
    period: '3 Jahre', per: 1000,
    context: 'Beide Gruppen erhielten Calcium und Vitamin D. Die Auswertung zur Sicherheit umfasst die behandelten Frauen. Schwere Hautinfektionen sind in den Gesamtzahlen enthalten. Die Auswahl bildet seltene Risiken nicht vollständig ab. Bei schwerer Nierenschwäche oder Dialyse ist das Risiko eines zu niedrigen Calciumspiegels besonders wichtig.',
    sources: [doi('Cummings et al. · NEJM 2009, Tab. 3 und Text', '10.1056/NEJMoa0809493'), {
      title: 'EMA · Prolia, Abschnitt 4.4, Calcium und Nierenfunktion',
      url: 'https://www.ema.europa.eu/en/documents/product-information/prolia-epar-product-information_en.pdf#page=4',
    }, nogg],
    symptoms: observed(3876, 3886, [
      ['ekzem', 'Ekzem', 65, 118],
      ['blaehungen', 'Blähungen', 53, 84],
      ['infektion', 'Infektion insgesamt', 2108, 2055],
      ['infektion-schwer', 'Schwerwiegende Infektion', 133, 159],
      ['haut', 'Bakterielle Hautinfektion (auch Wundrose)', 36, 47],
      ['haut-schwer', 'Schwerwiegende bakterielle Hautinfektion', 1, 12],
      ['abbruch', 'Abbruch wegen unerwünschter Ereignisse', 202, 192],
    ]),
  }],
};
