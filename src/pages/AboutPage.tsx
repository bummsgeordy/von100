import ExternalLink from '../components/ExternalLink';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router';
import { disclaimer } from '../lib/riskText';
import { effectsTitle } from '../data/medicines';

export default function AboutPage() {
  return (
    <article className="wrap reading">
      <h1>Über von100</h1>
      <p className="lead">Wie groß ist der Unterschied für Menschen wie mich? von100 hilft,
        diese Frage in der hausärztlichen und internistischen Sprechstunde gemeinsam zu besprechen.</p>
      <div className="reading-grid">
        <div>
          <section>
            <h2>Was von100 kann</h2>
            <p>Du bringst die Zahlen aus einer Studie oder Leitlinie mit. von100 stellt sie für gleich große
              Gruppen dar. So werden mögliche Vorteile und Nachteile einer Behandlung nebeneinander sichtbar.</p>
            <p>Die veränderbaren Beispiele sind erfunden. Die <Link to="/studien">Studien zur Endokrinologie</Link>,
              die <Link to="/nebenwirkungen">Vergleiche zu {effectsTitle}</Link> und
              das <Link to="/evidence?thema=studie">Beispiel zu ASS</Link> zeigen dagegen veröffentlichte Gruppendaten.
              Diese Zahlen lassen sich nicht bearbeiten.</p>
          </section>
          <section>
            <h2>Was mit deinen Daten passiert</h2>
            <p>Die Berechnung erfolgt im Browser. Beim Wechsel zwischen den Seiten innerhalb der App bleiben
              deine Angaben im Arbeitsspeicher. von100 speichert keine Entwürfe dauerhaft und überträgt
              deine Eingaben nicht an einen Server. Beim Neuladen bleiben keine eigenen Eingaben erhalten.</p>
            <p>Der Studienlink enthält nur vorgegebene Bezeichnungen für Thema, Beispiel und Ergebnis.
              Diese Auswahl kann im Browserverlauf oder in einem geteilten Link sichtbar sein.</p>
            <p>Bitte gib keine personenbezogenen Daten ein. Kopierte Texte, Ausdrucke und heruntergeladene
              Dateien können auch nach dem Schließen des Fensters erhalten bleiben.</p>
            <p>Die öffentliche Version liegt bei <ExternalLink href="https://docs.github.com/de/pages/getting-started-with-github-pages/what-is-github-pages">GitHub Pages</ExternalLink>.
              Beim Aufruf erhält der Anbieter unter anderem die IP-Adresse. Für externe Links gelten die
              Datenschutzangaben der jeweiligen Anbieter.</p>
          </section>
          <section>
            <h2>Offenes Projekt</h2>
            <p>Der Quellcode steht unter der MIT-Lizenz. Bei der Entwicklung und Illustration kam KI zum Einsatz.
              Danke an die Menschen, die Studien, Leitlinien und verständliche Gesundheitsinformationen erarbeiten.</p>
            <p className="sources">
              <ExternalLink href="https://github.com/bummsgeordy/von100">Quellcode auf GitHub <ArrowUpRight /></ExternalLink>
              <ExternalLink href="https://github.com/bummsgeordy/von100/issues">Fehler melden <ArrowUpRight /></ExternalLink>
            </p>
          </section>
        </div>
        <aside>
          <section className="reading-note">
            <h2>Grenzen der Anwendung</h2>
            <p><strong>{disclaimer}</strong></p>
            <p>Der Prototyp ist nicht klinisch validiert. Er berechnet kein persönliches Risiko,
              prüft keine Quellen und gibt keine Therapieempfehlung.</p>
            <Link to="/evidence">Wissen & Quellen <ArrowRight /></Link>
          </section>
          <section>
            <h2>Weitere Projekte</h2>
            <ul className="portals">
              <li><ExternalLink href="https://engert.me/">engert.me <ArrowUpRight /></ExternalLink><span>Alle Projekte</span></li>
              <li><ExternalLink href="https://likelihood.engert.me/">LikelihoodMD <ArrowUpRight /></ExternalLink><span>Diagnostik</span></li>
              <li><ExternalLink href="https://foodie.engert.me/">Foodie <ArrowUpRight /></ExternalLink><span>Ernährung</span></li>
              <li><ExternalLink href="https://naehrstoffatlas.engert.me/">Nährstoffatlas <ArrowUpRight /></ExternalLink><span>Nährwerte</span></li>
            </ul>
          </section>
        </aside>
      </div>
    </article>
  );
}
