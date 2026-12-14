# Integration: Branch `schreiben-gefuehrt` → `main`

Kurzinfo für die Übernahme (auch durch eine andere KI). Der Branch zweigt von `main` bei Commit `1ed4ad8` ab
und ändert **nur den Bereich Textproduktion**. Andere Bereiche (Hören, Vokabeln, Grammatik, Store) sind unberührt.

## Was sich ändert

Schreibaufgaben laufen jetzt geführt in vier Schritten (Schrittleiste im Metro-Stil, Linie T):

1. **Planear**: Stichwörter je Leitpunkt (optional).
2. **Escribir**: Text schreiben. Redemittel sind **nicht** mehr dauerhaft sichtbar. Unter „Ayuda“ deckt man je Leitpunkt zuerst Wortschatz und dann die Redemittel einzeln auf.
3. **Mejorar** (ab 60 % der Mindestwortzahl): Die **Textlupe** zeigt live, womit der Text besser wird, passend zur Aufgabe (Konnektoren, Adjektive, Häufigkeit, Ortsangaben, Frage am Ende, abwechselnde Satzanfänge …). Sie sucht keine Fehler mehr.
4. **Revisar** (ab Mindestwortzahl):
   - A Contenido: Leitpunkte abhaken, mit automatischem Hinweis „scheint drin zu sein“.
   - B Lengua: **LanguageTool** als erste Prüfung (nach Zustimmung, nur auf Knopfdruck), mit markierten Stellen, deutscher Einordnung und Vorschlag erst auf Klick. Die bisherigen Regex-Regeln laufen zusätzlich als „Typische Fehler aus dem Unterricht“ mit (auch als Ersatz, wenn LanguageTool nicht erreichbar ist).
   - C Selbstcheck: aufgabenbezogene Checkliste.
   - Abschließen nur, wenn Wortzahl, Inhalt, Sprachprüfung (auf dem aktuellen Text) und Selbstcheck erledigt sind. XP-Logik unverändert (`finishWriting`).

## Geänderte Dateien

| Datei | Art | Hinweis |
| --- | --- | --- |
| `js/languagetool.js` | neu | API-Aufruf, 8-s-Sperre zwischen Prüfungen, Fehlertexte, Zustimmung (`localStorage`-Schlüssel `ef-espanol-lt-ok`), deutsche Einordnung der Treffer. Eigene Instanz: `LT_URL` ändern. |
| `js/views/schreiben.js` | ersetzt | `renderList` nur Text geändert, `renderTask` neu. Exporte gleich, `main.js` braucht keine Änderung. |
| `js/data/schreiben.js` | umgebaut | `points` sind jetzt Objekte `{ de, ok, words, phrases }`; neu `frame`, `lupe`; `phrases` auf Aufgabenebene entfällt. `LUPE` heißt jetzt `FEHLER`, `CONNECTORS` entfällt, neu `distinct`, `sameStarts`. |
| `css/style.css` | ergänzt | Nur ein neuer Block am Dateiende („Schreiben: geführter Ablauf“). Bestehende Regeln unverändert. Die Textlupe nutzt die Klasse `.tl-list` (nicht `.lupe-list`, die auf `main` von der Grammatik benutzt wird). |
| `README.md` | ergänzt | Abschnitt Datenschutz/LanguageTool, Tabellenzeile für `js/languagetool.js`. |

Gespeicherte Daten: `state.writing[id]` bekommt zusätzlich `step`, `notes` (Array) und `help` (Objekt). Alte Spielstände laufen ohne Migration weiter.

## Übernehmen

```
git fetch origin
git checkout main && git pull
git merge origin/schreiben-gefuehrt
```

Mögliche Konflikte nur, wenn auf `main` inzwischen eine dieser Dateien geändert wurde:

- `css/style.css`: beide Seiten behalten (neuer Block steht am Ende). Auf `main` gibt es seit Commit `51291e4` einen Block am Ende, daher ist hier ein Konflikt wahrscheinlich: einfach beide Blöcke untereinander stehen lassen.
- `README.md`: beide Seiten behalten.
- `js/data/schreiben.js` oder `js/views/schreiben.js`: Version aus diesem Branch nehmen und die Änderungen von `main` von Hand nachtragen. Wer `LUPE` oder `CONNECTORS` an anderer Stelle importiert, muss auf `FEHLER` umstellen (Stand `1ed4ad8`: nirgends).

## Kurztest nach dem Merge

`python3 -m http.server`, dann `#/schreiben/familia` öffnen: Schritte 3 und 4 sind gesperrt, bis genug Wörter da sind; die Hilfe deckt sich stückweise auf; die Textlupe aktualisiert sich beim Tippen; „Sprache prüfen“ verlangt die Zustimmung und zeigt danach Treffer oder eine Meldung (offline, ausgelastet). Getestet in Chrome mit nachgestellter LanguageTool-Antwort, auch für den Fall „ausgelastet“ (HTTP 429), mobil 390 px.

Diese Datei kann nach dem Merge gelöscht werden.
