import ExternalLink from '../components/ExternalLink';
import { ArrowRight, ArrowUpRight, Scale } from 'lucide-react';
import { Link, useSearchParams } from 'react-router';
import StudyPage from './StudyPage';

const portals = [
  ['AWMF', 'Deutsche Leitlinien', 'https://register.awmf.org/de/leitlinien'],
  ['NICE', 'Britische Leitlinien', 'https://www.nice.org.uk/guidance'],
  ['KDIGO', 'Nierenerkrankungen', 'https://kdigo.org/guidelines/'],
  ['ESC', 'Herz und Kreislauf', 'https://www.escardio.org/guidelines'],
  ['DDG', 'Diabetes', 'https://www.ddg.info/behandlung-leitlinien/leitlinien-praxisempfehlungen'],
] as const;

export default function EvidencePage() {
  const [params] = useSearchParams();
  if (params.get('thema') === 'studie') return <StudyPage />;

  return (
    <div className="wrap reading">
      <h1>Was sagen die Zahlen aus?</h1>
      <p className="lead">Ein gutes Gespräch beginnt mit drei Fragen. Was kann passieren? Wem? Und in welchem Zeitraum?</p>
      <div className="reading-grid">
        <section>
          <h2>Risiken im Gespräch</h2>
          <details open>
            <summary>Was heißt „30&nbsp;% weniger“?</summary>
            <p>Im <Link to="/">Rechenbeispiel</Link> kommen innerhalb von fünf Jahren ohne Behandlung
              10 von 100 Menschen ins Krankenhaus, mit Behandlung 7 von 100. Das sind <strong>3 von 100 weniger</strong>,
              also 3 Prozentpunkte Unterschied.</p>
            <p>Die 30&nbsp;% beziehen sich auf die ursprünglichen 10. Bei 40 von 100 wären es dagegen
              12 weniger. Ohne das Ausgangsrisiko kann die relative Zahl allein einen falschen Eindruck vermitteln.</p>
            <p className="sources">
              <ExternalLink href="https://www.nice.org.uk/guidance/ng197/resources/shared-decision-making.pdf-66142087186885#page=15">NICE NG197, 1.4.5–11 (PDF)</ExternalLink>
              <ExternalLink href="https://www.ebm-netzwerk.de/de/medien/pdf/gpgi_2_20160721.pdf#page=13">Gute Praxis Gesundheitsinformation (PDF)</ExternalLink>
            </p>
          </details>
          <details>
            <summary>Wann helfen Figuren und Zahlen?</summary>
            <p>„7 von 100“ zeigt einen Teil der ganzen Gruppe. Eine Figur steht für eine Person.
              7 sind betroffen, 93 nicht. Bei größeren Gruppen stehen Punkte für die Personen.
              Die Bilder sagen nicht, welche einzelnen Menschen von einer Behandlung profitieren.</p>
            <p>Gleiche Gruppengrößen erleichtern den Vergleich. Bilder können helfen, aber nicht jeder versteht
              Häufigkeiten besser als Prozentwerte. Frag nach, welche Darstellung passt.</p>
            <p>In einer kleinen randomisierten Studie mit 90 Menschen mit Vorhofflimmern zeigte sich
              beim Verständnis kein statistisch eindeutiger Unterschied zwischen bewegten und unbewegten Grafiken.</p>
            <p className="sources">
              <ExternalLink href="https://journals.sagepub.com/doi/full/10.1177/0272989X251346811">Zikmund-Fisher et al., 2025</ExternalLink>
              <ExternalLink href="https://www.sciencedirect.com/science/article/pii/S2451958826002769">Wang et al., 2026</ExternalLink>
              <ExternalLink href="https://www.ncbi.nlm.nih.gov/books/NBK572436/">NICE, Evidenzbericht D</ExternalLink>
            </p>
          </details>
          <details>
            <summary>Welche Zahlen sind vergleichbar?</summary>
            <p>Vergleiche ähnliche Menschen, dasselbe Ereignis und denselben Zeitraum. Fünf Jahre sind nicht
              dasselbe wie ein Jahr mal fünf. Zähle pro Ereignis nur Personen, die es mindestens einmal erleben,
              nicht alle Vorfälle. Angaben pro Personenjahr sind keine solchen Häufigkeiten.</p>
            <p>Nutzen und Schaden gehören nebeneinander. Verschiedene Studien können unterschiedliche
              Ausgangsrisiken haben. Ohne passenden direkten Vergleich gibt es keine verlässliche Rangfolge.
              Notiere die Quelle, Unsicherheiten und mögliche Unterschiede zur eigenen Situation.</p>
            <p className="sources">
              <ExternalLink href="https://www.ncbi.nlm.nih.gov/books/NBK115754/">AHRQ, Nutzen und Schaden</ExternalLink>
              <ExternalLink href="https://www.ncbi.nlm.nih.gov/books/NBK47098/">AHRQ, unerwünschte Folgen</ExternalLink>
            </p>
          </details>
          <details>
            <summary>Wie kann ich nachfragen, ohne zu prüfen?</summary>
            <p>Verwende kurze Sätze und konkrete Wörter. Besprich eine mögliche Folge nach der anderen.
              Lege die Verantwortung für eine gute Erklärung bei dir selbst.</p>
            <blockquote>„Ich möchte sichergehen, dass ich das verständlich erklärt habe.
              Wie würden Sie den Unterschied beschreiben? Was ist Ihnen dabei besonders wichtig?“</blockquote>
            <p>Englische Hausarztpraxen berichteten in Interviews, dass selbst die Bedeutung eines
              Zehnjahresrisikos im Gespräch schwer zu vermitteln sein kann.</p>
            <p className="sources">
              <ExternalLink href="https://www.ahrq.gov/health-literacy/improve/precautions/tool5.html">AHRQ, Teach-back</ExternalLink>
              <ExternalLink href="https://www.aafp.org/fpm/2018/1100/p28">AAFP, Gesprächsführung</ExternalLink>
              <ExternalLink href="https://eprints.staffs.ac.uk/6943/7/BJGPO.2021.0049.full.pdf">Gidlow et al., 2021 (PDF)</ExternalLink>
            </p>
          </details>
          <details>
            <summary>Wie werden relatives Risiko, NNT und NNH berechnet?</summary>
            <p>Bei gleich großen Gruppen teilt man für das relative Risiko die zweite Zahl durch die erste.
              Aus 7 und 10 ergibt sich 0,7. Bei 0 in der Vergleichsgruppe ist das Verhältnis nicht definiert.
              Ein Chancen- oder Ratenverhältnis ist etwas anderes.</p>
            <p>Die <strong>NNT</strong> gibt an, wie viele Menschen im genannten Zeitraum im Mittel behandelt
              werden müssten, damit im Vergleich eine Person zusätzlich profitiert (<strong>NNTB</strong>)
              oder einen zusätzlichen Schaden erleidet (<strong>NNTH</strong>, auch NNH genannt).
              Entscheidend ist, ob das Ereignis erwünscht ist.</p>
            <p>Rechenbeispiel für einen Nutzen von 3 je 100 Personen: 100 geteilt durch 3 ergibt aufgerundet
              34. Das bedeutet nicht, dass in jeder Gruppe von 34 Menschen genau eine Person profitiert.
              Bei gleichen Häufigkeiten gibt es keinen endlichen Wert.</p>
            <p>Die Kennzahlen setzen eine ursächliche Wirkung voraus. Sie hängen von Zeitraum und Ausgangsrisiko
              ab. Gerundete Eingaben und unsichere Studienergebnisse können sie stark verändern.</p>
            <p>Beispiel über fünf Jahre: Bei derselben relativen Senkung um 30 % sinkt das Risiko von
              10 auf 7 von 100 (NNTB 34) oder von 40 auf 28 von 100 (NNTB 9). Deshalb gehört die
              Personengruppe immer zur Zahl. Bei Studien rechnen wir mit den ursprünglichen Anteilen
              vor der Rundung für die Grafik, nicht mit den gezeigten Figuren.</p>
            <p className="sources">
              <ExternalLink href="https://www.cochrane.org/authors/handbooks-and-manuals/handbook/current/chapter-15">Cochrane-Handbuch, Kap. 15.4</ExternalLink>
              <ExternalLink href="https://www.aafp.org/fpm/2000/0500/p59">AAFP, Rechenbeispiele</ExternalLink>
            </p>
          </details>
          <details>
            <summary>Was ist belegt und was bleibt offen?</summary>
            <p>Eine Cochrane-Übersicht von 2024 zeigt, dass Entscheidungshilfen Wissen und
              Risikoeinschätzung verbessern können. Die deutsche Versorgungsleitlinie zur chronischen
              koronaren Herzkrankheit beschreibt, wie persönliche Ziele ins Gespräch gehören.</p>
            <p>Zusätzliche Zahlen und Figuren helfen aber nicht automatisch. In 24 US-amerikanischen
              Hausarztpraxen verglich eine randomisierte Studie zwei Entscheidungshilfen zur Darmkrebsfrüherkennung.
              Mit Zahlen und Figuren war das Wissen nicht nachweisbar besser als mit einer Erklärung in Worten.</p>
            <p>Das ist kein Wirksamkeitsnachweis für von100. Der Prototyp stellt eingegebene Zahlen dar.
              Er bewertet weder die Studienqualität noch die persönliche Eignung einer Behandlung.</p>
            <p className="sources">
              <ExternalLink href="https://www.cochrane.org/evidence/CD001431_patient-decision-aids-help-people-who-are-facing-decisions-about-health-treatment-or-screening">Stacey et al., Cochrane 2024</ExternalLink>
              <ExternalLink href="https://pubmed.ncbi.nlm.nih.gov/43166426/">Rager et al., 2026</ExternalLink>
              <ExternalLink href="https://www.leitlinien.de/themen/khk/khk_version-7/kapitel-5">NVL Chronische KHK, Kap. 5</ExternalLink>
            </p>
          </details>
        </section>
        <aside>
          <section className="reading-note">
            <h2><Scale />Aus der Praxis</h2>
            <p><Link to="/studien">Endokrinologische Studien <ArrowRight /></Link><br />
              Typ-1-Diabetes, Gewicht und Gewichtserhalt, Osteoporose und die Zeit nach Denosumab,
              Schilddrüse und Nebenschilddrüsen.</p>
            <p>Wer eine Behandlung selbst wählt, kann ein anderes Ausgangsrisiko haben.
              Für solche Beobachtungen zeigen wir die Häufigkeiten ohne NNT.</p>
            <p>Weniger Gefäßereignisse, mehr Blutungen. Was bedeuten die Ergebnisse der ASCEND-Studie für das Gespräch?</p>
            <Link to="/evidence?thema=studie">Studienbeispiel ansehen <ArrowRight /></Link>
          </section>
          <section>
            <h2>Leitlinien finden</h2>
            <p>Prüfe für eigene Zahlen die aktuelle Fassung und die zugrunde liegenden Studien.</p>
            <ul className="portals">
              {portals.map(([name, purpose, href]) => (
                <li key={name}><ExternalLink href={href}>{name} <ArrowUpRight /></ExternalLink><span>{purpose}</span></li>
              ))}
            </ul>
          </section>
          <p className="muted text-sm">Gezielte Quellenauswahl vom 27. Dezember 2026. Keine systematische Literaturübersicht.</p>
        </aside>
      </div>
    </div>
  );
}
