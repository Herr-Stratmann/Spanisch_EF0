# Integration: Branch `grammatik-producir` → `main`

Kurzinfo für die Übernahme (auch durch eine andere KI). Der Branch zweigt von `main` bei Commit `51291e4`
(„Grammatik: vier Lernschritte …“) ab und ändert **nur die Prüfung der Schreibaufträge in Paso 4** (`t: 'write'`).

## Was sich ändert

Bisher galt ein Satz als richtig, sobald Wortzahl und geübte Form (`need`) stimmten. Auch *Yo está en casa.* oder
*Mi pueblo es pequeña.* bekamen „¡Muy bien!“. Neuer Ablauf:

1. **Prüfen**: wie bisher `min` und `need`, dazu **typische Fehler** aus `js/satzcheck.js` mit Fundstelle und Hinweis auf Deutsch.
   Bei einem vermuteten Fehlalarm können die SuS „Ich glaube, mein Satz stimmt so“ wählen (zählt als Versuch mit Hilfe).
2. **Vergleichen**: Beispielsatz und zwei Prüffragen der Station (`COMPARE`) plus eine allgemeine, alle abhaken.
   Optional (aufklappbar) LanguageTool mit Zustimmung.
3. **Fertig**: Wurde der Satz inzwischen geändert, wird erneut geprüft. Erst dann `finish(true, tries > 0)`. „Beispiel zeigen“ gibt wie bisher auf.

Erkannt werden u. a.: Person ↔ Verb (*yo está*, *mis padres está*, *mi hermano y yo va*), Adjektiv ↔ Nomen,
*mucho/poco* ↔ Nomen, *mi/mis* ↔ Nomen, Infinitiv nach *tener que / hay que / poder / querer / preferir*,
*hay el*, *a el / de el*, *ser* beim Ort, *estar de* + Herkunft, Alter mit *ser*, falsche Stammwechsel, ¿ ¡,
Akzente bei Fragewörtern, Zahlwörter (Station números), c/qu (Station c-qu).
Getestet: alle `model`-Sätze aus `exercises2.js` und 25 weitere richtige Sätze ohne Fehlalarm, 22 typische Fehlersätze alle erkannt.

## Dateien

| Datei | Art | Hinweis |
| --- | --- | --- |
| `js/satzcheck.js` | neu | `checkSentence(text, it, needRe)`, `TOPIC_RULES` (Regeln je Station), `COMPARE` (Prüffragen je Station). Verbformen kommen aus den `tab`-Aufgaben in `exercises.js` plus einer kleinen eigenen Tabelle. |
| `js/languagetool.js` | neu | **identisch** mit der Datei im Branch `schreiben-gefuehrt`. Werden beide Branches gemergt, gibt es hier keinen Konflikt. |
| `js/views/practice.js` | geändert | nur zwei Import-Zeilen oben und der Renderer `write(…)` in `RENDER`. Import heißt `findErrors`, weil es in der Datei schon eine lokale Funktion `checkSentence` gibt. |
| `css/style.css` | ergänzt | ein Block am Dateiende („Grammatik Paso 4: Satzprüfung“), Klassen `satz-*`. |
| `README.md` | ergänzt | Zeile Paso 4 in der Progressionstabelle, Zeile für `js/satzcheck.js`. |

`exercises2.js` bleibt unverändert. Optional kann eine `write`-Aufgabe ein Feld `bad: [[muster, 'Hinweis'], …]` bekommen
(gleiche Musterschreibweise wie `need`); diese Regeln werden zusätzlich geprüft.

## Übernehmen

```
git fetch origin
git checkout main && git pull
git merge origin/grammatik-producir
```

Konflikte sind nur zu erwarten, wenn auf `main` inzwischen `practice.js` (Renderer `write`), `style.css` (Dateiende) oder `README.md` geändert wurde:

- `css/style.css`, `README.md`: beide Seiten behalten.
- `js/views/practice.js`: den Renderer `write` aus diesem Branch nehmen, sonst die `main`-Fassung. Die zwei Import-Zeilen (`satzcheck.js`, `languagetool.js`) müssen erhalten bleiben.

Wird auch `schreiben-gefuehrt` gemergt: Reihenfolge egal. Beide hängen je einen CSS-Block ans Dateiende (beide behalten).

## Kurztest nach dem Merge

`python3 -m http.server`, dann `#/ejercicios/estar/4`: *Yo está en casa.* → Hinweis „Zu yo gehört die Form estoy.“;
korrigieren → Vergleichsschritt mit Beispiel und Häkchen → „Fertig“ → XP. Tests im Branch liefen in Chrome ohne Konsolenfehler.

Hinweis: `needRe` in `exercises2.js` (schon auf `main`) nutzt Lookbehind-Regex. Das läuft erst ab Safari 16.4 (iPad/iPhone mit iOS 16.4+).

Diese Datei kann nach dem Merge gelöscht werden.
