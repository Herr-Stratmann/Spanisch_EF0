# ¡A practicar! – Lernseite Spanisch EF, Unidad 2

Interaktive Lern-, Übungs- und Wiederholungsseite zu ¡A tope!, Unidad 2 „Mi mundo y yo“.
Statische Seite (HTML, CSS, JavaScript), ohne Server, ohne Anmeldung, ohne externe Schriftarten. Einziger externer Dienst ist die freiwillige Sprachprüfung mit LanguageTool bei den Schreibaufgaben (siehe unten).

## Veröffentlichen mit GitHub Pages

1. Im Repository: **Settings → Pages**
2. *Source*: „Deploy from a branch“, Branch `main`, Ordner `/ (root)` → **Save**
3. Nach ein bis zwei Minuten ist die Seite unter `https://herr-stratmann.github.io/Spanisch_EF0/` erreichbar.

Alternativ in Netlify das Repository verbinden (kein Build-Befehl, Publish-Verzeichnis `/`).

## Lokal ansehen

```
python3 -m http.server
```
und dann `http://localhost:8000` öffnen. (Direktes Öffnen der `index.html` per Doppelklick funktioniert wegen der JavaScript-Module nicht.)

## Speichern ohne Konto

- Der Lernstand liegt automatisch im `localStorage` des Browsers.
- Unter **Guardar** erzeugen die SuS einen persönlichen Link (oder Code bzw. eine Datei), der den kompletten Stand enthält. Damit lernen sie auf einem anderen Gerät weiter. Der Stand steht im Teil hinter `#` und wird deshalb nicht an den Server übertragen.

## Inhalte bearbeiten

| Datei | Inhalt |
| --- | --- |
| `js/data/vocab.js` | Vokabeln je Abschnitt (Unidad 2: ¡Vamos!, Texto A–C; Unidad 1: Hablamos español, Texto A–C) |
| `js/data/topics.js` | Grammatikthemen mit Kurzerklärung, Fundstelle und Ich-kann-Satz, Checkliste |
| `js/data/checkin.js` | Aufgaben des Check-ins |
| `js/data/exercises.js` | Grammatikübungen je Station (Lücken, Auswahl, Konjugationstabellen), Zahlengenerator |
| `js/data/exercises2.js` | Weitere Aufgaben je Station, nach Paso geordnet: Zuordnen, Wörter ordnen, Sätze aus Bausteinen bilden, Satzbaukasten, Lückentexte (auch mit Wortkasten), Fehler verbessern, umformen, eigene Sätze schreiben |
| `js/data/exercises3.js` | Erweiterter Aufgabenpool (Paso 1, 3 und 4 aller Stationen), wird am Ende von `exercises2.js` eingemischt. Gleiches Format wie dort; Musterlösungen der Schreibaufgaben müssen die eigene Prüfung bestehen |
| `js/errors.js` | „Mis errores“: Fehlerspeicher, Abstände 1/3/7 Tage, Fehlerrunde mit neuen Aufgaben zur selben Regel |
| `js/satzcheck.js` | Satzprüfung (Grammatik Paso 4 und Schreibaufgaben Schritt 4): Person und Bezug, Angleichung, Infinitiv, ser/estar/hay, Regeln je Station, Prüffragen zum Vergleich |
| `js/data/hoeren.js` | Hörtexte, Wörterhilfe und Fragen (global, selektiv, detail) |
| `js/data/schreiben.js` | Schreibaufgaben: Leitpunkte mit gestufter Hilfe, Textlupe zum Verbessern, Selbstcheck, typische Fehler |
| `js/languagetool.js` | Sprachprüfung über LanguageTool (Adresse, Grenzen, deutsche Einordnung der Treffer) |
| `audio/` | MP3s der Hörtexte (siehe `audio/README.md`) |
| `js/store.js` | Punkte, Racha, Karteikasten, Abzeichen, Export/Import |

## Sprachprüfung mit LanguageTool

Bei den Schreibaufgaben (Schritt 4 „Revisar“) können die SuS ihren Text mit LanguageTool prüfen.

- Der Text wird nur auf Knopfdruck und nach einer Zustimmung an `api.languagetool.org` geschickt. Die SuS werden gebeten, keine echten Namen, Adressen oder Telefonnummern zu schreiben.
- Öffentliche API ohne Schlüssel: 20 Anfragen pro Minute und IP. Im Schulnetz teilen sich oft alle Geräte eine IP; bei Überlastung erscheint ein Hinweis, und die typischen Fehler aus dem Unterricht werden trotzdem geprüft.
- Mit einer eigenen LanguageTool-Instanz `LT_URL` in `js/languagetool.js` ändern.

## Mis errores

Falsch beantwortete Grammatikaufgaben (Übungen, Mezcla, Check-in; nicht Lückentexte, Satzbaukasten und freies Schreiben) werden gemerkt und unter `#/errores` gezeigt.

- Wiederholung nach 1, 3 und 7 Tagen. Wer es an drei verschiedenen Tagen richtig hat, hat den Fehler überwunden. Falsch setzt auf „morgen wieder“ zurück.
- Eine Fehlerrunde (`#/ejercicios/errores`) besteht aus bis zu fünf fälligen Aufgaben und je einer neuen Aufgabe zur selben Regel („Neuer Satz, gleiche Regel“). Falsche Antworten dort werden ebenfalls gemerkt.
- Vorzeitiges Üben („Trotzdem üben“) ändert die Abstände nicht. Fällige Fehler richtig wiederholt: 5 XP Bonus.
- Gespeichert wird eine Kopie der Aufgabe in `state.errors` (höchstens 40), sie ist deshalb auch Teil von Link, Code und Datei beim Sichern.

## Gamification – Grundsätze

- XP nur für richtige Antworten beim ersten Versuch, Bonus für fällige Wiederholungen. Zweite Versuche und Karteikarten geben keine Punkte.
- „dominado“ erst, wenn ein Thema an zwei verschiedenen Tagen sicher saß (mind. 5 Aufgaben, 80 %).
- Racha (Tage in Folge, ab 30 XP) mit Joker, Tagesziel, Abzeichen. Keine Rangliste, kein Zeitdruck.

## Design

Siehe `DESIGN.md` (Leitidee „Red de metro“, inkl. verbindlicher Touch- und iPad-Regeln). Schriften: Barlow Condensed und Atkinson Hyperlegible, beide SIL Open Font License, selbst gehostet in `fonts/`.

## Rechte

Alle Übungstexte sind eigene Texte. Lehrwerksseiten und -PDFs gehören nicht in dieses Repository.

## Progression in den Grammatik-Stationen

Jede Station hat vier Lernschritte (Pasos). Alle sind frei wählbar; die Seite empfiehlt den ersten, der noch nicht mit 80 % geschafft ist.

| Paso | Ziel | Formate |
|---|---|---|
| 1 Entender | Formen und Regeln erkennen | Auswahl, Zuordnen |
| 2 Practicar | Formen und Sätze bilden | Lücken, Konjugationstabelle, Wörter ordnen, „Formula frases“, Satzbaukasten |
| 3 Aplicar | im Zusammenhang anwenden | Lückentexte (mit Hinweis oder Wortkasten), Fehler verbessern, umformen |
| 4 Producir | selbst formulieren | kurze Schreibaufträge; die Seite prüft, ob die geübte Form vorkommt, sucht typische Fehler (`js/satzcheck.js`), danach Vergleich mit einem Beispiel und Prüffragen; optional LanguageTool |

Die Formate orientieren sich an den Aufgabentypen von Schülerbuch und Cuaderno, die Inhalte sind eigene.

## Prüfskript

`node tools/pruefen.mjs [uebungen|zahlen|vokabeln|hoeren|probe|schreiben|logik|saetze]` prüft Aufgaben, Lösungen, Vokabeln, Hören/Probeklausur und die Lernlogik automatisch (Exit-Code 1 bei Fehlern). Nach größeren Änderungen nur den betroffenen Bereich laufen lassen. Korrekte Sätze, die die Satzprüfung nie beanstanden darf, stehen in `tools/korrekte-saetze.txt`.

## Versionsnummer
Die Startseite zeigt „Version X.Y.Z“. Z zählt bei jeder Änderung automatisch hoch (GitHub Action `stamp.yml`, sonst `python3 tools/stamp.py`). Y (neue Funktionen oder Inhalte) und X (große Umbauten, z. B. neue Unidad) setzt man bewusst in `version-base.txt`, Format `X.Y`, z. B. `1.5`. Danach beginnt Z wieder bei 0.
