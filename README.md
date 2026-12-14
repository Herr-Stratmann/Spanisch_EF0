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
| `js/data/vocab.js` | Vokabeln je Abschnitt (¡Vamos!, Texto A–C, Unidad 1) |
| `js/data/topics.js` | Grammatikthemen mit Kurzerklärung, Fundstelle und Ich-kann-Satz, Checkliste |
| `js/data/checkin.js` | Aufgaben des Check-ins |
| `js/data/exercises.js` | Grammatikübungen je Station (Lücken, Auswahl, Konjugationstabellen), Zahlengenerator |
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

## Gamification – Grundsätze

- XP nur für richtige Antworten beim ersten Versuch, Bonus für fällige Wiederholungen. Zweite Versuche und Karteikarten geben keine Punkte.
- „dominado“ erst, wenn ein Thema an zwei verschiedenen Tagen sicher saß (mind. 5 Aufgaben, 80 %).
- Racha (Tage in Folge, ab 30 XP) mit Joker, Tagesziel, Abzeichen. Keine Rangliste, kein Zeitdruck.

## Design

Siehe `DESIGN.md` (Leitidee „Red de metro“). Schriften: Barlow Condensed und Atkinson Hyperlegible, beide SIL Open Font License, selbst gehostet in `fonts/`.

## Rechte

Alle Übungstexte sind eigene Texte. Lehrwerksseiten und -PDFs gehören nicht in dieses Repository.
