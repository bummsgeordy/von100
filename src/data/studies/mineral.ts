import type { Topic } from '../../types/study';
import { counts, ema, pubmed, rates } from './sources';

const dst = { title: 'Lee et al. · JAMA Network Open 2024', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11555552/' };
const fractures = { title: 'Lundstam et al. · JBMR 2023, Frakturanalyse', url: 'https://onlinelibrary.wiley.com/doi/full/10.1002/jbmr.4763' };
const mortality = pubmed(35436153, 'Pretorius et al. · Annals of Internal Medicine 2022');

export const afterDenosumab: Topic = {
  id: 'nach-denosumab', title: 'Nach Denosumab', reviewed: '28.12.2026',
  note: 'Denosumab nicht eigenständig verschieben oder absetzen. Eine Anschlussbehandlung muss rechtzeitig ärztlich geplant werden. Ein Wechsel ist keine unbehandelte Pause.',
  examples: [
    {
      design: 'trial', id: 'dst', name: 'Denosumab fortsetzen oder zu Zoledronat wechseln', study: 'DST · erstes Jahr',
      population: '101 Personen in Taiwan ab 50 Jahren, davon 95 Frauen nach den Wechseljahren. Mindestens zwei Jahre Denosumab, keine frühere andere Osteoporosetherapie. 87 hatten bereits einen Wirbelbruch.',
      control: 'Weiter Denosumab', treatment: 'Wechsel zu Zoledronat', period: 'Im ersten Jahr nach Zuteilung', per: 100,
      context: 'Offene Studie. 25 Personen erhielten weiter halbjährlich Denosumab. 76 erhielten sechs Monate nach der letzten Denosumab-Gabe einmal 5 mg Zoledronat als Infusion. Alle drei Personen mit neuem Wirbelbruch hatten schon früher einen Wirbelbruch.',
      caution: 'Nur drei Betroffene. Die Studie war auf Knochendichte ausgelegt, nicht auf den Nachweis von Frakturunterschieden. Ab dem zweiten Jahr unterschieden sich die Anschlussstrategien.',
      source: dst,
      references: [pubmed(41058078, 'DST · vier Strategien im zweiten Jahr'), pubmed(42786015, 'DST · Verlängerung im dritten Jahr')],
      endpoints: [{
        id: 'wirbel', label: 'Neuer Wirbelbruch', kind: 'event', values: counts([0, 25], [3, 76]), inconclusive: true,
        method: 'Sekundärer Endpunkt. Jährliche Röntgenkontrolle und bei Bedarf. Drei zunächst gleich behandelte Wechselgruppen wurden für das erste Jahr zusammengefasst. Nenner nach Zuteilung, nicht nur mit abschließender Messung.',
        uncertainty: 'Nicht alle schlossen die Nachbeobachtung ab. Aus dem Unterschied lässt sich kein verlässlicher Nachteil des Wechsels ableiten.',
        interpretation: 'Die NNTH beruht auf nur drei Fällen und ist kein Nachweis, dass Zoledronat Brüche verursacht.',
      }],
      followUp: [{
        title: 'Was geschah mit der Knochendichte?',
        text: 'An der Lendenwirbelsäule stieg die Knochendichte unter Denosumab im Median um 1,30 %. Nach dem Wechsel sank sie um 0,68 % (Vergleich nach einem Jahr, p = 0,03). An Hüfte und Schenkelhals war kein Unterschied gesichert. Diese Messwerte sind keine Bruchrisiken.',
        source: dst,
      }],
    },
    {
      design: 'observation', id: 'freedom-stopp', name: 'Mehrere Wirbelbrüche nach dem Absetzen', study: 'FREEDOM · Nachanalyse 2022',
      population: '475 Frauen nach den Wechseljahren mit auswertbaren Röntgenaufnahmen nach Absetzen von Denosumab. Die Nachbeobachtung dieser Auswertung begann sieben Monate nach der letzten Dosis.',
      result: '34 von 475 Frauen hatten mindestens zwei neue Wirbelbrüche. Mindestens einen hatten 56 von 475.',
      followUp: 'Nach höchstens drei Jahren Vorbehandlung: 3,8 % mit mehreren Wirbelbrüchen unter 262 Frauen. Nach mehr als drei Jahren: 11,3 % unter 213 Frauen. Nachbeobachtung im Median 14,0 bzw. 9,3 Monate, keine Jahresrisiken.',
      context: 'Die Behandlungsdauer wurde nicht ausgelost. Die Gruppen unterschieden sich auch im Alter und bei den Abständen zwischen den Röntgenaufnahmen.',
      caution: 'Die Studie verglich hier keine festgelegten Anschlusstherapien. Keine NNT aus den unterschiedlichen Zeiträumen oder aus Raten pro Personenjahr.',
      source: { title: 'Cosman et al. · JBMR 2022, Tabellen 2 und 3, Abb. 2', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10092421/' },
    },
  ],
  guidance: [
    { title: 'NOGG · Therapieplanung, Abschnitt 6', url: 'https://www.nogg.org.uk/full-guideline/section-6-pharmacological-treatment-options' },
    pubmed(43140950, 'Anschlussbehandlung · systematische Übersicht 2026'), ema('Prolia'),
  ],
};

export const parathyroid: Topic = {
  id: 'phpt', title: 'Nebenschilddrüsen', reviewed: '28.12.2026',
  note: 'Primärer Hyperparathyreoidismus: Die Nebenschilddrüsen bilden zu viel Parathormon. SIPH untersuchte nur milde Verläufe. Bei Nierensteinen oder deutlichen Organschäden gelten andere Voraussetzungen.',
  examples: [
    {
      design: 'trial', id: 'siph', study: 'SIPH · 10 Jahre', name: 'Milder primärer Hyperparathyreoidismus: operieren oder beobachten?',
      population: '191 Personen von 50 bis 80 Jahren in Skandinavien mit milder, unbehandelter Erkrankung. Albuminkorrigiertes Kalzium 2,60 bis 2,80 mmol/l. Keine Nierensteine, keine familiäre Form, Kreatinin höchstens 130 µmol/l.',
      control: 'Beobachtung', treatment: 'Operation', period: 'In 10 Jahren', per: 100,
      source: fractures, references: [mortality],
      context: '96 Personen wurden der Beobachtung und 95 der Operation zugeteilt. 17 aus der Beobachtungsgruppe wurden später operiert. Die Knochendichte entwickelte sich nach Operation günstiger. Ein Vorteil bei Brüchen ist damit nicht bewiesen.',
      caution: 'Viele fehlende Abschlussuntersuchungen und wenige Ereignisse. Weder Gleichwertigkeit noch ein sicherer Vorteil oder Schaden lassen sich daraus ableiten.',
      endpoints: [
        { id: 'bruch', label: 'Mindestens ein neuer Knochenbruch', kind: 'event', values: counts([21, 64], [18, 64]), inconclusive: true,
          subgroup: '128 Personen mit auswertbarem Bruchstatus nach zehn Jahren.',
          method: 'Von 129 Personen bei der Abschlussuntersuchung blieb ein Wirbelbefund unklar. Gezählt wurden Menschen mit mindestens einem neuen Wirbelbruch oder peripheren Bruch nach ursprünglicher Zuteilung.',
          uncertainty: 'Modifizierte Auswertung, p = 0,565. Auch nach Ausschluss später Operierter kein statistisch gesicherter Unterschied.' },
        { id: 'sterblichkeit', label: 'Tod jeglicher Ursache', kind: 'event', values: counts([7, 96], [8, 95]), inconclusive: true,
          source: mortality, method: 'Primärer Endpunkt. Todesfälle in den ersten zehn Jahren bezogen auf die ursprüngliche Zuteilung. Die längere Registerbeobachtung ist hier nicht eingerechnet.',
          uncertainty: 'Insgesamt 15 Todesfälle. Ein Unterschied zwischen den Gruppen ist nicht belegt.' },
      ],
    },
    {
      design: 'cohort', id: 'steine', study: 'Seib et al. · 2021', name: 'Nierensteine mit oder ohne Operation',
      population: '7.623 Versicherte ab 35 Jahren mit primärem Hyperparathyreoidismus, im Mittel 66,5 Jahre, 78 % Frauen. Anders als in SIPH nicht auf milde Verläufe begrenzt.',
      control: 'Ohne Operation', treatment: 'Operation', period: 'In 5 Jahren', per: 1000,
      source: pubmed(34126246, 'Seib et al. · Endocrine Practice, 5-Jahres-Kohorte'),
      noNntReason: 'Die Operation wurde nicht ausgelost. Unterschiedliche Ausgangsrisiken können die beobachteten Unterschiede erklären.',
      context: 'Abrechnungsdaten von 2006 bis 2019. 2.933 Menschen wurden operiert, 4.690 nicht. Die Grafiken zeigen die unbereinigten Anteile, nicht die Wirkung der Operation.',
      caution: 'Nach statistischer Berücksichtigung anderer Risikofaktoren war in keiner der beiden Gruppen mit oder ohne frühere Steine ein Unterschied gesichert.',
      endpoints: [
        { id: 'alle', label: 'Mindestens ein klinisch relevantes Steinereignis', kind: 'event', values: rates(4.1, 5.4),
          method: 'Mindestens ein erfasstes Ereignis pro Person, keine Suche nach stummen Steinen. Versicherungsschutz über mindestens fünf Jahre nach Diagnose.',
          uncertainty: 'Bereinigte Odds Ratio ohne frühere Steine 1,16 (95-%-KI 0,84 bis 1,60), mit früheren Steinen 1,03 (0,71 bis 1,50). Keine bereinigte Gesamtquote.' },
        { id: 'vorsteine', label: 'Erneutes Steinereignis bei früheren Steinen', kind: 'event', values: rates(16.4, 17.9),
          subgroup: 'Nur Personen mit bereits bekannten Nierensteinen bei Diagnose.',
          method: 'Unbereinigte Anteile in der Teilgruppe mit früheren Nierensteinen, nicht in der gesamten Kohorte.',
          uncertainty: 'Bereinigte Odds Ratio 1,03 (95-%-KI 0,71 bis 1,50). Auch ein Unterschied in umgekehrter Richtung ist möglich.' },
      ],
    },
  ],
  guidance: [{ title: 'Fünfter internationaler Workshop · Leitlinie 2022', url: 'https://academic.oup.com/jbmr/article/37/11/2293/7512381' }],
};
