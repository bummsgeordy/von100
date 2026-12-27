import ExternalLink from '../components/ExternalLink';
import { useState } from 'react';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router';
import IconArray, { Legend } from '../components/IconArray';
import { differenceText } from '../lib/riskMath';
import Nnt from '../components/Nnt';
import { estimateNnt, nntNote } from '../lib/nnt';
import { disclaimer, noBalance } from '../lib/riskText';

// ASCEND, NEJM 2018, abstract. Keep published counts separate from editable examples.
const perArm = 7740;
const perThousand = (n: number) => Math.round(n * 1000 / perArm);
const endpoints = [
  { title: 'Schwerwiegendes Gefäßereignis', short: 'Gefäßereignisse', placebo: 743, aspirin: 658,
    ratio: '0,88 (0,79 bis 0,97)' },
  { title: 'Schwere Blutung', short: 'Blutungen', placebo: 245, aspirin: 314,
    ratio: '1,29 (1,09 bis 1,52)' },
];

export default function StudyPage() {
  const [selected, setSelected] = useState(endpoints[0]!);
  return (
    <article className="wrap reading study">
      <Link to="/evidence" className="no-print"><ArrowLeft /> Wissen & Quellen</Link>
      <h1>Weniger Gefäßereignisse, mehr Blutungen</h1>
      <p className="study-disclaimer">{disclaimer}</p>
      <p className="lead">An der ASCEND-Studie nahmen 15.480 Erwachsene mit Diabetes ohne bekannte Herz-Kreislauf-Erkrankung teil.
        Der Zufall entschied, wer täglich 100&nbsp;mg Acetylsalicylsäure (ASS) oder ein Scheinmedikament (Placebo) erhielt.</p>
      <div className="reading-grid">
        <section>
          <h2>Was wurde beobachtet?</h2>
          <table>
            <caption>Je 1.000 Personen, über durchschnittlich 7,4 Jahre, gerundet</caption>
            <thead>
              <tr><th scope="col">Gruppe</th>{endpoints.map(row => <th key={row.title} scope="col">{row.title}</th>)}</tr>
            </thead>
            <tbody>
              <tr><th scope="row">Placebo</th>{endpoints.map(row => <td key={row.title}>{perThousand(row.placebo)}</td>)}</tr>
              <tr><th scope="row">ASS</th>{endpoints.map(row => <td key={row.title}>{perThousand(row.aspirin)}</td>)}</tr>
              <tr>
                <th scope="row">Unterschied</th>
                {endpoints.map(row => (
                  <td key={row.title} className={row.aspirin < row.placebo ? 'benefit' : 'harm'}>
                    <strong>{differenceText(perThousand(row.aspirin - row.placebo))}</strong>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
          <p>{noBalance}</p>
          <div className="option-picker no-print" role="group" aria-label="Grafik für">
            {endpoints.map(row => <button type="button" key={row.title} aria-pressed={row === selected}
              onClick={() => setSelected(row)}>{row.short}</button>)}
          </div>
          <div className="outcome-result" aria-live="polite">
            <h3>{selected.title}</h3>
            <div className="pair">
              <IconArray label="Placebo" denominator={1000} events={perThousand(selected.placebo)} />
              <IconArray label="ASS" denominator={1000} events={perThousand(selected.aspirin)} />
            </div>
            <Legend denominator={1000} />
            <Nnt note={nntNote(estimateNnt({
              type: 'counts', control: [selected.placebo, perArm], treatment: [selected.aspirin, perArm],
            }, false), 'Erwachsene mit Diabetes ohne bekannte Herz-Kreislauf-Erkrankung.',
            'im Mittel 7,4 Jahre', 'Placebo', 'ASS', selected.placebo + ' von 7.740')} />
          </div>
        </section>
        <aside>
          <section className="reading-note">
            <h2>Was bedeutet das für mich?</h2>
            <p>Das Ergebnis gilt für die untersuchten Gruppen. Menschen, die schon einen Herzinfarkt hatten, gehörten nicht dazu.</p>
            <p>Wie wichtig Ihnen die möglichen Folgen sind, können Sie mit Ihrer Ärztin oder Ihrem Arzt besprechen.
              Das Beispiel ist keine Empfehlung, ASS zu beginnen oder abzusetzen.</p>
          </section>
          <section>
            <h2>Zur Studie</h2>
            <p>ASCEND Study Collaborative Group, Großbritannien. <i lang="en">New England Journal of Medicine</i> 2018, 379, 1529–1539.</p>
            <p className="sources">
              <ExternalLink href="https://www.nejm.org/doi/pdf/10.1056/NEJMoa1804988#page=1">Originalarbeit (PDF) <ArrowUpRight /></ExternalLink>
              <ExternalLink href="https://pubmed.ncbi.nlm.nih.gov/30146931/">PubMed <ArrowUpRight /></ExternalLink>
              <ExternalLink href="https://www.ctsu.ox.ac.uk/research/ascend/ascend-long-term-follow-up/ascend-patient-information">Studieninformation Oxford <ArrowUpRight /></ExternalLink>
            </p>
          </section>
          <details>
            <summary>Was genau wurde gezählt?</summary>
            <p>Jeweils das erste Ereignis pro Person und Endpunkt. Zum kombinierten Gefäßendpunkt gehörten
              nicht tödlicher Herzinfarkt, nicht tödlicher Schlaganfall, eine vorübergehende Hirndurchblutungsstörung (TIA) oder Tod aus
              Gefäßursache. Bestätigte Blutungen im Schädel zählten nicht zu diesem Endpunkt.</p>
            <p>Schwere Blutungen umfassten Blutungen im Schädel, das Sehen bedrohende Blutungen im Auge,
              Magen-Darm-Blutungen und andere schwerwiegende Blutungen.</p>
          </details>
          <details>
            <summary>Originalzahlen und Unsicherheit</summary>
            <p>Jede Gruppe hatte 7.740 Teilnehmende. Die Tabelle rechnet die Anteile und ihre Differenz
              auf je 1.000 Menschen um und rundet erst am Schluss.</p>
            {endpoints.map(row => <p key={row.title}><strong>{row.short}</strong> · {row.placebo} mit Placebo, {row.aspirin} mit ASS.
              Publiziertes Ratenverhältnis für ASS gegenüber Placebo mit 95-%-Konfidenzintervall: {row.ratio}.</p>)}
            <p>Die Intervalle zeigen die statistische Unsicherheit der Ratenverhältnisse.
              Sie sind keine Spannweite des persönlichen Risikos und nicht aus den gerundeten Zahlen berechnet.</p>
            <p>Die Studie wurde unter anderem durch die British Heart Foundation und durch Unternehmen
              wie Bayer und Abbott unterstützt. Einzelheiten stehen in der Originalarbeit.</p>
          </details>
        </aside>
      </div>
    </article>
  );
}
