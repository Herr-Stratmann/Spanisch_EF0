# Designnotizen

Leitidee: **Red de metro.** Die Unidad heißt „Mi mundo y yo“ und dreht sich um Stadt, Viertel und Wege. Die Seite übernimmt deshalb die Sprache spanischer Metro-Beschilderung: Die drei Klausurbereiche sind Linien, die Themen sind Stationen, der Lernstand ist der Füllgrad der Station.

- **Das eine laute Element:** die Anzeigetafel „Próxima parada“ auf der Startseite (dunkles Schild, große Schmalschrift, Linienbadge). Alles andere bleibt ruhig.
- **Linien** (Farbe trägt Bedeutung, nicht Dekoration): H Hörverstehen `#C8236A`, V Vocabulario `#1F5FBF`, G Gramática `#C46200`, T Textproducción `#14905A`.
- **Text in Linienfarbe** nutzt dunklere Töne, damit kleine Schrift mind. 4,5 : 1 Kontrast hat: `--G-ink #A65300`, `--T-ink #0E6B42`; Erfolgsfarbe `--ok #0E6B42`. Die hellen Linienfarben bleiben für Linien, Punkte, Balken und Badges.
- **Grundfarben:** Bahnsteig `#F4F6F9`, Fläche `#FFFFFF`, Tinte/Schild `#16213E`, gedämpft `#5B6478`, Schiene `#D5DAE3`, Signalgelb `#FFC72C` (nur XP, Racha, Tagesziel).
- **Schrift:** Barlow Condensed 600/700 für Überschriften, Stationsnamen und Zahlen (Beschilderung); Atkinson Hyperlegible für Fließtext und Aufgaben (gut lesbar, klare Unterscheidung ähnlicher Buchstaben). Beide selbst gehostet (SIL OFL), keine externen Anfragen.
- **Stationen:** 0 = leerer Ring, 1 = dicker Ring, 2 = halb gefüllt, 3 = gefüllt (dominado).
- Satzschreibweise, keine Versal-Labels, keine Mittelpunkt-Ketten in Metadaten.
- Bewegung nur als Antwort auf Handlungen (richtig/falsch, Abzeichen).

## Startseite (Variante A, seit Branch `design/metro-a-ipad`)

- Oben die Anzeigetafel mit großem Knopf „Los geht’s“, darunter ggf. der Streifen „Vokabeln fällig“.
- Darunter **„Tus líneas“: vier Linien-Karten** (2 × 2, auf dem Handy untereinander) mit Fortschrittsbalken, Kennzahl und nächster offener Station. Jede Karte führt zur Übersichtsseite der Linie.
- Das **ganze Netz** mit allen Stationen und „kann ich“-Häkchen liegt unter `#/red` („Ganzes Netz ›“).

## Navigation

- Leiste unten mit sechs Zielen: Inicio, Hören, Vokabeln, Grammatik, Schreiben, Progreso. Jede Linie hat ihr Badge als Symbol. Guardar ist über Progreso und die Startseite erreichbar und markiert in der Leiste „Progreso“.

## Touch und iPad (verbindlich)

- Jede Tippfläche mindestens 44 × 44 px (auch Häkchen-Labels, aufklappbare `summary`, Rücksprung-Links).
- `:hover`-Effekte nur in `@media (hover: hover) and (pointer: fine)`, sonst „kleben“ sie nach dem Tippen.
- Die Zahlen 1–4 vor Antworten (Tastenkürzel) werden auf reinen Touch-Geräten ausgeblendet.
- Ist ein Textfeld fokussiert (Bildschirmtastatur offen), blendet `body.typing` die Leiste unten aus.
- Safe Areas (`env(safe-area-inset-*)`) für Kopfzeile, Inhalt und Leiste; ab 1100 px Breite ist die Spalte 1000 px breit statt 860 px.
