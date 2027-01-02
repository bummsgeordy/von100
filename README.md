# von100

**Let’s talk about risk**

Wie viel sind „30 % weniger Risiko“? Bei 10 von 100 Menschen sind es 3 weniger, bei 40 von 100 schon 12. von100 macht diesen Unterschied im hausärztlichen und internistischen Gespräch sichtbar.

[Zur öffentlichen App](https://bummsgeordy.github.io/von100/) · [Studien und Fundstellen](docs/studien.md) · [Rechenwege](docs/evidenz.md) · [MIT-Lizenz](LICENSE)

**von100 ist ein Hobbyprojekt nach bestem Wissen und Gewissen. Keine ärztliche Beratung. Diese Seite darf keine Therapieentscheidung begründen. Jede Entscheidung muss individuell ärztlich geprüft werden.** Die Kommunikationshilfe ist nicht klinisch validiert. Sie stellt Gruppenwerte dar, berechnet kein individuelles Risiko und empfiehlt keine Behandlung.

## Im Gespräch

1. **Risiko erklären** zeigt ein Ereignis für zwei vergleichbare Gruppen im selben Zeitraum. Am Handy stehen die Grafiken oben. „Zahlen ändern“ öffnet in beiden Rechnern das Formular für Beispiel oder eigene Zahlen. „Zum Ergebnis“ führt zurück zum Vergleich.
2. **Optionen vergleichen** stellt mindestens zwei Möglichkeiten derselben Vergleichsgruppe gegenüber. Die Tabelle zeigt beide Ereignisse für alle Gruppen. Am Handy wählst du Option und Ereignis direkt über den Grafiken. Beide Ereignisse zeigen dort die Änderung gegenüber der Vergleichsgruppe. Die vollständige Tabelle folgt darunter.
3. **[Studien](https://bummsgeordy.github.io/von100/#/studien)** bietet 39 feste Beispiele zu neun Themen. „Studie wählen“ öffnet die Themenübersicht mit Suche nach Wirkstoff, Studienname, Ergebnis oder Teilgruppe (z. B. „Hüftbruch ab 75“). Die Suche läuft lokal. „Ergebnisse“ zeigt die Häufigkeiten der untersuchten Gruppen nebeneinander und wechselt bei Auswahl die Grafik. Am großen Bildschirm gibt es zusätzlich eine Seitenleiste. „Studienlink kopieren“ erzeugt einen direkten Link zur gewählten Frage, ohne eigene Eingaben. [Originalquellen und Grenzen](docs/studien.md).
4. **[Medikamentennebenwirkungen](https://bummsgeordy.github.io/von100/#/nebenwirkungen)** zeigt 26 Präparate und Wirkstoffkombinationen. In der Liste links oder mobil unter „Wirkstoffe“ auswählen. Der Filter „Pille“ zeigt zwei Minipillen und vier Kombipillen mit den Bereichen Beschwerden, Gefäße und Krebs. Ein Ereignis in der Tabelle antippen, um die Grafik zu wechseln. Standard: **je 100**, optional **je 1.000**. Teilgefüllte Kreise zeigen Bruchteile. Der Nenner bleibt beim Wechsel erhalten, auch in geteilten Links und im Export. Registerraten je Frauenjahr sind keine Patientenanteile. Vorbild ist die [Befragung von Mühlbauer et al.](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0203800). [Auswahl, Quellen und Rechenweg](docs/nebenwirkungen.md).
5. **Gesprächsansicht** blendet die Auswahl bzw. das Formular aus. Die Grafiken lassen sich abschalten. Am Handy bleiben Option und Ereignis umschaltbar. Mit „Zurück“, „Zur Auswahl“, „Zur Eingabe“ oder der Escape-Taste geht es zurück. Drucken, Kopieren und Markdown-Export enthalten den Hinweis zur ärztlichen Prüfung.
6. **Wissen & Quellen** erklärt die Begriffe und zeigt ein festes [Studienbeispiel zu ASS bei Diabetes](docs/evidenz.md#studienbeispiel-ascend). Alle veränderbaren Beispiele sind erfunden und keine Therapiedaten.

Für den Einsatz im Gespräch zuerst Studiengruppe, Vergleich, Zeitraum, Unsicherheit und aktuelle Fachinformation prüfen. Der Zeitverlauf ohne Behandlung bei neu diagnostiziertem Morbus Basedow lässt sich aus den gefundenen Daten nicht verlässlich gegen Thiamazol oder Carbimazol verrechnen. Deshalb gibt es dafür keine fingierte Vergleichsgrafik.

Unter den Grafiken stehen standardmäßig **NNTB** (zusätzlicher Nutzen) oder **NNTH** (zusätzlicher Schaden), Personengruppe, Ausgangswert, Vergleich und Zeitraum. Bei statistisch unsicheren Ergebnissen sind das Rechenwerte, keine Wirkungsnachweise. Gleiche Anteile ergeben keine endliche NNT. Bei fehlender Kontrolle oder nicht vergleichbaren Beobachtungsgruppen steht anstelle einer Zahl die Begründung. [Rechenweg und Grenzen](docs/evidenz.md#rechenwege).

### Eigene Zahlen

- Zähle pro Ereignis, wie viele Menschen es mindestens einmal erleben. Keine Anzahl wiederholter Vorfälle, keine Raten pro Personenjahr, keine Risikoverhältnisse in die Zahlenfelder eintragen.
- Wähle 100, 1.000 oder 10.000 Personen pro Gruppe. Die Gruppengröße ist eine gemeinsame Bezugsgröße, nicht die tatsächliche Stichprobengröße einer Studie. Beim Wechsel werden alle Angaben nur dann umgerechnet, wenn keine Rundung nötig ist.
- Gib das Ereignis, seine Richtung (erwünscht oder unerwünscht), die Gruppen, den Zeitraum und die Quelle an. Eine alleinstehende HTTPS-Adresse im Quellenfeld wird als Link ausgegeben. Für Grenzen, Konfidenzintervalle oder Annahmen gibt es ein separates Hinweisfeld. Fehlende Angaben zählen nicht als Null.
- Ungleiche Ausgangsrisiken oder verschiedene Beobachtungszeiten machen einen Vergleich problematisch. Das kann die App nicht selbst erkennen. Bei unterschiedlichen Studien ist eine Rangfolge aus nebeneinandergestellten Zahlen nicht zulässig.

**Datenschutz.** Nur Gruppenwerte eingeben, keine personenbezogenen Daten. Beispiel und eigene Eingaben bleiben beim internen Seitenwechsel getrennt im Arbeitsspeicher. Beim Neuladen startet die App mit Beispielen. Kein Backend, keine dauerhafte Szenariospeicherung und keine Nutzungsanalyse durch die App. Exporte, Zwischenablage und Ausdrucke bleiben in deiner Verantwortung. Beim Aufruf der öffentlichen Seite verarbeitet [GitHub Pages](https://docs.github.com/de/pages/getting-started-with-github-pages/what-is-github-pages) Verbindungsdaten einschließlich IP-Adresse.

## Lokal starten

Du brauchst [Node.js mit npm](https://nodejs.org/), am besten eine aktuelle LTS-Version. Unterstützte Versionen gemäß [package.json](package.json) sind Node 22 ab 22.22.2, Node 24 ab 24.15.0 oder Node ab 26.

**macOS.** Im Finder auf [von100 starten.command](von100%20starten.command) doppelklicken. Das Skript prüft die Voraussetzungen, installiert bei Bedarf die festgelegten Paketversionen und öffnet die App im Browser. Bei der ersten Installation wird Internet benötigt. Das Terminal geöffnet lassen. Mit `Ctrl+C` beenden. Ist Port 5173 belegt, wählt Vite einen freien Port und gibt die Adresse aus.

**Alternativ im Projektordner**

```sh
npm install
npm run dev
```

Danach [localhost:5173/von100/](http://localhost:5173/von100/) oder direkt die [Studienauswahl](http://localhost:5173/von100/#/studien) bzw. [Medikamentennebenwirkungen](http://localhost:5173/von100/#/nebenwirkungen) öffnen. Bei einem abweichenden Port die Adresse aus dem Terminal verwenden. Der Server im Startskript lauscht nur lokal. Links mit `localhost` funktionieren nur auf dem Gerät mit laufendem Server.

## Entwicklung

React, React Router, TypeScript, Vite, Tailwind CSS und Lucide. Die Rechenfunktionen liegen in [src/lib](src/lib), die erfundenen Testdaten in [src/data/demo.ts](src/data/demo.ts). Die [Studienbeispiele](src/data/studies) mit ihren [Datentypen](src/types/study.ts) sind vom Editor getrennt. Das [Bild der Sprechstunde](docs/illustration.md) und alle Symbole werden lokal ausgeliefert.

```sh
npm ci
npm run test
npm run build
npm run preview
```

`npm ci` stellt die Versionen aus `package-lock.json` wieder her. Vitest prüft Rechenwege, Eingabefehler, Bedienabläufe, Exporte und die Studienzahlen. axe-core prüft mit jsdom die Seitenstruktur, Beschriftungen und ARIA. Das ersetzt keine Sichtprüfung oder Tests mit Hilfstechnologien. Der Build prüft TypeScript und erzeugt `dist/`. Die Vorschau läuft üblicherweise unter [localhost:4173/von100/](http://localhost:4173/von100/).

## Veröffentlichen

1. In GitHub Desktop das lokale Repository `von100` öffnen und die Änderungen prüfen. Die Datei `package-lock.json` gehört dazu, `node_modules/` und `dist/` nicht.
2. Auf GitHub unter **Settings → Pages → Build and deployment → Source** einmalig **GitHub Actions** wählen. Die [GitHub-Anleitung](https://docs.github.com/de/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) erklärt die Voraussetzungen. Bei einem Fehler 404 im Veröffentlichungsschritt trotz erfolgreichem Build zuerst diese Einstellung, die Verfügbarkeit für das Repository und die Berechtigungen prüfen.
3. Änderungen auf `main` einchecken und mit **Push origin** übertragen. [Der Workflow](.github/workflows/deploy.yml) installiert die Pakete, testet, baut und veröffentlicht ausschließlich `dist/`. Den Erfolg unter **Actions** und anschließend im Browser prüfen.

Die Basis in [vite.config.ts](vite.config.ts) ist `/von100/`. Die Navigation nutzt URL-Fragmente wie `#/risk-builder`. Direkte Aufrufe und Neuladen funktionieren ohne serverseitige Umleitung. Bei anderem Repositorynamen oder einer eigenen Domain auch Basis, Startskript und Links anpassen.

## Kommunikationsprinzipien

1. **Absolute Zahlen zuerst.** Ausgangsrisiko, Risiko mit Maßnahme und absolute Differenz getrennt angeben. Relative Werte nur ergänzend. [NICE NG197, 1.4.5–1.4.11](https://www.nice.org.uk/guidance/ng197/resources/shared-decision-making.pdf-66142087186885#page=15) und [Gute Praxis Gesundheitsinformation, 5.6](https://www.ebm-netzwerk.de/de/medien/pdf/gpgi_2_20160721.pdf#page=13).
2. **Gleicher Nenner.** „7 von 100“ und „10 von 100“ sind direkt vergleichbar. Unterschiedliche Menschen bevorzugen unterschiedliche Zahlenformate. [NICE, Evidenzbericht D](https://www.ncbi.nlm.nih.gov/books/NBK572436/).
3. **Bild und Text kombinieren.** Betroffene und Nichtbetroffene zusammen zeigen. Bei 100 steht eine Figur, bei größeren Gruppen ein Punkt für eine Person. [Zikmund-Fisher et al., 2025](https://journals.sagepub.com/doi/full/10.1177/0272989X251346811) und [Wang et al., 2026](https://www.sciencedirect.com/science/article/pii/S2451958826002769).
4. **Alltagssprache.** Kurze Aussagen und konkrete Wörter verwenden. Mit einer offenen Rückfrage prüfen, wie verständlich die eigene Erklärung war. [AAFP](https://www.aafp.org/fpm/2018/1100/p28) und [AHRQ](https://www.ahrq.gov/health-literacy/improve/precautions/tool5.html).
5. **Kontext.** Personengruppe, Zeitraum, Vergleichsgruppe, Quelle und Unsicherheit besprechen. [Gidlow et al., BJGP Open 2021](https://eprints.staffs.ac.uk/6943/7/BJGPO.2021.0049.full.pdf) und [AHRQ zur Nutzen-Schaden-Bewertung](https://www.ncbi.nlm.nih.gov/books/NBK115754/).
6. **Information begrenzen.** Vorteile und Nachteile in einer Tabelle gegenüberstellen, nicht zusammenzählen. Im Optionenvergleich lässt sich die NNT ausblenden. Die persönlichen Ziele gehören ins Gespräch. [NVL Chronische KHK, Kapitel 5](https://www.leitlinien.de/themen/khk/khk_version-7/kapitel-5) und [Cochrane-Handbuch, Kapitel 15](https://www.cochrane.org/authors/handbooks-and-manuals/handbook/current/chapter-15).

[Vertiefung mit Quellen, Rechenbeispiel und Recherchegrenzen](docs/evidenz.md)

## Roadmap

1. **Aktueller Prototyp** mit zwei Werkzeugen, fiktiven Beispielen, festen Studienbeispielen, Quellen und Export. Die Studienauswahl ist nicht unabhängig fachlich begutachtet.
2. **Phase 2** mit installierbarer Webapp, optionaler Offline-Speicherung und Qualitätsprüfung für Texte. Noch nicht umgesetzt.
3. **Phase 3** mit MDX-Detailseiten und weiteren Sprachen.
4. **Phase 4** mit Erweiterung der Studienbibliothek, dokumentiertem Prüfstatus pro Beispiel und unabhängiger fachlicher Begutachtung über Pull Requests.

## Lizenz

[MIT](LICENSE). Die verlinkten Veröffentlichungen gehören den jeweiligen Rechteinhabern. Es werden keine Leitlinientexte, Studiengrafiken oder externen Volltexte mit der App ausgeliefert.
