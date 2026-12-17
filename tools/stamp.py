#!/usr/bin/env python3
"""Versionsstempel setzen (vor jedem Veröffentlichen, oder automatisch per GitHub Action).

Aufruf:  python3 tools/stamp.py

Berechnet einen Hash über alle Dateien der Seite (js/, css/, index.html ohne Stempel) und schreibt ihn in
  - version.json            (wird von js/update.js abgefragt)
  - index.html              (<meta name="app-version">, ?v= an CSS, main.js und im Import-Map-Block)
Der Import-Map-Block hängt ?v=<Hash> an jedes Modul, damit der Browser nach einem Update nie
alte und neue Module mischt. Unverändert, wenn sich nichts geändert hat.

Anzeige-Version „X.Y.Z“: Z zählt bei jeder Änderung automatisch hoch (Korrekturen, Kleinigkeiten).
Y (neue Funktionen oder Inhalte) und X (große Umbauten, z. B. neue Unidad) setzt man bewusst in
version-base.txt (Format „X.Y“); beim nächsten Stempeln beginnt Z wieder bei 0.
"""
import datetime, hashlib, json, pathlib, re, zoneinfo

root = pathlib.Path(__file__).resolve().parent.parent
index = root / 'index.html'
html = index.read_text(encoding='utf-8')

# Stempel entfernen, damit der Hash nur vom Inhalt abhängt
html = re.sub(r'\s*<script type="importmap">.*?</script>', '', html, flags=re.S)
html = re.sub(r'\?v=[0-9a-f]+', '', html)
old = re.search(r'name="app-date" content="([^"]*)', html)
olddate = old.group(1) if old else ''
html = re.sub(r'(name="app-version" content=")[^"]*', r'\1dev', html)
html = re.sub(r'\s*<meta name="app-(date|no)"[^>]*>', '', html)

mods = sorted(p for p in (root / 'js').rglob('*.js'))
h = hashlib.sha256()
h.update(html.encode())
for p in mods + [root / 'css' / 'style.css']:
    h.update(p.relative_to(root).as_posix().encode())
    h.update(p.read_bytes())
v = h.hexdigest()[:10]

imap = {'imports': {('./' + p.relative_to(root).as_posix()): f'./{p.relative_to(root).as_posix()}?v={v}' for p in mods}}
block = '  <script type="importmap">\n' + json.dumps(imap, indent=1) + '\n  </script>\n'

prev = json.loads((root / 'version.json').read_text()) if (root / 'version.json').exists() else {}
base = (root / 'version-base.txt').read_text().strip()  # „X.Y“, bewusst gesetzt
if prev.get('v') == v and prev.get('d') and 'minor' in prev and prev.get('base') == base:
    date, minor = prev['d'], prev['minor']  # unverändert: alten Stand behalten
else:
    date = datetime.datetime.now(zoneinfo.ZoneInfo('Europe/Berlin')).strftime('%d.%m.%Y, %H:%M')
    # Z zählt bei jeder Änderung hoch; neue Basis in version-base.txt: Start bei .0
    minor = prev['minor'] + 1 if prev.get('base') == base and 'minor' in prev else 0
num = f'{base}.{minor}'
html = html.replace('name="app-version" content="dev">', f'name="app-version" content="{v}">\n  <meta name="app-no" content="{num}">\n  <meta name="app-date" content="{date}">')
html = html.replace('href="css/style.css"', f'href="css/style.css?v={v}"')
html = html.replace('src="js/main.js"', f'src="js/main.js?v={v}"')
# Import-Map muss vor dem ersten Modul-Script stehen
html = html.replace('  <script type="module"', block + '  <script type="module"', 1)
index.write_text(html, encoding='utf-8')
(root / 'version.json').write_text(json.dumps({'v': v, 'd': date, 'base': base, 'minor': minor}) + '\n')
print('Version', v)
