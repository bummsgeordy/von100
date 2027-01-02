import { ArrowRight, BookOpen, BookOpenText, Columns2, Pill, Scale } from 'lucide-react';
import { Link } from 'react-router';
import illustration from '../assets/sprechzimmer.webp';
import IconArray, { Legend } from '../components/IconArray';
import { example } from '../data/demo';
import { effectsTitle } from '../data/medicines';
import Nnt from '../components/Nnt';
import { inputNnt } from '../lib/nnt';
import { validateScenario } from '../lib/riskMath';

interface Props {
  base: number;
  setBase: (base: number) => void;
  onExample: () => void;
  resumeRisk?: () => void;
  resumeComparison?: () => void;
}

export default function HomePage({ base, setBase, onExample, resumeRisk, resumeComparison }: Props) {
  const sample = example(base);
  const { metrics } = validateScenario(sample);
  if (!metrics) return null;
  const difference = Math.abs(metrics.absoluteDifference);
  return (
    <>
      {(resumeRisk || resumeComparison) && (
        <nav className="wrap resume" aria-label="Eigene Eingaben">
          <strong>In diesem Tab fortsetzen</strong>
          {resumeRisk && <Link className="text-link" to="/risk-builder" onClick={resumeRisk}>Eigene Risikozahlen <ArrowRight /></Link>}
          {resumeComparison && <Link className="text-link" to="/compare" onClick={resumeComparison}>Eigener Vergleich <ArrowRight /></Link>}
        </nav>
      )}
      <section className="wrap welcome">
        <div>
          <h1>Was bedeutet „30&nbsp;% weniger Risiko“?</h1>
          <p>Im Beispiel sind es {metrics.intervention} statt {base} von 100 Menschen. Mit von100 kannst du im Arztgespräch zeigen, was eine Behandlung verändert.</p>
          <div className="actions">
            <Link className="btn primary-btn" to="/risk-builder">Risiko erklären <ArrowRight /></Link>
            <Link className="btn outline-btn" to="/compare"><Columns2 />Optionen vergleichen</Link>
          </div>
          <Link className="text-link study-entry no-print" to="/studien"><BookOpenText />Studienbeispiele aus der Endokrinologie <ArrowRight /></Link>
          <div className="no-print mt-2"><Link className="text-link effects-link" to="/nebenwirkungen"><Pill />{effectsTitle} <ArrowRight /></Link></div>
        </div>
        <img src={illustration} width="1260" height="516" alt="Arzt und Patientin besprechen gemeinsam eine Grafik." />
      </section>
      <section className="example-band" aria-labelledby="sample-title">
        <div className="wrap example-layout">
          <div className="example-copy">
            <h2 id="sample-title">Wie viele müssen ins Krankenhaus?</h2>
            <p>Wir zählen in jeder Gruppe, wer innerhalb von fünf Jahren mindestens einmal ins Krankenhaus muss. Die Zahlen sind erfunden.</p>
            <fieldset>
              <legend>Ohne Behandlung betroffen</legend>
              <div className="segments">
                {[10, 20, 40].map(n => (
                  <button type="button" key={n} aria-pressed={base === n}
                    onClick={() => setBase(n)}>{n} von 100</button>
                ))}
              </div>
            </fieldset>
            <div className="takeaway" aria-live="polite" aria-atomic="true">
              <strong>{difference} von 100 Personen weniger</strong>
              <p>30&nbsp;% von {base} sind {difference}. Wie groß der Unterschied ist, hängt vom Ausgangsrisiko ab.</p>
            </div>
            <Link className="text-link" to="/risk-builder" onClick={onExample}>Beispiel anpassen <ArrowRight /></Link>
          </div>
          <div className="example-visual">
            <div className="pair">
              <IconArray label={sample.baselineLabel} events={base} denominator={100} />
              <IconArray label={sample.interventionLabel} events={metrics.intervention} denominator={100} />
            </div>
            <Legend denominator={100} />
            <Nnt note={inputNnt(sample, metrics, sample.interventionLabel)} />
          </div>
        </div>
      </section>
      <nav className="wrap next-links" aria-label="Vertiefen">
        <Link to="/evidence?thema=studie"><Scale /><span>Nutzen und Schaden abwägen<small>Ein Beispiel aus der Diabetesforschung</small></span><ArrowRight /></Link>
        <Link to="/evidence"><BookOpen /><span>Was sagen die Zahlen aus?<small>Begriffe, Rechenwege und Quellen</small></span><ArrowRight /></Link>
      </nav>
    </>
  );
}
