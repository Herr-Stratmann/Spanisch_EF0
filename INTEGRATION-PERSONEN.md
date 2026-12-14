# Integration: Branch `personen-check` → `main`

Kurzinfo für die Übernahme (auch durch eine andere KI). Der Branch zweigt von `main` bei `b5e0245` ab und
**enthält bereits den Branch `grammatik-producir`** (Merge-Commit `39e2f95`, CSS-Konflikt aufgelöst: beide Blöcke behalten).
`grammatik-producir` muss also nicht mehr separat gemergt werden.

## Inhalt

1. **Aus `grammatik-producir`**: Satzprüfung für Paso 4 der Grammatik (`js/satzcheck.js`, Renderer `write` in
   `js/views/practice.js`, CSS-Block „Grammatik Paso 4“). Prüfen → mit Beispiel vergleichen (Prüffragen) → Fertig; optional LanguageTool.
2. **Neu: Person und Bezug** (`checkPersons` in `js/satzcheck.js`): Passen die Verben zur gemeinten Person?
   - Schreibaufgabe über eine andere Person (`persons: { mode: 'third' }`): *Me llamo / Tengo / Soy / leo* → *se llama / tiene / es / lee*.
   - tú- oder vosotros-Formen ohne Bezug (*los fines de semana vas al cine*, *nunca paseais*) → „Wer ist gemeint? ich → voy, wir → vamos, er/sie → va“.
   - Fragen (¿ … ?), Sätze mit ausdrücklichem Subjektpronomen und Texte, die jemanden ansprechen (`persons: { address: true }`), werden nicht beanstandet.
   - Verbformen: Tabellen aus `exercises.js`, eigene Tabellen für unregelmäßige Verben, alle regelmäßigen Verben aus `vocab.js` automatisch konjugiert (auch ohne Akzent: *paseais*).
3. **Schreibaufgaben Schritt 4 (B Lengua)**: Statt der alten Regex-Liste `FEHLER` läuft jetzt die vollständige Satzprüfung
   (`checkSentence` inkl. Person und Bezug, Angleichung, ser/estar/hay …). Ergebnisse unter „Hinweise der Seite“.
   Abschließen erst, wenn keine Hinweise offen sind oder die SuS „Ich habe alles geprüft, es stimmt so“ bestätigt haben (für Fehlalarme).
   `FEHLER` bleibt in `js/data/schreiben.js` als Nachschlageliste, wird aber nicht mehr importiert.
4. **Daten**: In `js/data/schreiben.js` haben `familia` und `invitacion` jetzt `persons: { address: true }`, `ficha` hat `persons: { mode: 'third' }`.
5. Grammatik Paso 4 nutzt die Personenprüfung ebenfalls (tú/vosotros ohne Bezug).

6. **Ehrliche Rückmeldung**: In Schritt 4 (B Lengua) steht ein kurzer Kasten „So hilft dir die Prüfung“ (`checkInfo()` in `schreiben.js`):
   was LanguageTool kann, was die Seite prüft, dass beide sich irren können und dass keine Meldung nicht „alles richtig“ heißt.
   „¡Muy bien!“ bei „nichts gefunden“ entfällt; Hinweislisten sagen „Meist stimmt der Hinweis, aber nicht immer“.
   Grammatik Paso 4 hat die Kurzfassung im Vergleichsschritt. CSS-Klasse `.howcheck` (Block am Dateiende).

## Geänderte Dateien (gegenüber `main` b5e0245)

`js/satzcheck.js` (neu), `js/views/practice.js` (Imports + Renderer `write`), `js/views/schreiben.js` (Import, Schritt 4: `drawLocal`, `finish`, zwei Zustandsvariablen),
`js/data/schreiben.js` (Feld `persons`, Kommentar), `css/style.css` (Block „Grammatik Paso 4“ am Ende), `README.md`.

## Übernehmen

```
git fetch origin
git checkout main && git pull
git merge origin/personen-check
```

Konflikte nur, wenn auf `main` nach `b5e0245` dieselben Stellen geändert wurden. `css/style.css`/`README.md`: beide Seiten behalten.
`practice.js`/`schreiben.js`: Fassung aus diesem Branch für den Renderer `write` bzw. Schritt 4 nehmen, Änderungen von `main` daneben behalten.

## Getestet

- Testtext „Una persona inventada“ (Pedro, 1. Person, *vas*, *paseais*, *leo*): alle 7 Stellen erkannt, mit passender Form.
- Je ein richtiger Mustertext zu allen 6 Schreibaufgaben: kein Fehlalarm.
- Grammatik: alle Beispielsätze und 25 weitere richtige Sätze ohne Fehlalarm, 22 Fehlersätze erkannt.
- Chrome, beide Bereiche, keine Konsolenfehler.

Kurztest: `#/schreiben/ficha`, Text in der Ich-Form schreiben, in Schritt 4 „Sprache prüfen“ → Hinweise „Du beschreibst eine andere Person …“.

Diese Datei kann nach dem Merge gelöscht werden.
