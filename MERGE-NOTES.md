# Merge-Notizen

Es gibt zwei aufeinander aufbauende Branches:

1. `design/metro-a-ipad`: Startseite Variante A und iPad-Grundlagen (Abschnitt A unten).
2. `design/uebungen-fokus`: baut auf 1. auf; Fokus-Modus für Übungen, deutlichere Arbeitsanweisungen, Erinnerung ans Sichern (Abschnitt B unten).

Empfehlung: **nur `design/uebungen-fokus` nach `main` mergen** (enthält alle Commits von 1.). Wer schrittweise vorgehen will, merged zuerst 1., dann 2.

**Stand von `main` ist bereits eingearbeitet** (bis Commit `375d7f4`, „Grammatik Paso 4: Beispiel zeigen zählt nicht mehr als Antwort“). Konflikte wurden im Branch gelöst, siehe Abschnitt C. Ein Merge nach `main` sollte daher ohne Konflikte gehen, solange `main` sich seitdem nicht geändert hat.

---

# A · Branch `design/metro-a-ipad` → `main`

Diese Datei richtet sich an die Person oder das KI-System, das den Branch vor dem Merge prüft.
Nach dem Merge kann sie gelöscht werden; die dauerhaften Regeln stehen in `DESIGN.md`.

## Ziel

1. Designvariante A („Red de metro, überarbeitet“) umsetzen: kompakte Startseite statt langer Stationsliste.
2. Darstellung und Bedienung auf dem iPad (Hoch- und Querformat, auch iPad mini) zuverlässig machen.

Lerninhalte, Punktelogik (`store.js`), Daten (`js/data/*`) und das Speicherformat im `localStorage` sind **nicht** verändert. Bestehende Lernstände bleiben gültig.

## Geänderte Dateien

| Datei | Änderung |
|---|---|
| `index.html` | Leiste unten: 6 Ziele (Inicio, Hören, Vokabeln, Grammatik, Schreiben, Progreso) statt 5; Linien-Badges und SVG-Symbole statt Emoji. „Guardar“ ist nicht mehr in der Leiste. |
| `js/main.js` | Neue Route `#/red`. `setActiveNav` kennt jetzt `hoeren`, `schreiben`, `red`, `checkin`, `guardar`/`laden` (→ Progreso) und setzt `aria-current="page"`. Neuer Handler: Bei Fokus in einem Textfeld auf Touch-Geräten bekommt `body` die Klasse `typing` (Leiste aus). Toast-Klasse für Abzeichen von `badge` in `got-badge` umbenannt (kollidierte mit `.badge` der Abzeichen-Kacheln und bekam deren gestrichelten Rahmen). |
| `js/views/home.js` | Startseite neu: Anzeigetafel mit Knopf „Los geht’s“, Fällig-Streifen, vier Linien-Karten („Tus líneas“) mit Fortschritt und nächster offener Station, Links zu Check-in und Guardar. Das vollständige Netz wanderte in die neue Funktion `renderNetwork` (`#/red`). |
| `js/views/progress.js` | Knopf „Guardar: sichern oder mitnehmen“ oben (Ersatz für den Leisten-Eintrag). „Mi red“ zeigt jetzt alle vier Linien (vorher nur V und G). |
| `css/style.css` | Siehe unten. |
| `DESIGN.md` | Abschnitte Startseite, Navigation, Touch/iPad; Textfarben-Regel. |

## CSS im Einzelnen

- **Tippflächen ≥ 44 × 44 px:** `.brand`, `.hud-item`, `.can-wrap` (Häkchen 24 px, Label 44 px hoch), `.st-link`, `.crumbs a`, `.pager a`, `.board-next a`, `.btn.small`, `.acc` (44 statt 42), `.chip`, `.self` (Selbstcheck beim Schreiben), alle `details > summary`.
- **Hover:** Alle 11 `:hover`-Regeln stehen jetzt gesammelt am Ende in `@media (hover: hover) and (pointer: fine)`. Grund: Auf dem iPad blieb z. B. `.mode:hover` (Karte komplett dunkel) nach dem Tippen stehen.
- **Kontrast:** neue Variablen `--G-ink: #A65300` (5,4 : 1 auf Weiß) und `--T-ink: #0E6B42`; `--ok` von `#14905A` auf `#0E6B42` (Rückmeldung auf `--ok-bg` jetzt 5,9 : 1 statt 3,7 : 1). Ersetzt nur dort, wo G/T als **Textfarbe** dienten (Paso-Nummer, Pager, Wortzähler, „→ Du kannst …“, Mezcla, Konjugations-Überschrift, Satzbaukasten, Chunks). Linien, Punkte und Balken behalten die Originalfarben.
- **Touch:** `touch-action: manipulation` (kein Doppeltipp-Zoom-Verzug), dezente Tipp-Hervorhebung. Die Ziffern 1–4 vor Antwortoptionen sind bei `(hover: none) and (pointer: coarse)` ausgeblendet; die Tastenkürzel 1–4 funktionieren weiterhin mit Tastatur.
- **Bildschirmtastatur:** `body.typing .nav { display: none }`, damit die feste Leiste in iPad-Safari nicht über der Tastatur hängt und Eingabefelder verdeckt.
- **Safe Areas:** `env(safe-area-inset-*)` für Kopfzeile, `main` und Leiste (wichtig im Querformat und bei `viewport-fit=cover`).
- **Breite:** Variable `--maxw` (860 px; ab 1100 px Fensterbreite 1000 px). Kopfzeile, Inhalt und Leiste nutzen sie gemeinsam.
- **`summary`:** eigener Pfeil (▸, dreht sich beim Öffnen), da der native Marker mit `display: flex` in Safari verschwindet.
- Neue Klassen für die Startseite: `.board-go`, `.section-head`, `.line-cards`, `.line-card(-head/-foot)`, `.line-bar`, `.home-links`; Leiste: `.nav-ico`.

## Geprüft (automatisiert, Chromium mit Touch-Emulation)

Viewports: iPad hoch 820 × 1180, iPad quer 1180 × 820, iPad mini 744 × 1133, Handy 390 × 844.
Seiten: Start, `red`, Check-in, Hören-Liste und -Text, Vokabel-Menü und -Sitzungen (erkennen, schreiben), Grammatik-Liste und -Station, Übungen Paso 1 und 3, Schreiben-Liste und -Aufgabe, Progreso, Guardar.

- Keine JavaScript-Fehler auf allen Seiten und Größen.
- Kein waagerechtes Überlaufen.
- Keine interaktiven Elemente unter 44 × 44 px (außer Links im Fließtext und dem nur per Tastatur sichtbaren „Zum Inhalt springen“).
- Antwort antippen in einer Vokabelsitzung → Rückmeldung erscheint.
- Textfeld antippen → `body.typing`, Leiste ausgeblendet; danach woanders tippen → Leiste wieder da.
- Aktiver Leisten-Eintrag stimmt für Hören, Schreiben, Guardar (→ Progreso) und `#/red` (→ Inicio).
- Startseite mit und ohne Check-in (mit Empfehlungen „Después“).

**Nicht geprüft:** echtes iPad mit Safari/WebKit (in der Prüfumgebung stand nur Chromium zur Verfügung). Bitte vor dem Merge kurz auf einem echten iPad testen:

1. Startseite hoch und quer: vier Karten, Leiste mit sechs Einträgen, nichts abgeschnitten.
2. Lückentext (z. B. Grammatik → Los adjetivos → Paso 3) antippen: Tastatur erscheint, die Leiste unten verschwindet, das Feld bleibt sichtbar.
3. Vokabeln → Übungsform antippen und zurück: Karte bleibt **nicht** dunkel hängen.
4. Ein „kann ich“-Häkchen unter „Ganzes Netz“ antippen: trifft zuverlässig.
5. Mit angeschlossener Tastatur/Trackpad (Magic Keyboard): Leiste bleibt beim Tippen sichtbar (gewollt, da keine Bildschirmtastatur), Hover-Effekte funktionieren.

## Bekannt, bewusst nicht geändert

- Atkinson Hyperlegible hat eine durchgestrichene Null („0 von 34“ wirkt wie „Ø“). Das ist eine Eigenschaft der Schrift (bessere Unterscheidung von O und 0); ein Wechsel der Ziffernschrift wäre eine eigene Designentscheidung.
- In Übungen stehen „Prüfen/Weiter“ weiterhin unter der Aufgabe, nicht in einer festen Leiste am unteren Rand (Entwurf A zeigt das). Das würde `practice.js`, `vocab.js`, `hoeren.js` und `checkin.js` größer umbauen und gehört in einen eigenen Schritt.
- Der Fokus-Modus aus dem Entwurf (Leiste in Übungen ganz ausblenden, ✕ oben links) ist nicht umgesetzt; ausgeblendet wird die Leiste nur bei offener Tastatur.

## Mögliche Konflikte beim Merge

Falls auf `main` inzwischen `css/style.css` geändert wurde: Die Hover-Regeln wurden aus ihren ursprünglichen Zeilen entfernt und am Dateiende gesammelt, und die Navigationsregeln (`.nav …`) wurden komplett ersetzt. Neue Hover-Regeln von `main` bitte ebenfalls in den Block `@media (hover: hover) and (pointer: fine)` verschieben.

---

# B · Branch `design/uebungen-fokus` (baut auf A auf)

## Ziel

1. Übungsrunden im Fokus-Modus: eigener Kopf mit ✕, Schritt-Fortschritt und XP; feste Aktionsleiste unten rechts.
2. Arbeitsanweisungen werden nicht mehr übersehen (Rückmeldung aus dem Unterricht).
3. Erinnerung, den Lernstand zu sichern (Safari kann `localStorage` nach längerer Nichtnutzung löschen; geteilte iPads).

Lerninhalte und Punktelogik unverändert. Neues optionales Feld im Speicherstand: `saved: { day, xp }` (wird von `migrate()` für alte Stände automatisch mit `null` ergänzt).

## Geänderte Dateien

| Datei | Änderung |
|---|---|
| `js/quiz.js` (neu) | `enterFocus/exitFocus`, `quizHead()` (✕, Titel, Zähler, Schritte, XP), `actionBar()` (feste Leiste, `set(...)`), `liftActions(body)` (holt Prüfen/Weiß-ich-nicht aus `.row`- und `.typed`-Zeilen in die Leiste; Event-Handler bleiben erhalten, weil die Knoten nur verschoben werden), `nextButton()`. |
| `js/views/practice.js` | Kopf statt Breadcrumb + Paso-Linie + Balken (die Paso-Linie bleibt auf der Ergebnisseite). Ergebnis je Aufgabe in `results[]`. „Weiter“ kommt in die Aktionsleiste statt in die Rückmeldung. Variable der Akzentleiste in `accents` umbenannt. Hinweis: In `finish()` gibt es eine lokale Konstante `head` (Text der Rückmeldung); der Rundenkopf heißt deshalb überall `qhead`. |
| `js/views/vocab.js` | Wie oben für Erkennen/Schreiben/Wiederholung; Karteikarten („Conocer“) ebenfalls im Fokus-Modus mit Leiste „↻ Später nochmal / ✓ Weiß ich“. |
| `js/views/hoeren.js` | Kopf mit drei Schritten = drei Stufen (Ergebnis je Stufe). „Prüfen“, „Weiter zu Stufe n“ und am Ende „Noch einmal üben / Nächster Text“ in der Aktionsleiste. Stufen-Tipp in Tintenfarbe (`.stage-tip`). |
| `js/views/checkin.js` | Aufgabenteil im Fokus-Modus (✕ = Check-in abbrechen → Startseite); Selbsteinschätzung und Ergebnis wieder normal. |
| `js/ui.js` | `task()` erzeugt jetzt `<div class="task">` mit Stift-Symbol und `<p>` (spanisch/deutsch je eigene Zeile). |
| `js/main.js` | Jede Route entfernt `body.focus` vor dem Rendern. Tastatur-Erkennung verfeinert: `typing` nur, wenn das Feld wirklich angetippt wurde (auch wenn es schon automatisch fokussiert war). Ein programmatisches `focus()` öffnet auf dem iPad keine Tastatur und soll die Aktionsleiste nicht verschieben. |
| `js/store.js` | `markSaved()`, `needsSave()`, Feld `saved`. |
| `js/views/save.js` | Link, Code und Datei rufen `markSaved()` auf. |
| `js/views/schreiben.js` | Aufgabenstellung deutlich: Situation steht im Anweisungskasten, darunter „Das muss in deinem Text vorkommen:“ als nummerierte Liste (statt grauem Kleintext), Mindestwortzahl als Markierung. Zwei nummerierte Schritte: „1 Schreib deinen Text“ und „2 Selbstcheck und abschließen“ (mit Anleitung in Tintenfarbe statt grau). Kein Fokus-Modus. |
| `js/views/home.js` | Gelber Hinweis „Sichere deinen Lernstand“ (`.save-strip`), wenn `needsSave()`. |
| `css/style.css` | Blöcke „Fokus-Modus“, „Hinweis zum Sichern“, „Arbeitsanweisungen deutlich“; alte `.task`-Regeln entfernt; Platzhalter beim Wörter-Ordnen in Tintenfarbe. Ab 900 px Breite im Fokus-Modus größere Aufgabe/Antworten. |
| `DESIGN.md` | Abschnitte Fokus-Modus, Arbeitsanweisungen, Erinnerung an Guardar. |

## Geprüft (Chromium mit Touch-Emulation; iPad hoch/quer, Handy)

- Komplette Runden ohne Fehler: Grammatik Paso 1 (Auswahl, Zuordnen), Vokabeln Erkennen (ganze Runde), Hören (alle drei Stufen), Check-in (alle Aufgaben bis zur Selbsteinschätzung). Danach jeweils Fokus-Modus aus, Leiste unten wieder da.
- Grammatik Paso 3, Vokabeln Schreiben, Karteikarten: Kopf, Schritte und Aktionsleiste korrekt.
- Aktionsleiste liegt bündig am unteren Rand (Abstand 0 px); bei Auswahlaufgaben ist sie bis zur Antwort leer und unsichtbar, danach erscheint „Weiter“.
- Feld antippen → `typing`, Aktionsleiste rutscht unter die Aufgabe; automatischer Fokus allein → keine Änderung.
- Schritt-Fortschritt färbt sich nach jeder Antwort.
- Speicher-Hinweis erscheint nach etwas Üben und verschwindet nach „Link erzeugen“.
- Alle Tippflächen ≥ 44 px, kein waagerechtes Überlaufen, keine Konsolenfehler; die Prüfung von Branch A (alle Seiten) läuft weiterhin ohne Befund.

**Bitte zusätzlich auf einem echten iPad (Safari):**

1. Grammatik → Station → Paso 3: Feld antippen. Die Tastatur öffnet sich, „Prüfen“ steht direkt unter der Aufgabe und ist erreichbar. Tastatur schließen: Leiste wieder unten.
2. Eine Auswahlaufgabe beantworten: „Weiter“ erscheint unten rechts, mit dem Daumen gut erreichbar.
3. ✕ oben links führt zur Übersicht zurück; die Leiste unten ist wieder da.
4. Hören: Während des Scrollens durch die Fragen bleibt „Prüfen“ unten sichtbar.

## Bekannt / bewusst offen

- Die Paso-Linie (Paso 1–4) ist während einer Runde nicht mehr sichtbar, nur auf der Ergebnisseite und der Stationsseite. Bewusst: weniger Ablenkung im Fokus-Modus.
- Das XP-Feld zeigt zu Beginn „+0 XP“.
- Schreibaufgaben (`#/schreiben/…`) sind keine Runde und bleiben ohne Fokus-Modus, haben aber die deutlichere Aufgabenstellung (siehe Tabelle).

---

# C · Abgleich mit `main` (geführtes Schreiben, Satzprüfung Paso 4)

`main` wurde in den Branch gemergt (Merge-Commit „Merge main …“). Gelöste Konflikte und Anpassungen:

| Stelle | Lösung |
|---|---|
| `css/style.css` | Beide Seiten behalten (Blöcke wurden nur an dasselbe Dateiende angehängt). **Kollision:** Das geführte Schreiben von `main` nutzt `.steps`/`.step`; die Schritt-Anzeige des Fokus-Modus heißt deshalb jetzt `.quiz-steps` (auch in `js/quiz.js`). Die neue Hover-Regel `.step button:…:hover` von `main` steht jetzt im Block `@media (hover: hover) and (pointer: fine)`. Nicht mehr benutzte Klassen `.write-step`/`.step-n` entfernt. |
| `js/views/practice.js` | `peeked` (Beispiel angesehen) von `main` übernommen und mit dem Schritt-Fortschritt verbunden: Schritt bekommt Zustand `peek` (grau, „Beispiel angesehen“), Zähler und aktueller Schritt zählen `n + peeked`. Paso 4 (`write`) setzt seine Knöpfe jetzt über `setActions` direkt in die Aktionsleiste: zuerst „Prüfen / Beispiel zeigen“, im Vergleichsschritt „Fertig“ (der Knopf „Fertig“ im Inhalt entfällt), bei erneuten Problemen wieder „Prüfen / Beispiel zeigen“. `btnRow` entfällt. Der Rundenablauf füllt die Leiste nur noch mit gehobenen Knöpfen, wenn es welche gibt. |
| `js/views/schreiben.js` | Geführter Ablauf von `main` (Planear/Escribir/Mejorar/Revisar) vollständig übernommen; darüber die deutlichere Aufgabenstellung aus B (Situation im Anweisungskasten, „Das muss in deinem Text vorkommen:“ als nummerierte Liste mit `p.de`, „Mindestens n Wörter“). Erklärtext unter jeder Schritt-Überschrift (`stepHead`) jetzt `.step-tip` (Tintenfarbe) statt `small muted`. |
| Zähler | Grammatik und Vokabeln zeigen „Aufgabe/Wort x“ bis zum Tippen auf „Weiter“ (vorher sprang die Zahl schon beim Beantworten weiter). |

Geprüft nach dem Abgleich: alle Seiten auf iPad hoch/quer, iPad mini, Handy ohne Fehler, ohne Überlaufen, ohne Tippflächen unter 44 px; alle Runden komplett; Paso 4 mit „Beispiel zeigen“ (Schritt `peek`) und mit Prüfen → Vergleich → Fertig → Weiter; geführtes Schreiben lädt mit der neuen Aufgabenstellung.

## Nachtrag: Enter übersprang die Rückmeldung (Befund aus dem Browsertest)

Wer eine Freitext-Antwort mit Enter abschickte, sah keine Rückmeldung: `finish()` setzt den Fokus auf „Weiter“, und derselbe Enter-Tastendruck löste diesen Knopf sofort aus. Das wirkte wie ein „stummer Sprung“ (Browsertest: mucha/mucho, prefiero, cuarenta y sies, mundo ohne Artikel). Behoben in `nextButton()` (`js/quiz.js`): Tastatur-Klicks (`e.detail === 0`) zählen erst 400 ms nach dem Erscheinen. Geprüft: erstes Enter zeigt die Rückmeldung, zweites Enter geht weiter (Vokabeln Schreiben, Grammatik Paso 2).

## Nachtrag: Designbefunde aus dem Browsertest

| Befund | Umsetzung |
|---|---|
| 10 Player weit weg | Hören: links in der Aktionsleiste ein dauerhafter Knopf „▶ Nochmal hören“ / „■ Stopp“ (auf dem Handy nur Symbol). Er steuert den Player oben (`actionBar().lead()` in `js/quiz.js`, Zustand per `MutationObserver` am Player). |
| 17 Null mit Schrägstrich | Neue Schrift `Ziffern` = nur die Ziffern 0–9 aus Barlow Medium/Bold (OFL, Lizenz `fonts/LICENSE-Barlow.txt`), per `unicode-range` vor Atkinson Hyperlegible in `--text`. Atkinson (auch „Next“) hat keine Null ohne Schrägstrich. Dateien `fonts/barlow-digits-*.woff2`, je ca. 4 KB. |
| 18 Hinweise bleiben stehen | Hören: „Beantworte erst alle Fragen“ verschwindet, sobald alle beantwortet sind. Guardar: Fehlermeldung beim Laden verschwindet beim neuen Einfügen. |
| 18 Leeres Prüfen zeigt nichts | `emptyHint()` in `ui.js`: Feld wackelt, Platzhalter „Schreib zuerst deine Antwort hier hinein.“ (Check-in, Vokabeln, Grammatik). |
| 18 14-Tage-Kreise ohne Datum | Kalender in zwei Wochenzeilen mit Wochentag und Datum, „heute“ umrandet. |
| 18 „Racha“ unerklärt | Progreso: „Racha: Tage in Folge – mit mind. 30 XP“. |
| 18 Toasts überdecken „Weiter“ | Bereits durch die feste Aktionsleiste gelöst (Meldungen erscheinen darüber). |
| 6, 8 stummer Sprung | Siehe Nachtrag „Enter übersprang die Rückmeldung“. |

Geprüft: alle Testläufe (alle Seiten, alle Runden, Paso 4, Enter) ohne Befund; Nochmal hören startet und stoppt den Player; Hinweise verschwinden wie beschrieben.

## Nachtrag: Schreiben – eigener Text bleibt beim Verbessern und Überprüfen sichtbar

Rückmeldung aus dem Unterricht: In „Mejorar“ (Textlupe) und „Revisar“ (Checklisten A–C) war der eigene Text oben aus dem Bild, sobald man zu den Hinweisen scrollte.

- `js/views/schreiben.js`: neue Hilfsfunktion `split(headPanel, sideNodes)`; Schritt 3 und 4 nutzen sie. Das gemeinsame Textfeld (`editor`) steht in `.split-text`, Anleitung (`stepHead`) in `.split-head`, Textlupe bzw. Checklisten in `.split-side`. Logik unverändert.
- `css/style.css` (Block „Schreiben: eigener Text bleibt … sichtbar“): ab 761 px zwei Spalten, Text links `position: sticky` unter der Kopfzeile, Höhe passend zum Bildschirm (max. 640 px). Schmal: Text als kompaktes Feld (ca. ¼ Bildschirmhöhe) oben angeheftet, Akzentleiste erst beim Tippen. Bei offener Bildschirmtastatur (`body.typing`) wird nicht angeheftet.
- Geprüft auf iPad hoch/quer und Handy: Text bleibt sichtbar, auch ganz unten bei „C Selbstcheck“; kein Überlaufen, keine Fehler. Auf echtem iPad bitte prüfen: Revisar öffnen, nach unten scrollen, Text bleibt links stehen; ins Textfeld tippen und mit Tastatur korrigieren.
