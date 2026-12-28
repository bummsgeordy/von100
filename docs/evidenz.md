# Zahlen, Quellen und Grenzen

**Stand 27. Dezember 2026.** Gezielte Literaturauswahl zur Risikokommunikation, keine systematische Übersichtsarbeit und keine Behandlungsempfehlung. [Zurück zur Projektbeschreibung](../README.md)

## Rechenwege

Für das gleiche Ereignis im selben Zeitraum seien `a` und `b` die Anzahl der Personen mit mindestens einem Ereignis in Vergleichsgruppe und zweiter Gruppe. Die gemeinsame Bezugsgröße `d` ist 100, 1.000 oder 10.000. Sie ist nicht automatisch die Zahl der Studienteilnehmenden.

| Anzeige | Rechnung | Beispiel für a = 10, b = 7 und d = 100 |
| --- | --- | --- |
| Absolute Häufigkeiten | a von d und b von d | 10 von 100 und 7 von 100 |
| Ohne Ereignis | d − a und d − b | 90 und 93 |
| Absoluter Unterschied | b − a | 3 Personen weniger je 100 |
| Prozentpunkte | 100 × (b − a) / d | −3 Prozentpunkte |
| Relatives Risiko | b / a, nur für a > 0 | 0,7 |
| Relative Änderung | 100 × (b − a) / a, nur für a > 0 | 30 % niedriger |
| Zahl der zu Behandelnden | d / Betrag von (b − a), aufgerundet | 34 |

Die letzte Zeile ist eine **bedingte Interpretation**. Nur bei begründetem Kausalzusammenhang darf der Unterschied als Wirkung verstanden werden. Bei einem unerwünschten Ereignis bedeutet eine Verringerung einen Vorteil, bei einem erwünschten einen Nachteil. Gleiche Häufigkeiten ergeben keine endliche Behandlungskennzahl. Bei einem Ausgangsrisiko von null ist das relative Risiko undefiniert, auch wenn beide Gruppen null Ereignisse haben.

Das [Cochrane-Handbuch, Kapitel 15.4, Fassung 6.5.1](https://www.cochrane.org/authors/handbooks-and-manuals/handbook/current/chapter-15) empfiehlt für den zusätzlichen Nutzen **NNTB** und für den zusätzlichen Schaden **NNTH**. Die gebräuchliche Kurzform NNH kann mit der Zahl der Geschädigten verwechselt werden. Eine NNTB von 34 bedeutet nicht, dass unter genau 34 Behandelten sicher eine Person profitiert. Es handelt sich um einen Erwartungswert für die betrachtete Population, Vergleichstherapie und Zeitspanne. Das Aufrunden ist eine Rechenkonvention und kein Ausdruck hoher Genauigkeit.

Für Studien verwendet von100 den aufgerundeten Kehrwert des absoluten Unterschieds der Gruppenanteile, bei verschiedenen Nennern also `ceil(1 / |a/n − b/m|)`. Maßgeblich sind die Fallzahlen oder die veröffentlichten Anteile des gewählten Endpunkts vor dem Runden für die Grafik. Veröffentlichte Anteile können bereits gerundet oder modelliert sein. Die NNT ist eine eigene Näherung, kein aus der Quelle übernommener Wert. Kleine, insbesondere statistisch unsichere Differenzen können Richtung und Größenordnung der NNT stark verändern. Keine NNT aus Mittelwerten, Medianen, unterschiedlichen Beobachtungsfenstern oder Beobachtungen ohne passende Kontrolle ableiten.

Beispiel für dasselbe relative Risiko 0,7 über fünf Jahre: Bei 10 statt 7 Ereignissen je 100 ohne bzw. mit Behandlung ergibt sich eine NNTB von 34, bei 40 statt 28 eine NNTB von 9. Ein Wert aus einer Teilgruppe ist keine Schätzung für alle Menschen mit dieser Diagnose.

### Was die Eingabe leisten kann

- Ganze, nichtnegative Anzahlen bis zur Gruppengröße. Ein leeres Feld ist kein Nullwert. Relative Angaben allein, Dezimalwerte und Eingaben wie „1e2“ sind nicht zulässig. Verwende für ein Risiko von 0,3 % beispielsweise 3 von 1.000 statt 0,3 von 100.
- Ein Wechsel der Bezugsgröße skaliert alle Werte gleichzeitig und exakt. Aus 3 von 1.000 wird nicht 0 von 100. Eine feinere Bezugsgröße liefert keine zusätzliche statistische Genauigkeit.
- Keine direkte Eingabe von Odds Ratios, Hazard Ratios, Raten pro Personenjahr oder wiederholten Ereignissen. Die App rechnet keine Überlebenskurven um und aggregiert keine Studien.
- Datenbasis und Aussagekraft sind menschlich zu prüfen. Aus den eingegebenen normierten Werten lassen sich weder der tatsächliche Stichprobenumfang noch gültige Konfidenzintervalle rekonstruieren. Notiere relevante Unsicherheiten im Hinweisfeld. Auf gerundeten Angaben beruhende relative Risiken und Behandlungskennzahlen sind Näherungen.
- Die Vergleichstabelle braucht einen gemeinsamen Bezug. Verschiedene Endpunkte können dieselbe Person betreffen, unterschiedlich schwer wiegen und unterschiedlich erfasst worden sein. Deshalb gibt es keine Nettozahl, Rangliste oder automatische Empfehlung.

## Studien aus der Endokrinologie

**von100 ist ein Hobbyprojekt nach bestem Wissen und Gewissen. Keine ärztliche Beratung. Diese Seite darf keine Therapieentscheidung begründen. Jede Entscheidung muss individuell ärztlich geprüft werden.**

Die [Dokumentation der Studien](studien.md) enthält Rechercheweg, Gruppen, Endpunkte und Originalquellen zu neun endokrinologischen Themen. Die App rechnet mit den tatsächlichen Nennern jeder Gruppe oder den publizierten Anteilen. Sie rundet die beiden Gruppenwerte und ihre Differenz unabhängig. Damit unterscheidet sich diese Anzeige von den Eingabefeldern mit exakt normierten ganzen Zahlen. Bei nicht randomisierter Therapiewahl (Nierensteine, Schilddrüsenmikrokarzinom) zeigt sie die Beobachtungen ohne NNT. Bei unterschiedlichen Beobachtungszeiten nach Denosumab gibt es keine gemeinsame Grafik. Die NNT aus unbereinigten Anteilen in der TRUST-Teilstudie ist ausdrücklich kein Schätzer für den um Ausgangsunterschiede bereinigten Effekt.

## Studienbeispiel ASCEND

**Primärquelle** · ASCEND Study Collaborative Group. *Effects of Aspirin for Primary Prevention in Persons with Diabetes Mellitus.* N Engl J Med 2018, 379, 1529–1539. [DOI](https://doi.org/10.1056/NEJMoa1804988) · [Originalarbeit mit Ergebnissen](https://www.nejm.org/doi/pdf/10.1056/NEJMoa1804988#page=1) · [PubMed, PMID 30146931](https://pubmed.ncbi.nlm.nih.gov/30146931/).

Randomisierter, placebokontrollierter Vergleich in Großbritannien, hier nur der ASS-Teil der faktoriellen Studie. 15.480 Erwachsene mit Diabetes ohne bekannte kardiovaskuläre Erkrankung, täglich 100 mg Acetylsalicylsäure oder Placebo. Mittlere Nachbeobachtung 7,4 Jahre. Unterstützung unter anderem durch die British Heart Foundation und Industriepartner, darunter Bayer und Abbott. [Studieninformation der Universität Oxford](https://www.ctsu.ox.ac.uk/research/ascend/ascend-long-term-follow-up/ascend-patient-information).

| Erster Endpunkt je Person | Placebo | ASS | Unterschied für ASS je 1.000 | Publiziertes Ratenverhältnis mit 95-%-Konfidenzintervall |
| --- | --- | --- | --- | --- |
| Schwerwiegendes Gefäßereignis | 743/7.740 ≈ 96/1.000 | 658/7.740 ≈ 85/1.000 | 11 weniger | 0,88 (0,79 bis 0,97) |
| Schwere Blutung | 245/7.740 ≈ 32/1.000 | 314/7.740 ≈ 41/1.000 | 9 mehr | 1,29 (1,09 bis 1,52) |

- Kombinierter Gefäßendpunkt aus nicht tödlichem Herzinfarkt, nicht tödlichem Schlaganfall, transitorischer ischämischer Attacke oder Tod aus Gefäßursache, unter Ausschluss bestätigter intrakranieller Blutungen.
- Als schwere Blutungen wurden intrakranielle, das Sehen bedrohende okuläre, gastrointestinale oder andere schwerwiegende Blutungen erfasst.
- Die standardisierten Anteile und ihre Differenz werden jeweils aus den ursprünglichen Anzahlen berechnet, z. B. `(314 − 245) × 1.000 / 7.740 ≈ 8,91`. Erst die Anzeige rundet auf ganze Personen. Die Ratenverhältnisse und Intervalle sind Angaben aus der Publikation und keine von von100 errechneten Risikoverhältnisse.
- Die Studie beantwortet keine Frage zur Sekundärprävention. Übertragbarkeit, heutiges Ausgangsrisiko, Begleittherapie und persönliche Gewichtung sind gesondert zu prüfen. Kein Grund, eine Medikation auf eigene Faust zu beginnen oder abzusetzen.

Die Zahlen sind in [StudyPage.tsx](../src/pages/StudyPage.tsx) fest hinterlegt und in [App.test.tsx](../src/App.test.tsx) gegen die erwarteten Gruppenwerte geprüft. Eine technische Kontrolle ist keine unabhängige fachliche Begutachtung.

## Warum diese Darstellung?

**Zahlen und Bilder.** [NICE NG197, 1.4.5–1.4.11](https://www.nice.org.uk/guidance/ng197/resources/shared-decision-making.pdf-66142087186885#page=15) empfiehlt absolute Angaben, gleiche Bezugsgrößen und Zeiträume sowie das Zeigen beider Perspektiven. Der zugehörige [Evidenzbericht D](https://www.ncbi.nlm.nih.gov/books/NBK572436/) zeigt uneinheitliche Befunde für manche Darstellungsvergleiche. [Gute Praxis Gesundheitsinformation 2.0, Abschnitt 5.6](https://www.ebm-netzwerk.de/de/medien/pdf/gpgi_2_20160721.pdf#page=13) und die [Leitlinie zur Darstellung von Häufigkeiten](https://www.leitlinie-gesundheitsinformation.de/leitlinie/darstellung-von-haeufigkeiten/empfehlungen/) ergänzen die deutschsprachige Perspektive.

**Forschungsstand.** [Zipkin et al., 2014, NCBI/DARE](https://www.ncbi.nlm.nih.gov/books/NBK242294/?report=reader) fanden Vorteile absoluter Angaben und visueller Hilfen, aber keine generell überlegene Einzelmethode. [Zikmund-Fisher, Benda und Ancker, 2025](https://journals.sagepub.com/doi/full/10.1177/0272989X251346811) ordnen die Befunde der Übersichtsarbeit *Making Numbers Meaningful* ein. Besonders gut gestützt sind einheitliche Nenner und Grafiken, die den Teil im Verhältnis zum Ganzen zeigen. Welche Darstellung hilft, hängt auch von der Aufgabe ab.

**Aktuelle klinische Untersuchung.** [Wang et al., 2026](https://www.sciencedirect.com/science/article/pii/S2451958826002769) verglichen bei 90 Personen mit nicht valvulärem Vorhofflimmern drei grafische Formate. Es zeigte sich kein statistisch gesicherter Unterschied im Verständnis. Das ist kein Beweis der Gleichwertigkeit und keine Begründung dafür, dass eine bestimmte Darstellung allen hilft.

**Entscheidungshilfen.** [Stacey et al., Cochrane 2024](https://www.cochrane.org/evidence/CD001431_patient-decision-aids-help-people-who-are-facing-decisions-about-health-treatment-or-screening) schlossen insgesamt 209 Studien ein. Entscheidungshilfen können Wissen und Einschätzung von Wahrscheinlichkeiten verbessern. Das belegt keine spezifische Wirkung dieses Projekts. [NVL Chronische KHK, Version 7, Kapitel 5](https://www.leitlinien.de/themen/khk/khk_version-7/kapitel-5) legt den Schwerpunkt auf persönliche Ziele und gemeinsame Entscheidungen.

**Hausarztpraxis.** [Gidlow et al., BJGP Open 2021](https://eprints.staffs.ac.uk/6943/7/BJGPO.2021.0049.full.pdf) dokumentieren in 15 Interviews Schwierigkeiten mit Zehnjahresrisiken in englischen Vorsorgegesprächen. Der [RICO-Bericht](https://www.ncbi.nlm.nih.gov/books/NBK573191/) gehört zum selben Untersuchungsprogramm und ist kein unabhängiger zweiter Wirksamkeitsbeleg. [AAFP/FPM 2018 zur Gesprächsführung](https://www.aafp.org/fpm/2018/1100/p28), [AAFP/FPM 2000 zu Rechenbegriffen](https://www.aafp.org/fpm/2000/0500/p59) und [AHRQ, Teach-back](https://www.ahrq.gov/health-literacy/improve/precautions/tool5.html) geben praktische Orientierung. Die älteren Rechenbeispiele dienen nicht als aktuelle Therapieempfehlung.

**Nutzen und Schaden.** Die AHRQ-Methodentexte zu [Nutzen-Schaden-Bewertung](https://www.ncbi.nlm.nih.gov/books/NBK115754/) und [Schadensendpunkten](https://www.ncbi.nlm.nih.gov/books/NBK47098/) betreffen systematische Reviews. Hier dienen sie als methodische Orientierung zur absoluten Darstellung, zur Wahl patientenrelevanter Endpunkte und zu Grenzen vereinfachter Vergleiche.

**Grenzen zusätzlicher Zahlen in der Praxis.** [Rager et al., online am 08.12.2026](https://pubmed.ncbi.nlm.nih.gov/43166426/) verglichen in 24 Hausarztpraxen in Indiana zwei Entscheidungshilfen zur Darmkrebsfrüherkennung. Von 728 randomisierten Erwachsenen mit durchschnittlichem Risiko sahen 688 eine der beiden Fassungen. Die zusätzlichen Zahlen und Figuren zeigten keinen statistisch nachweisbaren Vorteil beim Wissen oder bei der Übereinstimmung von Präferenzen und tatsächlicher Teilnahme. Dies betrifft den Zusatz zu einer vergleichbaren verbalen Entscheidungshilfe in diesem Kontext. Es ist kein allgemeiner Vergleich von Aufklärung mit und ohne Entscheidungshilfe. Grundlage dieser Einordnung ist das [publizierte Abstract](https://doi.org/10.1016/j.pec.2026.110463).

## Recherche

Gezielte Suche am 27.12.2026 in bzw. nach PubMed, NCBI Bookshelf, NICE, Cochrane, AHRQ, AAFP, BJGP Open, deutschen Leitlinien und Originalpublikationen. Suchmuster unter anderem `absolute risk natural frequencies icon arrays primary care`, `risk communication visualizations comprehension randomized 2026`, `shared decision making benefits harms NNT`, `Leitlinie Gesundheitsinformation Darstellung Häufigkeiten` und `ASCEND aspirin diabetes vascular events major bleeding`.

Ausgewählt wurden anwendbare Empfehlungen, einschlägige Übersichtsarbeiten und begrenzte Beispiele aus der Primärversorgung und Inneren Medizin. Kein vollständiges Screening, keine formale Evidenzgraduierung oder unabhängige Doppelprüfung. Auswahl und Aktualität vor einem klinischen Einsatz erneut prüfen. Externe Anbieter können Volltexte oder automatisierte Zugriffe beschränken.

**Für die eigene Fragestellung** · [AWMF](https://register.awmf.org/de/leitlinien) · [NICE](https://www.nice.org.uk/guidance) · [KDIGO](https://kdigo.org/guidelines/) · [ESC](https://www.escardio.org/guidelines) · [DDG](https://www.ddg.info/behandlung-leitlinien/leitlinien-praxisempfehlungen). Diese Portale sind Rechercheeinstiege und keine pauschalen Belege für eigene Zahlen.
