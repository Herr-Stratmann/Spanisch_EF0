// Prüft, ob es eine neuere Version der Seite gibt, und zeigt dann ein dezentes Banner.
// Die eigene Version steht im <meta name="app-version">, die aktuelle in version.json
// (beides schreibt tools/stamp.py). Der Lernstand liegt in localStorage und bleibt erhalten.
const own = document.querySelector('meta[name="app-version"]')?.content;
const MIN_GAP = 60 * 1000;        // höchstens eine Prüfung pro Minute
const EVERY = 10 * 60 * 1000;     // und sonst alle 10 Minuten bei offenem Tab
let last = 0;
let shown = false;

async function check() {
  if (!own || own === 'dev' || shown || !/^https?:$/.test(location.protocol)) return;
  if (Date.now() - last < MIN_GAP) return;
  last = Date.now();
  try {
    const r = await fetch('version.json?t=' + Date.now(), { cache: 'no-store' });
    if (!r.ok) return;
    const { v } = await r.json();
    if (v && v !== own) banner();
  } catch (e) { /* offline: später erneut versuchen */ }
}

async function reload() {
  try { await fetch(location.pathname, { cache: 'reload' }); } catch (e) { /* egal */ }
  location.reload();
}

function banner() {
  shown = true;
  const b = document.createElement('div');
  b.className = 'update-bar';
  b.setAttribute('role', 'status');
  const t = document.createElement('span');
  t.textContent = 'Neue Version verfügbar. Dein Lernstand bleibt erhalten.';
  const go = document.createElement('button');
  go.className = 'btn primary';
  go.textContent = 'Jetzt aktualisieren';
  go.addEventListener('click', () => { go.disabled = true; reload(); });
  const x = document.createElement('button');
  x.className = 'update-x';
  x.setAttribute('aria-label', 'Später');
  x.textContent = '×';
  x.addEventListener('click', () => { b.remove(); shown = false; last = Date.now() + EVERY; });
  b.append(t, go, x);
  document.body.append(b);
}

check();
setInterval(check, EVERY);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') check(); });
window.addEventListener('pageshow', (e) => { if (e.persisted) check(); });
