// Lernstand: wird automatisch im Browser (localStorage) gespeichert und kann
// als Link, Code oder Datei mitgenommen werden. Es werden keine Daten an einen Server geschickt.
import { VOCAB } from './data/vocab.js';
import { GRAMMAR } from './data/topics.js';

const KEY = 'ef-espanol-unidad2-v1';
export const DAILY_GOAL = 100;      // XP pro Tag für „Meta del día“
export const STREAK_MIN_XP = 30;    // so viel XP braucht ein Tag, damit er für die Racha zählt
const INTERVALS = [0, 1, 2, 4, 7, 14]; // Tage bis zur nächsten Wiederholung je Karteikasten-Fach

export function dayStr(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
export function dayNum(s = dayStr()) {
  const [y, m, d] = s.split('-').map(Number);
  return Math.round(Date.UTC(y, m - 1, d) / 86400000);
}

function fresh() {
  return {
    v: 1, created: dayStr(), xp: 0, xpDay: {},
    streak: { count: 0, best: 0, last: null, jokers: 0 },
    vocab: {},     // id → [fach, fällig_am(Tagnummer)]
    topics: {},    // themaId → { d: { 'JJJJ-MM-TT': [richtig, gesamt] } }
    can: {},       // Checklisten-Häkchen (Selbsteinschätzung)
    badges: {},    // abzeichenId → Datum
    checkin: null, // { date, scores: {thema: [r, n]}, self: {hoeren, schreiben} }
    pasos: {},     // themaId → { paso: beste Quote in % }
    writing: {},   // aufgabeId → { text, days: ['JJJJ-MM-TT', …] }
    stats: { answers: 0, correct: 0, reviews: 0, fixed: 0 },
    last: null,    // zuletzt besuchte Seite
    xpKeys: null,  // { day, keys: [..] } – Aufgaben, für die heute schon XP vergeben wurden (nur Hören)
    saved: null,   // { day: 'JJJJ-MM-TT', xp } – wann zuletzt Link/Code/Datei erzeugt wurde
    errors: {},    // „Mis errores“: schlüssel → { topic, it (Aufgabe), b (geschaffte Wiederholungen), due (Tagnummer), n (Fehlversuche) }
    hist: {},      // Fortschrittsmeldung: 'JJJJ-MM-TT' → { w: Wörter neu sicher (netto), f: Fehler überwunden }, nur die letzten 30 Tage
    probe: [],     // Probeklausuren: [{ day, h, w, s }] mit Quote je Teil in %, höchstens 5
  };
}

function migrate(s) {
  const f = fresh();
  if (!s || typeof s !== 'object') return f;
  const out = Object.assign(f, s);
  out.streak = Object.assign(fresh().streak, s.streak || {});
  out.stats = Object.assign(fresh().stats, s.stats || {});
  if (!out.errors || typeof out.errors !== 'object') out.errors = {};
  if (!out.hist || typeof out.hist !== 'object') out.hist = {};
  if (!Array.isArray(out.probe)) out.probe = [];
  return out;
}

function loadLocal() {
  try { const raw = localStorage.getItem(KEY); if (raw) return migrate(JSON.parse(raw)); } catch (e) { /* ignore */ }
  return fresh();
}

export const state = loadLocal();

/** Merkt sich, dass der Stand gerade gesichert (Link, Code oder Datei) wurde. */
export function markSaved() { state.saved = { day: dayStr(), xp: state.xp }; save(); }

/**
 * Soll an „Guardar“ erinnert werden? Ja, sobald es etwas zu verlieren gibt (ab 50 XP) und
 * noch nie gesichert wurde, seit dem letzten Sichern 150 XP dazugekommen sind
 * oder es mindestens 7 Tage her ist (und seitdem geübt wurde).
 */
export function needsSave() {
  if (state.xp < 50) return false;
  const s = state.saved;
  if (!s) return true;
  const gained = state.xp - (s.xp || 0);
  return gained >= 150 || (gained > 0 && dayNum() - dayNum(s.day) >= 7);
}

export function save() {
  // nur die letzten 60 Tage XP-Verlauf behalten, damit der Link kurz bleibt
  const keys = Object.keys(state.xpDay).sort();
  if (keys.length > 60) keys.slice(0, keys.length - 60).forEach((k) => delete state.xpDay[k]);
  const hk = Object.keys(state.hist || {}).sort();
  if (hk.length > 30) hk.slice(0, hk.length - 30).forEach((k) => delete state.hist[k]);
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* privates Fenster o. Ä. */ }
}

export function replaceState(s) {
  const m = migrate(s);
  for (const k of Object.keys(state)) delete state[k];
  Object.assign(state, m);
  save();
}

export function resetState() { replaceState(fresh()); }

// ---------- kleine Ereignis-Schnittstelle für Hinweise (XP, Abzeichen) ----------
const listeners = new Set();
export const on = (fn) => listeners.add(fn);
const emit = (ev) => listeners.forEach((fn) => fn(ev));

// ---------- XP und Racha ----------
export const xpToday = () => state.xpDay[dayStr()] || 0;

function touchStreak(d) {
  const st = state.streak;
  if (st.last === d) return;
  if (!st.last) st.count = 1;
  else {
    const gap = dayNum(d) - dayNum(st.last);
    if (gap === 1) st.count += 1;
    else if (gap > 1 && gap - 1 <= st.jokers) { st.jokers -= gap - 1; st.count += 1; emit({ type: 'joker', used: gap - 1 }); }
    else st.count = 1;
  }
  st.last = d;
  st.best = Math.max(st.best, st.count);
  if (st.count % 7 === 0 && st.jokers < 2) { st.jokers += 1; emit({ type: 'jokerEarned' }); }
  emit({ type: 'streak', count: st.count });
}

/** Wertet streak.count aus, wie er heute gilt (ohne zu speichern). */
export function currentStreak() {
  const st = state.streak;
  if (!st.last) return 0;
  const gap = dayNum() - dayNum(st.last);
  if (gap <= 1) return st.count;
  return gap - 1 <= st.jokers ? st.count : 0;
}

/** Fortschrittsmeldung: heute eine Kennzahl erhöhen (w = Wörter neu sicher, f = Fehler überwunden). */
export function bump(kind, n = 1) {
  const day = (state.hist[dayStr()] ||= {});
  day[kind] = (day[kind] || 0) + n;
}

/** Die letzten 7 Tage (heute eingeschlossen): geübte Tage, Wörter neu sicher, Fehler überwunden. */
export function weekSummary() {
  let days = 0, words = 0, fixed = 0;
  for (let k = 0; k < 7; k++) {
    const d = dayStr(new Date(Date.now() - k * 86400000));
    if ((state.xpDay[d] || 0) > 0) days++;
    const x = state.hist[d];
    if (x) { words += x.w || 0; fixed += x.f || 0; }
  }
  return { days, words: Math.max(0, words), fixed };
}

export function addXP(n) {
  if (!n) return;
  const d = dayStr();
  const before = state.xpDay[d] || 0;
  state.xp += n;
  state.xpDay[d] = before + n;
  if (before < STREAK_MIN_XP && before + n >= STREAK_MIN_XP) touchStreak(d);
  if (before < DAILY_GOAL && before + n >= DAILY_GOAL) emit({ type: 'goal' });
  emit({ type: 'xp', n });
}

/**
 * Eine beantwortete Aufgabe verbuchen.
 * Punkte gibt es nur beim ersten Versuch; Wiederholungen fälliger Vokabeln bringen einen Bonus.
 * @returns vergebene XP
 */
export function recordAnswer({ topic, correct, hint = false, review = false, retry = false, key = null, bonus = 0 }) {
  if (retry) return 0;
  const d = dayStr();
  state.stats.answers += 1;
  if (topic) {
    const t = (state.topics[topic] ||= { d: {} });
    const r = (t.d[d] ||= [0, 0]);
    r[1] += 1;
    if (correct) r[0] += 1;
  }
  let xp = 0;
  if (correct) {
    state.stats.correct += 1;
    xp = hint ? 7 : 10;
    if (key) { // XP für dieselbe Aufgabe höchstens einmal pro Tag
      if (!state.xpKeys || state.xpKeys.day !== d) state.xpKeys = { day: d, keys: [] };
      if (state.xpKeys.keys.includes(key)) xp = 0; else state.xpKeys.keys.push(key);
    }
    if (review) { xp += 5; state.stats.reviews += 1; }
    if (bonus) xp += bonus;
  }
  addXP(xp);
  checkBadges();
  save();
  return xp;
}

// ---------- Vokabeln (Karteikasten) ----------
export function vocabCard(id) { return state.vocab[id] || null; }
export function isDue(id, t = dayNum()) { const c = state.vocab[id]; return !!c && c[1] <= t; }

/** Ergebnis einer Vokabelabfrage eintragen. Gibt zurück, ob es eine fällige Wiederholung war. */
// „Gekonnt“: Fach 3 oder höher ODER dreimal in Folge richtig (c[2] = Serie). Dieselbe Karte direkt hintereinander zählt für die Serie nicht.
let lastVocabId = null;
export const isSolid = (c) => !!c && (c[0] >= 3 || (c[2] || 0) >= 3);

export function vocabResult(id, correct) {
  const t = dayNum();
  const c = state.vocab[id];
  const review = !!c && c[0] >= 1 && c[1] <= t;
  const wasSolid = isSolid(c);
  const again = lastVocabId === id; // direkt dieselbe Karte noch einmal: keine neue Serienstufe
  lastVocabId = id;
  const streak = correct ? ((c && c[2]) || 0) + (again && c ? 0 : 1) : 0;
  if (!correct) state.vocab[id] = [1, t + 1, 0];           // falsch: morgen wieder
  else if (!c) state.vocab[id] = [2, t + INTERVALS[2], streak]; // neu und gleich gewusst
  else if (c[1] <= t) { const box = Math.min(5, c[0] + 1); state.vocab[id] = [box, t + INTERVALS[box], streak]; }
  else state.vocab[id] = [c[0], c[1], streak]; // vorzeitiges Üben: Fach bleibt, Serie zählt
  const nowSolid = isSolid(state.vocab[id]);
  if (!wasSolid && nowSolid) bump('w', 1);
  else if (wasSolid && !nowSolid) bump('w', -1);
  return review;
}

export function sectionStats(sec) {
  const list = VOCAB.filter((v) => v.sec === sec);
  const t = dayNum();
  let seen = 0, solid = 0, due = 0;
  for (const v of list) {
    const c = state.vocab[v.id];
    if (!c) continue;
    seen++;
    if (isSolid(c)) solid++;
    if (c[1] <= t && c[0] >= 1) due++;
  }
  return { total: list.length, seen, solid, due };
}

export function dueCount() {
  const t = dayNum();
  return Object.values(state.vocab).filter((c) => c[0] >= 1 && c[1] <= t).length;
}

// ---------- Schreiben ----------
export function saveDraft(id, text) {
  const w = (state.writing[id] ||= { text: '', days: [] });
  w.text = text.slice(0, 2000);
  save();
}
/** Schreibaufgabe abschließen: 30 XP, höchstens einmal pro Tag und Aufgabe */
export function finishWriting(id) {
  const w = (state.writing[id] ||= { text: '', days: [] });
  const d = dayStr();
  if (w.days.includes(d)) return 0;
  w.days.push(d);
  addXP(30);
  checkBadges();
  save();
  return 30;
}

// ---------- Lernstufen ----------
// 0 = noch nicht geübt · 1 = angefangen · 2 = einmal sicher (≥80 %, mind. 5 Aufgaben an einem Tag)
// 3 = dominado: an zwei verschiedenen Tagen sicher
export const LEVELS = [
  { es: 'nuevo', de: 'noch nicht geübt' },
  { es: 'en camino', de: 'angefangen' },
  { es: 'casi', de: 'einmal sicher – wiederhole an einem anderen Tag' },
  { es: 'dominado', de: 'an zwei Tagen sicher' },
];

export function topicLevel(id) {
  if (id.startsWith('vocab:')) return vocabLevel(id.slice(6));
  if (id.startsWith('schreiben:')) {
    const w = state.writing[id.slice(10)];
    if (!w) return 0;
    return Math.min(3, (w.days || []).length + 1);
  }
  const t = state.topics[id];
  if (!t) return 0;
  const good = Object.values(t.d).filter(([c, n]) => n >= 5 && c / n >= 0.8).length;
  if (good >= 2) return 3;
  if (good >= 1) return 2;
  return 1;
}

export function vocabLevel(sec) {
  const s = sectionStats(sec);
  if (!s.seen) return 0;
  const share = s.solid / s.total;
  if (share >= 0.8) return 3;
  if (share >= 0.4) return 2;
  return 1;
}

// ---------- Abzeichen ----------
export const BADGES = [
  { id: 'primer-paso', icon: '👣', es: 'Primer paso', de: 'Die erste Aufgabe gelöst' },
  { id: 'checkin', icon: '🧭', es: 'Brújula', de: 'Den Check-in gemacht' },
  { id: 'meta', icon: '🎯', es: 'Meta cumplida', de: 'Das Tagesziel erreicht' },
  { id: 'racha3', icon: '🔥', es: 'Tres días', de: '3 Tage in Folge geübt' },
  { id: 'racha7', icon: '🌋', es: 'Una semana', de: '7 Tage in Folge geübt' },
  { id: 'repaso25', icon: '🔁', es: 'Repetidor', de: '25 fällige Vokabeln wiederholt' },
  { id: 'repaso100', icon: '🏋️', es: 'Memoria de hierro', de: '100 fällige Vokabeln wiederholt' },
  { id: 'palabras50', icon: '📚', es: '50 palabras', de: '50 Vokabeln sicher gekonnt' },
  { id: 'palabras150', icon: '🗺️', es: '150 palabras', de: '150 Vokabeln sicher gekonnt' },
  { id: 'errores5', icon: '🩹', es: 'Aprendo de mis errores', de: '5 Fehler überwunden (3 Wiederholungen an verschiedenen Tagen richtig)' },
  { id: 'errores20', icon: '🛡️', es: 'Cazador de errores', de: '20 Fehler überwunden' },
  { id: 'escritor', icon: '✍️', es: 'Pluma de oro', de: 'Drei Schreibaufgaben abgeschlossen' },
  { id: 'oyente', icon: '🎧', es: 'Buen oído', de: 'Alle Hörtexte bearbeitet' },
  { id: 'dominado1', icon: '⭐', es: 'Primer tema dominado', de: 'Ein Grammatikthema an zwei Tagen sicher' },
  { id: 'dominado6', icon: '🌟', es: 'Seis temas', de: 'Sechs Grammatikthemen dominado' },
  { id: 'dominado-todo', icon: '🏆', es: '¡Todo dominado!', de: 'Alle Grammatikthemen dominado' },
];

function award(id) {
  if (state.badges[id]) return;
  state.badges[id] = dayStr();
  const b = BADGES.find((x) => x.id === id);
  emit({ type: 'badge', badge: b });
}

export function checkBadges() {
  if (state.stats.correct >= 1) award('primer-paso');
  if (state.checkin?.self) award('checkin');
  if (xpToday() >= DAILY_GOAL) award('meta');
  if (state.streak.best >= 3) award('racha3');
  if (state.streak.best >= 7) award('racha7');
  if (state.stats.reviews >= 25) award('repaso25');
  if (state.stats.reviews >= 100) award('repaso100');
  const solid = Object.values(state.vocab).filter(isSolid).length;
  if (state.stats.fixed >= 5) award('errores5');
  if (state.stats.fixed >= 20) award('errores20');
  if (solid >= 50) award('palabras50');
  if (solid >= 150) award('palabras150');
  if (Object.values(state.writing).filter((w) => w.days?.length).length >= 3) award('escritor');
  if (['polideportivo', 'valencia', 'fotos', 'bar', 'encuesta'].every((t) => state.topics['hoeren:' + t])) award('oyente');
  const dom = GRAMMAR.filter((g) => topicLevel(g.id) === 3).length;
  if (dom >= 1) award('dominado1');
  if (dom >= 6) award('dominado6');
  if (dom === GRAMMAR.length) award('dominado-todo');
}

// ---------- Mitnehmen: Code, Link, Datei ----------
function b64urlEncode(bytes) {
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function b64urlDecode(str) {
  const b64 = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4);
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
async function pipe(bytes, stream) {
  const s = new Blob([bytes]).stream().pipeThrough(stream);
  return new Uint8Array(await new Response(s).arrayBuffer());
}

export async function exportCode() {
  save();
  let bytes = new TextEncoder().encode(JSON.stringify(state));
  if (typeof CompressionStream !== 'undefined') {
    try { return 'z' + b64urlEncode(await pipe(bytes, new CompressionStream('deflate-raw'))); } catch (e) { /* Fallback */ }
  }
  return 'j' + b64urlEncode(bytes);
}

export async function decodeCode(code) {
  code = (code || '').trim().replace(/^.*#\/laden\//, '');
  const kind = code[0];
  let bytes = b64urlDecode(code.slice(1));
  if (kind === 'z') bytes = await pipe(bytes, new DecompressionStream('deflate-raw'));
  else if (kind !== 'j') throw new Error('unbekanntes Format');
  const data = JSON.parse(new TextDecoder().decode(bytes));
  if (!data || data.v !== 1) throw new Error('kein Lernstand');
  return migrate(data);
}

export async function exportLink() {
  const base = location.href.split('#')[0];
  return `${base}#/laden/${await exportCode()}`;
}
