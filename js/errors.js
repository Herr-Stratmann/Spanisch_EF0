// „Mis errores“: Fehler aus den Grammatikübungen werden gemerkt und in wachsenden Abständen
// (1, 3, 7 Tage) wieder abgefragt. Dreimal an verschiedenen Tagen richtig = Fehler überwunden.
// Dazu gibt es zu jeder fälligen Aufgabe eine neue Aufgabe zur selben Regel („neuer Kontext“),
// damit nicht nur der eine Satz auswendig gelernt wird.
//
// Gespeichert wird eine Kopie der Aufgabe (state.errors), deshalb funktioniert das auch für
// zufällig erzeugte Zahlenaufgaben und bleibt gültig, wenn sich Aufgaben später ändern.
import { state, dayNum, bump } from './store.js';
import { EX, numberItems } from './data/exercises.js';
import { EX2 } from './data/exercises2.js';
import { grammarById } from './data/topics.js';
import { shuffle } from './ui.js';

/** Nur kurze Formate mit eindeutig richtig/falsch; Lückentexte, Satzbaukasten und freies Schreiben nicht. */
export const ELIGIBLE = new Set(['mc', 'gap', 'order', 'fix', 'tr', 'forma', 'match', 'tab']);
const GAPS = [1, 3, 7];           // Tage bis zur nächsten Wiederholung nach 0, 1, 2 geschafften Wiederholungen
const MAX_ENTRIES = 40;           // hält Speicherstand und Sicherungslink klein
export const ROUND_EXACT = 5;     // so viele alte Aufgaben je Runde (dazu je eine neue zur selben Regel)

const hash = (str) => {
  let x = 5381;
  for (let i = 0; i < str.length; i++) x = ((x << 5) + x + str.charCodeAt(i)) | 0;
  return (x >>> 0).toString(36);
};
// Inhalt der Aufgabe als Kennung (mc-Aufgaben mit gleicher Frage, aber anderen Antworten sind verschieden)
const signature = (it) => JSON.stringify([it.t, it.q, it.w, it.verb, it.h, it.o, it.a, it.pairs]);
export const keyOf = (topic, it) => `${topic}:${hash(signature(it))}`;

function snapshot(it) {
  const c = JSON.parse(JSON.stringify(it));
  delete c.shown; delete c.topic; delete c.transfer; delete c.errKey;
  return c;
}

export const hasEntry = (topic, it) => !!state.errors[keyOf(topic, it)];
export const isDue = (topic, it) => {
  const e = state.errors[keyOf(topic, it)];
  return !!e && e.due <= dayNum();
};

/**
 * Ergebnis einer Grammatikaufgabe (erster Versuch) eintragen.
 * @returns 'new' | 'again' | 'advanced' | 'solved' | null
 */
export function noteResult(topic, it, ok) {
  if (!topic || topic.startsWith('vocab:') || !ELIGIBLE.has(it.t)) return null;
  const k = keyOf(topic, it);
  const t = dayNum();
  const e = state.errors[k];
  if (!ok) {
    if (e) { e.b = 0; e.n += 1; e.due = t + GAPS[0]; return 'again'; }
    state.errors[k] = { topic, it: snapshot(it), b: 0, due: t + GAPS[0], n: 1, d: t };
    prune();
    return 'new';
  }
  if (!e || e.due > t) return null; // noch nicht fällig: vorzeitiges Üben ändert nichts
  e.b += 1;
  if (e.b >= GAPS.length) { delete state.errors[k]; state.stats.fixed += 1; bump('f', 1); return 'solved'; }
  e.due = t + GAPS[e.b];
  return 'advanced';
}

function prune() {
  const keys = Object.keys(state.errors);
  if (keys.length <= MAX_ENTRIES) return;
  // am weitesten fortgeschrittene (b hoch) und älteste zuerst entfernen
  keys.sort((a, b) => state.errors[b].b - state.errors[a].b || state.errors[a].d - state.errors[b].d);
  keys.slice(0, keys.length - MAX_ENTRIES).forEach((k) => delete state.errors[k]);
}

export function errorList() {
  return Object.entries(state.errors).map(([key, e]) => ({ key, ...e }))
    .sort((a, b) => a.due - b.due || b.n - a.n);
}
export function errorCounts() {
  const t = dayNum();
  const list = Object.values(state.errors);
  return { open: list.length, due: list.filter((e) => e.due <= t).length, fixed: state.stats.fixed || 0 };
}

/** Kurztext zu einer gespeicherten Aufgabe für die Übersicht */
export function labelOf(it) {
  const strip = (s) => String(s || '').replace(/<[^>]+>/g, '').replace(/___/g, '…');
  if (it.t === 'tab') return `Konjugation: ${it.verb}`;
  if (it.t === 'order') return strip(it.de) || strip(it.w).replace(/\|/g, ' ');
  if (it.t === 'forma') return strip(it.de) || strip(it.w);
  return strip(it.q);
}
/** Lösung zu einer gespeicherten Aufgabe (Text) */
export function answerOf(it) {
  if (it.t === 'mc') return it.o[0];
  if (it.t === 'tab') return it.a.join(', ');
  if (it.t === 'match') return (it.pairs || []).map((p) => p.join(' – ')).join(', ');
  return (it.a || [])[0] || '';
}

// ---------- Neuer Kontext: gleiche Regel, andere Aufgabe ----------
function poolFor(topic) {
  if (topic === 'numeros') return numberItems(12).filter((i) => ELIGIBLE.has(i.t));
  return [...(EX[topic] || []), ...(EX2[topic] || []).filter((i) => !i.p || i.p <= 3)].filter((i) => ELIGIBLE.has(i.t));
}
function siblingFor(topic, it, usedKeys) {
  const pool = poolFor(topic).filter((c) => !usedKeys.has(keyOf(topic, c)) && signature(c) !== signature(it));
  const same = pool.filter((c) => c.t === it.t);
  const pick = shuffle(same.length ? same : pool.filter((c) => c.t !== 'tab'))[0];
  return pick || null;
}

/**
 * Aufgaben für eine Fehlerrunde: fällige alte Aufgaben plus je eine neue zur selben Regel.
 * @param {boolean} force wenn nichts fällig ist, trotzdem offene Fehler üben (ohne Wirkung auf die Abstände)
 */
export function buildRound({ force = false } = {}) {
  const t = dayNum();
  let src = errorList().filter((e) => e.due <= t);
  if (!src.length && force) src = errorList();
  src = src.slice(0, ROUND_EXACT);
  const used = new Set(Object.keys(state.errors));
  const exact = src.map((e) => ({ ...snapshot(e.it), topic: e.topic, errKey: e.key }));
  const fresh = [];
  for (const e of src) {
    if (!grammarById(e.topic)) continue;
    const sib = siblingFor(e.topic, e.it, used);
    if (!sib) continue;
    used.add(keyOf(e.topic, sib));
    fresh.push({ ...snapshot(sib), topic: e.topic, transfer: true });
  }
  return shuffle([...exact, ...fresh]);
}
