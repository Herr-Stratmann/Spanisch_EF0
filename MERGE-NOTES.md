# Merge-Notizen: Branch `design/metro-a-ipad` → `main`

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
