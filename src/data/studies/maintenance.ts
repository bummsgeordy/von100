import type { Endpoint, Topic, Trial } from '../../types/study';
import { counts, ema, estimates, harmUncertainty, pubmed, rates } from './sources';

const entry = 'Erwachsene ohne Diabetes, BMI ab 30 oder ab 27 mit gewichtsbezogener Begleiterkrankung.';
const placebo = 'Wechsel zu Placebo';
const maintained = 'Mindestens 80 % der Abnahme gehalten';
const threshold = 'Wer zuvor 10 kg verloren hatte, wog am Ende noch mindestens 8 kg weniger als zu Beginn.';
const stepWindow = 'Ab Woche 20 unter Studienmedikation, einschließlich bis zu 49 Tagen nach der letzten Gabe';
const phase4 = 'Woche 36 bis 88 und vier Wochen Sicherheitsnachbeobachtung';

function safety(id: string, label: string, values: Endpoint['values'], period: string): Endpoint {
  return {
    id, label, values, period, kind: 'harm',
    method: 'Mindestens ein neu erfasstes Ereignis nach der Zuteilung. Beschwerden aus der gemeinsamen Anfangsphase sind hier nicht mitgezählt.',
    uncertainty: harmUncertainty,
  };
}

const step: Trial = {
  design: 'trial', id: 'step-4', name: 'Semaglutid fortführen oder absetzen', study: 'STEP 4',
  population: entry + ' Von 902 erreichten 803 die Dosis von 2,4 mg Semaglutid pro Woche und wurden nach 20 Wochen zufällig aufgeteilt.',
  control: placebo, treatment: 'Weiter Semaglutid', period: 'In den nächsten 48 Wochen (Woche 20 bis 68)', per: 100,
  context: 'Nach durchschnittlich 10,6 % Abnahme erhielten 268 Personen Placebo und 535 weiter Semaglutid. Beide Gruppen wurden zu Ernährung und Bewegung beraten. Schon eine kleine Zunahme zählte, auch unter dem ursprünglichen Gewicht.',
  caution: 'Die Zahlen gelten nicht für alle, die eine Therapie beginnen. Wer die Anfangsphase nicht abschloss, fehlt im Vergleich.',
  source: { title: 'Rubino et al. · JAMA 2021, Tabellen 2 und 3', url: 'https://jamanetwork.com/journals/jama/fullarticle/2777886' },
  references: [pubmed(33755728, 'STEP 4 · PubMed')],
  meanWeight: { control: 6.9, treatment: -7.9, difference: '−14,8 Prozentpunkte (95-%-KI −16,0 bis −13,5)' },
  endpoints: [
    { id: 'zunahme', label: 'Erneute Gewichtszunahme', kind: 'event', values: rates(82.4, 15.2),
      subgroup: 'Personen mit auswertbaren Gewichtsmessungen.',
      method: 'Gewicht in Woche 68 höher als in Woche 20. Berichtete Anteile mit beobachteten Werten: 206 bzw. 79 Personen mit Zunahme. Nicht durch alle zufällig Zugewiesenen teilen.',
      uncertainty: 'Ergänzender Endpunkt (p < 0,001). Die Hauptfrage war die mittlere Gewichtsänderung nach Zuteilung.' },
    safety('magen-darm', 'Magen-Darm-Beschwerden', counts([70, 268], [224, 535]), stepWindow),
    safety('uebelkeit', 'Übelkeit', counts([13, 268], [75, 535]), stepWindow),
    safety('abbruch', 'Abbruch wegen unerwünschter Ereignisse', counts([6, 268], [13, 535]), stepWindow),
  ],
};

const surmount: Trial = {
  design: 'trial', id: 'surmount-4', name: 'Tirzepatid fortführen oder absetzen', study: 'SURMOUNT-4',
  population: entry + ' Von 783 wurden nach 36 Wochen Tirzepatid 670 Personen zufällig auf zwei gleich große Gruppen verteilt.',
  control: placebo, treatment: 'Weiter Tirzepatid', period: 'Nach weiteren 52 Wochen (Woche 36 bis 88)', per: 100,
  context: 'Nach im Mittel 20,9 % Abnahme erhielten beide Gruppen weiter Lebensstilberatung. Eine Gruppe blieb bei der vertragenen Dosis von 10 oder 15 mg pro Woche. ' + threshold,
  caution: 'Die 80 % beziehen sich auf die zuvor verlorenen Kilos, nicht auf das gesamte Körpergewicht. Über die erste Zeit des Aufdosierens sagen die Nebenwirkungszahlen nichts aus.',
  source: { title: 'Aronne et al. · JAMA 2024, Tabellen 2 und 3', url: 'https://jamanetwork.com/journals/jama/fullarticle/2812936' },
  meanWeight: { control: 14, treatment: -5.5, difference: '−19,4 Prozentpunkte (95-%-KI −21,2 bis −17,7)' },
  endpoints: [
    { id: 'halten', label: maintained, kind: 'goal', values: estimates(16.6, 89.5),
      method: 'Vorgeplanter sekundärer Endpunkt, 335 je Gruppe. Die Analyse berücksichtigt auch Therapieabbrüche und fehlende Werte. Hauptendpunkt war die mittlere Änderung ab Woche 36.',
      uncertainty: 'Odds Ratio 44,0 (95-%-KI 24,9 bis 77,5). Das ist kein Risikoverhältnis.' },
    safety('durchfall', 'Durchfall', counts([16, 335], [36, 335]), phase4),
    safety('uebelkeit', 'Übelkeit', counts([9, 335], [27, 335]), phase4),
    safety('abbruch', 'Abbruch wegen unerwünschter Ereignisse', counts([3, 335], [6, 335]), phase4),
    safety('schwer', 'Schwerwiegendes unerwünschtes Ereignis', counts([10, 335], [10, 335]), phase4),
  ],
};

const horn = { title: 'Horn et al. · Lancet 2026, Tabellen 2 und 3', url: 'https://www.sciencedirect.com/science/article/pii/S0140673626006562' };

function maintain(reduced: boolean): Trial {
  const phase = 'In der 52-wöchigen Erhaltungsphase (Woche 60 bis 112)';
  const n = reduced ? 142 : 139;
  const tolerability = (id: string, label: string, a: number, b: number, interval: string, inconclusive: boolean): Endpoint => ({
    id, label, kind: 'harm', values: counts([a, 91], [b, n]),
    period: 'Ab Woche 60 bis Woche 112, nur bis zur möglichen Zusatzbehandlung',
    method: 'Unter der Studienbehandlung neu aufgetreten. Daten nach Beginn einer zusätzlichen Behandlung mit Tirzepatid wurden ausgeschlossen. Die Erfassungsdauer kann deshalb variieren.',
    subgroup: 'Alle mit mindestens einer Dosis in der Erhaltungsphase, auch ohne Gewichtsplateau.',
    uncertainty: 'Differenz gegenüber Placebo in Prozentpunkten (95-%-KI): ' + interval + '. Beschreibende Sicherheitsanalyse.',
    inconclusive,
  });
  return {
    design: 'trial', id: reduced ? 'maintain-5' : 'maintain-mtd',
    name: reduced ? 'Tirzepatid: auf 5 mg reduzieren oder absetzen' : 'Tirzepatid: bei 10 oder 15 mg bleiben oder absetzen',
    study: 'SURMOUNT-MAINTAIN',
    population: entry + ' In den USA wurden nach 60 Wochen 378 von 441 Personen mit mindestens 5 % Gewichtsabnahme und stabiler Dosis von 10 oder 15 mg Tirzepatid zufällig auf drei Gruppen verteilt.',
    control: placebo, treatment: reduced ? 'Tirzepatid 5 mg' : 'Tirzepatid 10 oder 15 mg',
    per: 100, period: phase,
    context: 'Die drei Gruppen erhielten wöchentlich Placebo (94), 5 mg (144) oder die bisherige Dosis (140). Ab Woche 84 war bei deutlicher Wiederzunahme eine erneute Behandlung nach Studienplan möglich. ' + threshold,
    caution: 'Beide Vergleiche nutzen dieselbe Placebogruppe. Die NNT zum Gewicht gilt nur bei vorherigem Plateau. Daraus folgt keine Empfehlung zur Dosisänderung.',
    source: horn, references: [
      pubmed(42119587, 'SURMOUNT-MAINTAIN · PubMed'),
      { title: 'Studienplan · Obesity 2025', url: 'https://onlinelibrary.wiley.com/doi/full/10.1002/oby.70014' },
    ],
    meanWeight: {
      control: 15.2, treatment: reduced ? 7 : -0.2,
      difference: reduced ? '−8,2 Prozentpunkte (95-%-KI −10,1 bis −6,2)' : '−15,4 Prozentpunkte (95-%-KI −17,5 bis −13,4)',
      population: 'Die Mittelwerte ab Woche 60 schließen auch Personen ohne Gewichtsplateau ein.',
    },
    endpoints: [
      { id: 'halten', label: maintained, kind: 'goal', values: estimates(10.4, reduced ? 42.4 : 77.5),
        subgroup: 'Nur bei Gewichtsplateau: weniger als 5 % Änderung von Woche 48 bis 60.',
        method: 'Vorgeplanter sekundärer Endpunkt in Woche 112. Modellierte Anteile, nicht die unbereinigten Häufigkeiten. Primär wurde die mittlere Gewichtsänderung seit Woche 0 untersucht.',
        uncertainty: 'Unterschied in Prozentpunkten: ' + (reduced ? '32,0 (95-%-KI 21,0 bis 43,0).' : '67,1 (95-%-KI 56,7 bis 77,5).') },
      tolerability('uebelkeit', 'Übelkeit', 2, reduced ? 6 : 8, reduced ? '2,0 (−2,4 bis 6,5)' : '3,6 (−1,3 bis 8,5)', true),
      tolerability('durchfall', 'Durchfall', 1, reduced ? 7 : 10, reduced ? '3,8 (−0,3 bis 8,0)' : '6,1 (1,3 bis 10,9)', reduced),
      tolerability('erbrechen', 'Erbrechen', 0, reduced ? 1 : 9, reduced ? '0,7 (−0,7 bis 2,1)' : '6,5 (2,4 bis 10,6)', reduced),
    ],
  };
}

export const maintenance: Topic = {
  id: 'gewicht-halten', title: 'Gewicht halten', reviewed: '28.12.2026',
  note: 'Die Vergleichsgruppen wechseln nach gemeinsamer Vorbehandlung zu Placebo. Die mittlere Gewichtsänderung bezieht sich hier auf den Zeitpunkt des Wechsels.',
  examples: [step, surmount, maintain(true), maintain(false)],
  guidance: [ema('Wegovy'), ema('Mounjaro')],
};
