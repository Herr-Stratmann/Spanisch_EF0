# Hörtexte

Hier liegen die fertigen MP3-Dateien: `<text>.mp3` (normal) und `<text>-lento.mp3` (langsam).
Fehlt eine Datei, liest die Seite den Text mit der Sprachausgabe des Geräts vor.

Die Sprecherspuren wurden mit ElevenLabs erzeugt (siehe `tools/audio-manifest.json`).
Zusammensetzen: Spuren als `<text>-<sprecher>.mp3` in einen Ordner legen und
`python3 tools/build_audio.py <ordner>` ausführen.
