// Prüflauf für die Lernseite: lässt jede Aufgabe gegen die eigene Prüfung der Seite laufen.
// Aufruf:  node tools/pruefen.mjs [bereich …] [--dump=datei]
//   Bereiche: vokabeln, uebungen, saetze, zahlen, hoeren, probe, schreiben, logik   (ohne Angabe: alle)
// Ausgabe: FEHLER (muss behoben werden), WARNUNG (prüfen, kann Absicht sein). Exit-Code 1 bei FEHLER.
// Es wird dieselbe Prüflogik benutzt wie im Browser (js/ui.js checkTyped, js/satzcheck.js, js/views/vocab.js).
// Nur die Darstellung der Aufgabentypen (js/views/practice.js) ist nachgebaut, siehe „Typen“ unten.
// Nach jeder Änderung an Inhalten: Skript laufen lassen. Es ist bewusst ohne Abhängigkeiten (nur Node ≥ 18).

import { writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';

// ---- minimale Browser-Attrappe, damit die Module importiert werden können ----
const mem = {};
globalThis.localStorage = { getItem: (k) => mem[k] ?? null, setItem: (k, v) => { mem[k] = String(v); }, removeItem: (k) => { delete mem[k]; } };
globalThis.document = { createElement: () => ({}), getElementById: () => null, addEventListener() {}, querySelector: () => null, querySelectorAll: () => [] };
globalThis.window = globalThis;
globalThis.location = { hash: '', href: 'http://localhost/' };
globalThis.Node = class {};

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', 'js');
const imp = (p) => import(pathToFileURL(join(ROOT, p)).href);
const [{ EX, numberItems, numEs }, { EX2, needRe }, ui, sc, vocabView, V, store, topics, errors, checkinD, hoerenD, probeD, probeH, schreibenD] = await Promise.all([
  imp('data/exercises.js'), imp('data/exercises2.js'), imp('ui.js'), imp('satzcheck.js'), imp('views/vocab.js'), imp('data/vocab.js'),
  imp('store.js'), imp('data/topics.js'), imp('errors.js'), imp('data/checkin.js'), imp('data/hoeren.js'), imp('data/probe.js'), imp('data/probe-hoeren.js'), imp('data/schreiben.js'),
]);
const { checkTyped, clean, loose } = ui;
const { checkSentence, plausibility, hasNumberWord } = sc;

const args = process.argv.slice(2);
const want = args.filter((a) => !a.startsWith('--'));
const dumpFile = (args.find((a) => a.startsWith('--dump=')) || '').slice(7);
const on = (k) => !want.length || want.includes(k);

const out = [];
let nErr = 0, nWarn = 0;
const rep = (level, area, msg) => { out.push(`${level} [${area}] ${msg}`); if (level === 'FEHLER') nErr++; else nWarn++; };
const err = (area, msg) => rep('FEHLER', area, msg);
const warn = (area, msg) => rep('WARNUNG', area, msg);
const strip = (s) => String(s ?? '').replace(/<[^>]+>/g, '');
const dump = [];

// ---------------------------------------------------------------------------
// Alle Grammatikaufgaben einsammeln (wie pasoPool in practice.js)
const items = [];
for (const [topic, list] of Object.entries(EX)) list.forEach((it, i) => items.push({ ...it, topic, src: `exercises.js ${topic}#${i + 1}`, p: it.t === 'mc' ? 1 : 2 }));
for (const [topic, list] of Object.entries(EX2)) list.forEach((it, i) => items.push({ ...it, topic, src: `exercises2/3.js ${topic}#${i + 1}` }));
const where = (it) => `${it.src} (${it.t}, Paso ${it.p})`;
const sig = (it) => JSON.stringify([it.t, it.q, it.w, it.verb, it.o, it.a, it.pairs, it.text]);

// ---- Typen: Aufgabenformate wie in practice.js ----
function clozeGaps(text) {
  const gaps = [];
  text.split(/(\{[^}]+\})/).forEach((seg) => {
    const m = seg.match(/^\{([^|}]+)\|?([^}]*)\}$/);
    if (m) gaps.push({ ans: m[1].split('/').map((s) => s.trim()), hint: (m[2] || '').trim() });
  });
  return gaps;
}
const filledCloze = (text) => text.replace(/\{([^|}]+)\|?[^}]*\}/g, (_, a) => a.split('/')[0].trim());

// ---------------------------------------------------------------------------
if (on('uebungen')) {
  const seen = new Map();
  for (const it of items) {
    const w = where(it);
    const s = sig(it);
    if (seen.has(s)) warn('uebungen', `Doppelte Aufgabe: ${w} = ${seen.get(s)}`); else seen.set(s, w);
    if (!['mc', 'gap', 'tab', 'match', 'order', 'forma', 'fix', 'tr', 'cloze', 'kasten', 'write'].includes(it.t)) { err('uebungen', `Unbekannter Typ ${it.t}: ${w}`); continue; }
    if (it.p && ![1, 2, 3, 4].includes(it.p)) err('uebungen', `Ungültiger Paso: ${w}`);
    if (!topics.grammarById(it.topic)) err('uebungen', `Unbekannte Station ${it.topic}: ${w}`);

    if (it.t === 'mc') {
      if (!Array.isArray(it.o) || it.o.length < 2) { err('uebungen', `mc braucht mind. 2 Optionen: ${w}`); continue; }
      const cl = it.o.map(clean);
      if (new Set(cl).size !== cl.length) err('uebungen', `mc: doppelte Optionen: ${w}: ${strip(it.q)} → ${it.o.join(' | ')}`);
      if (!it.q) err('uebungen', `mc ohne Frage: ${w}`);
      // Frage mit Lücke: jede Option einsetzen, die Seite meldet typische Fehler → falsche Optionen sollten (meist) auffallen
      if (it.q?.includes('___')) {
        const filled = it.o.map((o) => ({ o, f: it.q.replace('___', o === '—' ? '' : o).replace(/\s+/g, ' ') }));
        const good = checkSentence(filled[0].f, { topic: it.topic }, needRe);
        if (good.length) warn('saetze', `Richtige mc-Lösung wird von der Satzprüfung beanstandet: ${w}: „${filled[0].f}“ → ${good.map((g) => g.msg).join('; ')}`);
      }
    }
    if (it.t === 'gap') {
      if (!it.q?.includes('___')) warn('uebungen', `gap ohne ___ in der Frage: ${w}: ${strip(it.q)}`);
      if (!it.a?.length || it.a.some((a) => !clean(a))) err('uebungen', `gap ohne gültige Lösung: ${w}`);
      for (const a of it.a || []) if (!checkTyped(a, it.a).ok) err('uebungen', `gap: eigene Lösung wird nicht akzeptiert: ${w}: ${a}`);
      if (!it.h && /\b(estar|ser|ir|hacer|tener|poder|querer)\b/.test('')) { /* Platzhalter */ }
    }
    if (it.t === 'tab') {
      if (it.a?.length !== 6) err('uebungen', `tab braucht 6 Formen: ${w}`);
      else for (const a of it.a) if (!checkTyped(a, [a]).ok) err('uebungen', `tab: Form nicht akzeptiert: ${w}: ${a}`);
    }
    if (it.t === 'match') {
      const left = it.pairs.map((p) => clean(p[0]));
      if (new Set(left).size !== left.length) err('uebungen', `match: gleiche linke Seite doppelt: ${w}`);
      // Mehrdeutig, wenn dieselbe rechte Option für mehrere linke Seiten passt (Auswahl enthält alle rechten Werte)
      const rights = it.pairs.map((p) => p[1]);
      const rc = rights.map(clean);
      rc.forEach((r, i) => { if (rc.indexOf(r) !== i) warn('uebungen', `match: rechte Seite doppelt (Auswahl eindeutig?): ${w}: ${rights[i]}`); });
      // Satzprüfung: passt jedes Paar mit Lücke grammatisch?
      for (const [l, r] of it.pairs) if (l.includes('___')) {
        const f = checkSentence(l.replace('___', r), { topic: it.topic }, needRe);
        if (f.length) warn('saetze', `match-Paar wird von der Satzprüfung beanstandet: ${w}: „${l.replace('___', r)}“ → ${f.map((g) => g.msg).join('; ')}`);
      }
      // Alternative Zuordnung: gilt dieselbe rechte Option auch für eine andere linke Seite (Adjektiv-Invarianz u. Ä.)?
      for (const [l, r] of it.pairs) for (const [l2, r2] of it.pairs) {
        if (l === l2 || clean(r) === clean(r2)) continue;
        const f = checkSentence(`${l} ${r2}`, { topic: it.topic }, needRe);
        if (/^(un|una|el|la|los|las|dos|muchas|mucho)\b/i.test(l) && !f.length && it.topic === 'adjetivos') warn('mehrdeutig', `match (Adjektive): „${l} ${r2}“ sieht auch richtig aus, gilt aber als falsch: ${w}`);
      }
    }
    if (it.t === 'order') {
      const tiles = it.w.split('|');
      const tileBag = tiles.map(clean).filter(Boolean).sort().join(' ');
      it.a.forEach((a) => {
        const bag = clean(a).split(' ').filter(Boolean).sort().join(' ');
        if (bag !== tileBag) err('uebungen', `order: Lösung lässt sich mit den Kärtchen nicht bauen: ${w}: ${a}`);
      });
      // Kärtchen können nur mit Leerzeichen verbunden werden → Lösung muss genau so zusammengesetzt sein
      if (!it.a.some((a) => clean(a) === clean(tiles.join(' ')))) warn('uebungen', `order: Kärtchenfolge ist selbst keine akzeptierte Lösung: ${w}`);
      if (!it.de) warn('uebungen', `order ohne deutsche Bedeutung: ${w}`);
      const f = checkSentence(it.a[0], { topic: it.topic }, needRe);
      if (f.length) warn('saetze', `order-Lösung wird von der Satzprüfung beanstandet: ${w}: „${it.a[0]}“ → ${f.map((g) => g.msg).join('; ')}`);
      // andere sinnvolle Reihenfolgen: Satzanfang mit Zeitangabe/Ort vertauscht? Hinweis nur bei kurzen Sätzen mit Adverb
      if (it.a.length === 1 && /\b(hoy|mañana|ahora|después|por la tarde|a las)\b/i.test(it.a[0]) && !/^¿/.test(it.a[0])) warn('mehrdeutig', `order: Zeitangabe könnte auch vorn/hinten stehen, nur eine Lösung: ${w}: ${it.a[0]}`);
    }
    if (it.t === 'forma') {
      const chunks = it.w.split('/').map((c) => c.trim());
      if (chunks.length < 2) warn('uebungen', `forma mit nur einem Baustein: ${w}`);
      it.a.forEach((a) => {
        if (!checkTyped(a, it.a).ok) err('uebungen', `forma: eigene Lösung nicht akzeptiert: ${w}`);
        const f = checkSentence(a, { topic: it.topic }, needRe);
        if (f.length) warn('saetze', `forma-Lösung wird von der Satzprüfung beanstandet: ${w}: „${a}“ → ${f.map((g) => g.msg).join('; ')}`);
      });
      if (it.a.length === 1 && chunks.length >= 4) warn('mehrdeutig', `forma: nur eine akzeptierte Wortstellung bei ${chunks.length} Bausteinen (Pronomen/Satzstellung prüfen): ${w}: ${it.w} → ${it.a[0]}`);
    }
    if (it.t === 'fix') {
      for (const a of it.a) {
        if (clean(a) === clean(it.q)) err('uebungen', `fix: Lösung ist gleich dem fehlerhaften Satz (Eingabe wird „nicht geändert“ abgewiesen): ${w}: ${it.q}`);
        if (loose(a) === loose(it.q)) warn('uebungen', `fix: Lösung unterscheidet sich nur im Akzent (Hinweis „Akzent“ zählt als richtig): ${w}`);
        const f = checkSentence(a, { topic: it.topic }, needRe);
        if (f.length) warn('saetze', `fix-Lösung wird von der Satzprüfung beanstandet: ${w}: „${a}“ → ${f.map((g) => g.msg).join('; ')}`);
      }
    }
    if (it.t === 'tr') {
      if (!it.how) err('uebungen', `tr ohne Anweisung: ${w}`);
      for (const a of it.a) {
        if (clean(a) === clean(it.q)) err('uebungen', `tr: Lösung gleich Ausgangssatz: ${w}`);
        const f = checkSentence(a, { topic: it.topic }, needRe);
        if (f.length) warn('saetze', `tr-Lösung wird von der Satzprüfung beanstandet: ${w}: „${a}“ → ${f.map((g) => g.msg).join('; ')}`);
      }
    }
    if (it.t === 'cloze') {
      const gaps = clozeGaps(it.text);
      if (!gaps.length) err('uebungen', `cloze ohne Lücken: ${w}`);
      if ((it.text.match(/\{/g) || []).length !== (it.text.match(/\}/g) || []).length || (it.text.match(/\{/g) || []).length !== gaps.length) err('uebungen', `cloze: Klammern passen nicht zu den Lücken: ${w}`);
      gaps.forEach((g, k) => {
        if (g.ans.some((a) => !clean(a))) err('uebungen', `cloze: leere Lösung in Lücke ${k + 1}: ${w}`);
        for (const a of g.ans) if (!checkTyped(a, g.ans).ok) err('uebungen', `cloze: eigene Lösung nicht akzeptiert: ${w}: ${a}`);
      });
      if (it.bank) {
        const bag = gaps.map((g) => g.ans[0]);
        if (new Set(bag.map(clean)).size < bag.length) warn('uebungen', `cloze mit Wortkasten: gleiche Wörter mehrfach im Kasten (jedes Kärtchen einzeln wählbar, aber mehrdeutig): ${w}: ${bag.join(', ')}`);
        gaps.forEach((g, k) => { if (g.hint && g.hint !== '?' && /\p{L}/u.test(g.hint) && !it.bank) { /* Hinweis wird bei bank ausgeblendet */ } });
      }
      const filled = filledCloze(it.text);
      for (const sent of filled.split(/(?<=[.!?])\s+/)) {
        const f = checkSentence(sent, { topic: it.topic }, needRe);
        if (f.length) warn('saetze', `cloze-Lösung wird von der Satzprüfung beanstandet: ${w}: „${sent}“ → ${f.map((g) => g.msg).join('; ')}`);
      }
      // Hinweise ohne Lösung-Verrat: Hinweis darf nicht die Lösung selbst sein (nur bei Text ohne bank)
      gaps.forEach((g, k) => { if (!it.bank && g.hint && clean(g.hint) === clean(g.ans[0]) && it.topic !== 'adjetivos') warn('uebungen', `cloze: Hinweis verrät die Lösung: ${w}: Lücke ${k + 1} (${g.hint})`); });
    }
    if (it.t === 'kasten') {
      const exps = [];
      for (const [, form] of it.subj) for (const [, join] of it.dest) exps.push([form, it.mid, join].filter(Boolean).join(' '));
      for (const e of exps) { const typed = 'no ' + e; if (!checkTyped(typed.replace(/^no\s+/i, ''), [e]).ok) err('uebungen', `kasten: Erwartung nicht akzeptiert: ${w}: ${e}`); }
      const lens = it.subj.length, n = it.n || 4;
      if (n > it.dest.length && n > lens) warn('uebungen', `kasten: n=${n} größer als Personen und Ergänzungen: ${w}`);
      dump.push(`KASTEN ${w}: ${it.verb} · ${[...new Set(exps)].slice(0, 6).join(' | ')} … Ergänzungen: ${it.dest.map((d) => d[0]).join(', ')}`);
    }
    if (it.t === 'write') {
      const text = it.model;
      if (!text) { err('uebungen', `write ohne Beispiel: ${w}`); continue; }
      const probs = [];
      const words = (text.trim().match(/\S+/g) || []).length;
      if (it.min && words < it.min) probs.push(`Beispiel hat nur ${words} Wörter, verlangt sind ${it.min}`);
      for (const [re, msg] of it.need || []) { let rx; try { rx = needRe(re); } catch (e) { err('uebungen', `write: ungültiges Muster ${re}: ${w}`); continue; } if (!rx.test(text)) probs.push(`Beispiel erfüllt „${msg}“ nicht`); }
      const pl = plausibility(text);
      if (pl) probs.push(`Plausibilität: ${pl}`);
      const f = checkSentence(text, { ...it }, needRe);
      if (f.length) probs.push(`Satzprüfung: ${f.map((g) => `${g.at}: ${g.msg}`).join('; ')}`);
      if (probs.length) err('uebungen', `write-Beispiel besteht die eigene Prüfung nicht: ${w}: „${text}“ → ${probs.join(' / ')}`);
      if (!(sc.COMPARE[it.topic] || []).length) warn('uebungen', `write ohne Prüffragen: ${w}`);
      // Beispielsätze von Dritten sollten die Prüfung bestehen; typische andere richtige Antworten testen
    }
    dump.push(`${w}: ${strip(it.q || it.w || it.text || it.verb || '')} ⇒ ${strip([].concat(it.o?.[0] ?? it.a ?? it.pairs?.map((p) => p.join('=')) ?? it.model ?? '').join(' / '))}`);
  }
  // Abdeckung: Jede Station hat in jedem Paso Aufgaben?
  for (const g of topics.GRAMMAR) {
    for (let p = 1; p <= 4; p++) {
      const n = (g.id === 'numeros' && p <= 2) ? 8 : [...(EX[g.id] || []).filter((i) => (p === 1 ? i.t === 'mc' : p === 2 ? i.t !== 'mc' : false)), ...(EX2[g.id] || []).filter((i) => i.p === p)].length;
      const need = { 1: 8, 2: 8, 3: 6, 4: 3 }[p];
      if (n === 0) err('uebungen', `Station ${g.id}, Paso ${p}: keine Aufgaben`);
      else if (n < need) warn('uebungen', `Station ${g.id}, Paso ${p}: nur ${n} Aufgaben (Runde hat ${need}); die Runde wird kürzer`);
    }
  }
}

// ---------------------------------------------------------------------------
if (on('zahlen')) {
  const U = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve'];
  const T10 = { 10: 'diez', 11: 'once', 12: 'doce', 13: 'trece', 14: 'catorce', 15: 'quince', 16: 'dieciséis', 17: 'diecisiete', 18: 'dieciocho', 19: 'diecinueve', 20: 'veinte', 21: 'veintiuno', 22: 'veintidós', 23: 'veintitrés', 24: 'veinticuatro', 25: 'veinticinco', 26: 'veintiséis', 27: 'veintisiete', 28: 'veintiocho', 29: 'veintinueve' };
  const TENS = ['', '', '', 'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta', 'noventa'];
  const HUND = ['', 'ciento', 'doscientos', 'trescientos', 'cuatrocientos', 'quinientos', 'seiscientos', 'setecientos', 'ochocientos', 'novecientos'];
  const ref = (n) => { // unabhängige Fassung
    if (n < 10) return U[n];
    if (n < 30) return T10[n];
    if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? ' y ' + U[n % 10] : '');
    if (n === 100) return 'cien';
    if (n < 1000) return HUND[Math.floor(n / 100)] + (n % 100 ? ' ' + ref(n % 100) : '');
    const k = Math.floor(n / 1000);
    return (k === 1 ? 'mil' : ref(k) + ' mil') + (n % 1000 ? ' ' + ref(n % 1000) : '');
  };
  for (let n = 0; n <= 2100; n++) if (numEs(n) !== ref(n)) err('zahlen', `numEs(${n}) = „${numEs(n)}“, erwartet „${ref(n)}“`);
  let few = 0, dup = 0, bad = 0, zero = 0;
  for (let r = 0; r < 600; r++) for (const it of numberItems(16)) {
    if (it.t === 'mc') {
      const o = it.o;
      if (o.length < 4) few++;
      if (new Set(o).size !== o.length) dup++;
      if (o.some((x) => !/^\d+$/.test(x))) bad++;
      if (o.includes('0')) zero++;
      const n = Number(o[0]);
      if (numEs(n) !== strip(it.q).replace(' = ?', '')) err('zahlen', `mc: Frage passt nicht zur ersten Option: ${it.q} / ${o[0]}`);
    } else if (!checkTyped(it.a[0], it.a).ok) err('zahlen', `gap nicht akzeptiert: ${it.q}`);
  }
  if (few) err('zahlen', `Zahlen-mc mit weniger als 4 Optionen in ${few} von ${600 * 8} Aufgaben (z. B. wenn ein Distraktor negativ wird)`);
  if (dup) err('zahlen', `Zahlen-mc mit doppelten Optionen in ${dup} Fällen`);
  if (bad) err('zahlen', `Zahlen-mc mit ungültigen Optionen in ${bad} Fällen`);
  if (zero) warn('zahlen', `Zahlen-mc enthält die Option „0“ in ${zero} Fällen`);
  // Bereich der Fragen
  const nums = new Set(); for (let r = 0; r < 300; r++) for (const it of numberItems(16)) nums.add(strip(it.q));
  void nums;
}

// ---------------------------------------------------------------------------
if (on('vokabeln')) {
  const ids = new Map();
  const deMap = new Map(), esMap = new Map();
  for (const v of V.VOCAB) {
    const tag = `${v.sec}: ${v.es} = ${v.de}`;
    if (ids.has(v.id)) err('vokabeln', `Doppelte ID ${v.id}: ${tag} und ${ids.get(v.id)}`); else ids.set(v.id, tag);
    if (!v.es?.trim() || !v.de?.trim()) { err('vokabeln', `Leeres Feld: ${tag}`); continue; }
    if (!V.SECTIONS.some((s) => s.id === v.sec)) err('vokabeln', `Unbekannter Abschnitt: ${tag}`);
    // Spanisch eintippen (DE → ES): angezeigte Schreibweise muss akzeptiert werden, ohne Hinweis
    if (!v.mc) {
      const ans = vocabView.answersFor(v);
      const r = checkTyped(v.es, ans, { needArticle: true });
      if (!r.ok || r.hint) err('vokabeln', `Angezeigte Schreibweise wird beim Tippen nicht (rein) akzeptiert: ${tag}`);
      for (const a of v.a || []) if (!checkTyped(a, ans, { needArticle: true }).ok) err('vokabeln', `Alternative nicht akzeptiert: ${tag}: ${a}`);
      if (/[…]|\.\.\./.test(v.es)) warn('vokabeln', `Eintrag mit „…“ ohne mc-Markierung (Tippen schwierig): ${tag}`);
      // Wörter ohne Artikel: wird ein Substantiv ohne Artikel nur mit Hinweis akzeptiert (gewollt)?
      const bare = v.es.replace(/^(el|la|los|las|un|una) /i, '');
      if (bare !== v.es) { const rb = checkTyped(bare, ans, { needArticle: true }); if (!rb.ok) err('vokabeln', `Ohne Artikel wird gar nicht akzeptiert: ${tag}`); }
      // fehlende Akzente / ñ
      const loosened = v.es.normalize('NFD').replace(/[̀-ͯ]/g, '');
      if (loosened !== v.es.normalize('NFC')) { const ra = checkTyped(loosened, ans, { needArticle: true }); if (!ra.ok) warn('vokabeln', `Eingabe ohne Akzent wird abgewiesen: ${tag}`); }
    }
    // Deutsch eintippen (ES → DE): angezeigte Übersetzung muss akzeptiert werden
    const rd = vocabView.checkDe(v.de, v);
    if (!rd.ok) err('vokabeln', `Angezeigte deutsche Übersetzung wird nicht akzeptiert: ${tag}`);
    for (const part of v.de.split(/\s*[,;/]\s*/)) if (part.trim() && !vocabView.checkDe(part, v).ok) warn('vokabeln', `Teil der deutschen Übersetzung wird abgewiesen: ${tag}: „${part}“`);
    const dk = clean(v.de), ek = clean(v.es);
    (deMap.get(dk) || deMap.set(dk, []).get(dk)).push(v);
    (esMap.get(ek) || esMap.set(ek, []).get(ek)).push(v);
  }
  for (const [k, list] of deMap) if (list.length > 1) {
    const diffEs = new Set(list.map((v) => clean(v.es)));
    const miss = list.some((v) => list.some((o) => !checkTyped(o.es, vocabView.answersFor(v), { needArticle: true }).ok));
    if (diffEs.size > 1 && miss) err('vokabeln', `Deutsche Vorgabe mehrdeutig (DE → ES): „${list[0].de}“ gehört zu ${list.map((v) => `${v.es} [${v.sec}]`).join(' / ')}`);
  }
  for (const [k, list] of esMap) if (list.length > 1) {
    const diffDe = new Set(list.map((v) => clean(v.de)));
    if (diffDe.size > 1) warn('vokabeln', `Spanische Vorgabe mit verschiedenen Bedeutungen (ES → DE): „${list[0].es}“ = ${list.map((v) => `${v.de} [${v.sec}]`).join(' / ')}`);
    else warn('vokabeln', `Doppelter Eintrag in mehreren Abschnitten: ${list[0].es} (${list.map((v) => v.sec).join(', ')})`);
  }
  // Mehrdeutige Auswahl: akzeptierte deutsche Antworten zweier Wörter im selben Abschnitt überschneiden sich
  const bySec = {}; for (const v of V.VOCAB) (bySec[v.sec] ||= []).push(v);
  for (const list of Object.values(bySec)) for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
    const a = new Set(vocabView.deAnswers(list[i])), b = vocabView.deAnswers(list[j]);
    const common = b.filter((x) => a.has(x));
    if (common.length && clean(list[i].es) !== clean(list[j].es)) warn('vokabeln', `Verwechslungsgefahr beim Übersetzen (ES → DE): „${list[i].es}“ (${list[i].de}) und „${list[j].es}“ (${list[j].de}) teilen die Antwort „${common[0]}“`);
  }
  // Spanisch-Antworten, die für zwei verschiedene Wörter akzeptiert werden (DE → ES)
  const accepted = new Map();
  for (const v of V.VOCAB) if (!v.mc) for (const a of vocabView.answersFor(v)) { const k = clean(a); (accepted.get(k) || accepted.set(k, new Set()).get(k)).add(v); }
  for (const [k, set] of accepted) if (set.size > 1 && [...set].some((v) => clean(v.es) !== k) === false) { /* gleiche Schreibweise */ }
  for (const [k, set] of accepted) { const l = [...set]; if (l.length > 1 && new Set(l.map((v) => clean(v.es))).size > 1) warn('vokabeln', `Antwort „${k}“ gilt für mehrere verschiedene Wörter: ${l.map((v) => `${v.es} (${v.de})`).join(' / ')}`); }
  // Abschnittsgrößen
  for (const s of V.SECTIONS) { const n = V.VOCAB.filter((v) => v.sec === s.id).length; if (n < 4) warn('vokabeln', `Abschnitt ${s.id} hat nur ${n} Wörter (Auswahlmodus braucht 4)`); }
  dump.push(...V.VOCAB.map((v) => `VOK ${v.sec} | ${v.es} | ${v.de}${v.mc ? ' | mc' : ''}${v.a ? ' | a=' + v.a.join('/') : ''}`));
}

// ---------------------------------------------------------------------------
if (on('hoeren')) {
  const checkText = (text, area) => {
    for (const [stage, list] of Object.entries(text.q)) {
      list.forEach((q, k) => {
        const w = `${area} ${text.id}/${stage}#${k + 1}`;
        if (q.t === 'mc') {
          const cl = q.o.map(clean);
          if (q.o.length < 2) err('hoeren', `${w}: zu wenige Optionen`);
          if (new Set(cl).size !== cl.length) err('hoeren', `${w}: doppelte Optionen`);
        } else if (q.t === 'gap') {
          if (!q.a?.length) err('hoeren', `${w}: gap ohne Lösung`);
          for (const a of q.a) if (!checkTyped(a, q.a).ok) err('hoeren', `${w}: eigene Lösung nicht akzeptiert: ${a}`);
          if (!q.q.includes('___')) warn('hoeren', `${w}: gap ohne ___`);
          // Zahlenlösung: Ziffer UND Wort akzeptiert?
          const hasDigit = q.a.some((a) => /^\d+([:.]\d+)?$/.test(a)), hasWord = q.a.some((a) => /\p{L}/u.test(a));
          if (hasDigit !== hasWord) warn('hoeren', `${w}: Lösung nur als ${hasDigit ? 'Ziffer' : 'Wort'} (Hinweis „Zahlen kannst du auch als Ziffern schreiben“): ${q.a.join(' / ')}`);
        } else err('hoeren', `${w}: unbekannter Typ ${q.t}`);
      });
    }
    // Zahlen im Text und in den Lösungen abgleichen
    const full = text.lines.map((l) => l.t).join(' ').toLowerCase();
    for (const list of Object.values(text.q)) for (const q of list) if (q.t === 'gap') {
      const words = q.a.filter((a) => /^\p{L}[\p{L} ]*$/u.test(a));
      for (const a of words) if (!full.includes(a.toLowerCase())) warn('hoeren', `${area} ${text.id}: Lösungswort „${a}“ kommt im Text nicht vor`);
    }
    for (const l of text.lines) if (!l.t?.trim() || !l.s || !l.v) err('hoeren', `${area} ${text.id}: Zeile unvollständig`);
  };
  for (const t of hoerenD.TEXTS) checkText(t, 'Hörtext');
  checkText(probeH.PROBE_TEXT, 'Probe-Hörtext');
  const ids = hoerenD.TEXTS.map((t) => t.id);
  if (new Set(ids).size !== ids.length) err('hoeren', 'Doppelte Hörtext-IDs');
  // Audiodateien vorhanden?
  const { existsSync } = await import('node:fs');
  for (const id of [...ids, probeH.PROBE_TEXT.id]) for (const suf of ['', '-lento']) { const p = join(ROOT, '..', 'audio', `${id}${suf}.mp3`); if (!existsSync(p)) err('hoeren', `Audiodatei fehlt: audio/${id}${suf}.mp3`); }
  // Badge „oyente“ nennt die Textliste fest
  const badgeTexts = ['polideportivo', 'valencia', 'fotos', 'bar', 'encuesta'];
  if (badgeTexts.join() !== ids.join()) err('hoeren', `Abzeichen „Buen oído“ (js/store.js) kennt andere Hörtexte als js/data/hoeren.js: ${badgeTexts} / ${ids}`);
  // Probe: Ankreuzaufgabe mit mindestens einer richtigen Option
  const chk = probeH.PROBE_TEXT.check;
  if (chk && !chk.options.some((o) => o[1])) err('hoeren', 'Probe-Hörtext: keine richtige Ankreuz-Option');
  // Probe: Anzahl der Hörfragen = Punkte
  let n = 0; for (const l of Object.values(probeH.PROBE_TEXT.q)) n += l.length; n += chk ? chk.options.length : 0;
  dump.push(`PROBE Hören: ${n} Punkte`);
  for (const t of [...hoerenD.TEXTS, probeH.PROBE_TEXT]) for (const l of t.lines) { const f = checkSentence(l.t, {}, needRe).filter((x) => !/ist die (vosotros|tú)-Form/.test(x.msg)); if (f.length) warn('saetze', `Hörtext ${t.id}: „${l.t.slice(0, 60)}…“ → ${f.map((g) => g.msg).join('; ')}`); }
}

// ---------------------------------------------------------------------------
if (on('probe')) {
  const unitTopics = (t) => t.topics;
  for (const t of probeD.PROBE_WG) {
    const w = `Probe ${t.id}`;
    if (t.kind === 'cloze') {
      const gaps = clozeGaps(t.text);
      if (gaps.length !== t.topics.length) err('probe', `${w}: ${gaps.length} Lücken, aber ${t.topics.length} Themen`);
      t.topics.forEach((tp) => { if (!topics.grammarById(tp)) err('probe', `${w}: unbekanntes Thema ${tp}`); });
      for (const g of gaps) for (const a of g.ans) if (!checkTyped(a, g.ans).ok) err('probe', `${w}: Lösung nicht akzeptiert: ${a}`);
      for (const line of filledCloze(t.text).split('\n')) for (const sent of line.split(/(?<=[.!?:])\s+/)) {
        const f = checkSentence(sent, {}, needRe).filter((x) => !/Wer ist gemeint/.test(x.msg));
        if (f.length) warn('saetze', `${w}: „${sent}“ → ${f.map((g) => g.msg).join('; ')}`);
      }
      void unitTopics;
    } else if (t.kind === 'tr') {
      t.items.forEach((it, k) => { for (const a of it[2]) if (!checkTyped(a, it[2]).ok) err('probe', `${w}#${k + 1}: Lösung nicht akzeptiert`); if (!topics.grammarById(it[3])) err('probe', `${w}#${k + 1}: unbekanntes Thema`); });
    } else if (t.kind === 'quest') {
      t.items.forEach(([a, ctx, vars, re, tp], k) => {
        for (const v of vars) {
          if (!checkTyped(v, vars).ok) err('probe', `${w}#${k + 1}: Variante nicht akzeptiert`);
          if (!re.test(loose(v))) err('probe', `${w}#${k + 1}: Fragewort-Muster erkennt die eigene Lösung nicht: ${v}`);
        }
        if (!topics.grammarById(tp)) err('probe', `${w}#${k + 1}: unbekanntes Thema ${tp}`);
        // Alternativen, die ebenfalls richtig wären und vom Muster erkannt werden → ok; Prüfung nur auf den ganzen Wortlaut
      });
    }
  }
  const P = probeD.PROBE_WRITE;
  // Schreibpunkte: erkennt die Prüfung ein vollständiges Beispiel?
  const sample = '¡Hola, Lucas! ¿Qué tal? Nos vemos a las dos en la estación. Después vamos a un bar que está cerca de la plaza. Allí hay tapas muy buenas. Un bocadillo cuesta cuatro euros. Prefiero los calamares porque son ricos. ¿Qué prefieres tú? ¿Tienes hambre? ¡Hasta luego!';
  P.points.forEach((p, k) => { if (!p.ok(sample)) err('probe', `Schreiben: Punkt ${k + 1} („${p.de}“) wird in einem passenden Beispieltext nicht erkannt`); });
  const fals = P.points.filter((p) => p.ok('Nos vemos.')).map((p) => p.de);
  if (fals.length > 1) warn('probe', `Schreiben: „Nos vemos.“ allein erfüllt ${fals.length} Inhaltspunkte (${fals.join(' | ')})`);
  const fals2 = P.points.filter((p) => p.ok('Voy a la playa con mi hermana.')).map((p) => p.de);
  if (fals2.length) warn('probe', `Schreiben: Ein Satz ohne Bezug („Voy a la playa …“) erfüllt Inhaltspunkte: ${fals2.join(' | ')}`);
  const f3 = checkSentence(sample, { persons: { address: true } }); if (f3.length) warn('saetze', `Probe-Schreiben Beispieltext wird beanstandet: ${f3.map((g) => g.msg).join('; ')}`);
  if (plausibility(sample)) warn('probe', `Probe-Schreiben Beispieltext: ${plausibility(sample)}`);
}

// ---------------------------------------------------------------------------
if (on('schreiben')) {
  const ids = schreibenD.TASKS.map((t) => t.id);
  if (new Set(ids).size !== ids.length) err('schreiben', 'Doppelte Aufgaben-IDs');
  const sampleBy = {
    perfil: 'Me llamo Ana y tengo dieciséis años. Soy de Hamburgo, pero vivo en Colonia. Hablo alemán y un poco de inglés. Estudio español en el instituto. ¿Y tú? ¿De dónde eres?',
    familia: 'Hola, Lucía: ¿Qué tal? En mi familia somos cuatro. Mi madre se llama Eva y tiene cuarenta años. Es muy simpática y un poco estricta. Mi hermano se llama Jan, es divertido y muy deportista. También tenemos un perro. ¡Hasta pronto! Un beso, Ana',
    ficha: 'Mi persona se llama Marta y tiene quince años. Vive en un pueblo pequeño. Es muy inteligente, un poco tímida y divertida. Tiene dos hermanas y un gato. En su tiempo libre hace deporte.',
    barrio: 'Vivo en un barrio tranquilo y moderno. Está cerca del centro. En mi barrio hay un parque grande y muchas tiendas, pero no hay cine. Las calles son bonitas y un poco ruidosas. El polideportivo está al lado del instituto.',
    invitacion: '¡Hola, Diego! ¡Gracias por la invitación! Lo siento, pero el sábado no puedo porque tengo que visitar a mi tía. ¿Quieres ir al cine el domingo por la tarde? Podemos ir a las cinco. ¿Qué prefieres? Un abrazo',
    lugar: 'Mi lugar favorito es el parque. Está cerca de mi casa. Siempre voy con mis amigos. Normalmente hacemos deporte y a veces hablamos mucho. Es un lugar tranquilo y bonito porque hay muchos árboles. ¡Me mola mucho!',
  };
  for (const t of schreibenD.TASKS) {
    const w = `Schreiben ${t.id}`;
    const s = sampleBy[t.id];
    if (!s) { warn('schreiben', `${w}: kein Beispieltext im Prüfskript – bitte in tools/pruefen.mjs (sampleBy) ergänzen`); continue; }
    const wc = (s.match(/\S+/g) || []).length;
    if (wc < t.min) warn('schreiben', `${w}: Beispieltext im Skript hat nur ${wc} < ${t.min} Wörter`);
    t.points.forEach((p, k) => { if (p.ok && !p.ok(s)) err('schreiben', `${w}: Inhaltspunkt ${k + 1} („${p.de}“) erkennt einen passenden Text nicht`); });
    const f = checkSentence(s, { persons: t.persons || {} }); if (f.length) err('schreiben', `${w}: Satzprüfung beanstandet einen richtigen Beispieltext: ${f.map((g) => `${g.at}: ${g.msg}`).join('; ')}`);
    const pl = plausibility(s); if (pl) err('schreiben', `${w}: Plausibilität: ${pl}`);
    // Textlupe: erkennt sie die Bausteine im Beispiel?
    (t.lupe || []).forEach((l) => { const found = l.find(s); if (found.length < l.need) warn('schreiben', `${w}: Textlupe „${l.label}“ findet im Beispieltext nur ${found.length} von ${l.need}: ${found.join(', ')}`); });
    // Zu leere Texte dürfen keinen Punkt bekommen
    const leer = 'Hola. Adiós. Casa.';
    t.points.forEach((p, k) => { if (p.ok && p.ok(leer)) warn('schreiben', `${w}: Inhaltspunkt ${k + 1} wird schon von einem leeren Text erfüllt`); });
    // zu großzügige Muster: Flag i macht [A-Z] zu „jeder Buchstabe“
    t.points.forEach((p, k) => { if (p.ok) { const src = String(p.ok); if (/\[A-Z[^\]]*\]/.test(src) && /\/i\.test|\/i[;,)]/.test(src)) warn('schreiben', `${w}: Inhaltspunkt ${k + 1}: Muster mit [A-Z] und Flag i erkennt Großbuchstaben nicht gezielt („soy de“ zählt als „soy [Name]“)`); } });
    for (const [es] of (t.points.flatMap((p) => p.phrases || []))) {
      const sent = es.replace(/…/g, '').replace(/\s*\/\s*/g, ' ');
      void sent;
    }
  }
}

// ---------------------------------------------------------------------------
if (on('logik')) {
  // Check-in: Antwort in Optionen, Station vorhanden
  for (const it of checkinD.CHECKIN_ITEMS) {
    const w = `Check-in ${it.topic}: ${strip(it.q)}`;
    if (it.type === 'mc') {
      if (!it.options.includes(it.a)) err('logik', `${w}: richtige Antwort steht nicht in den Optionen`);
      const cl = it.options.map(clean); if (new Set(cl).size !== cl.length) err('logik', `${w}: doppelte Optionen`);
      if (it.q.includes('___')) { const f = checkSentence(it.q.replace('___', it.a).replace(/<[^>]+>/g, ''), { topic: it.topic }, needRe); if (f.length) warn('saetze', `${w}: richtige Lösung wird beanstandet: ${f.map((g) => g.msg).join('; ')}`); }
    } else for (const a of it.a) if (!checkTyped(a, it.a).ok) err('logik', `${w}: Lösung nicht akzeptiert`);
    if (!it.topic.startsWith('vocab:') && !topics.grammarById(it.topic)) err('logik', `${w}: unbekannte Station`);
    if (it.topic.startsWith('vocab:') && !V.SECTIONS.some((s) => s.id === it.topic.slice(6))) err('logik', `${w}: unbekannter Abschnitt`);
    if (it.topic.startsWith('vocab:') && it.type === 'mc') {
      const vv = V.VOCAB.find((x) => clean(strip(it.q).replace(/ = \?$/, '')) === clean(x.es) || clean(strip(it.q).replace(/ = \?$/, '')) === clean(x.es.split(',')[0]));
      if (!vv) warn('logik', `${w}: Wort steht nicht in der Vokabelliste`);
      else if (!vocabView.deAnswers(vv).includes(vocabView.deAnswers({ de: it.a })[0] ?? '#')) warn('logik', `${w}: Check-in-Übersetzung „${it.a}“ weicht von der Vokabelliste „${vv.de}“ ab`);
    }
  }
  const covered = new Set(checkinD.CHECKIN_ITEMS.map((i) => i.topic));
  for (const g of topics.GRAMMAR) if (!covered.has(g.id)) warn('logik', `Check-in deckt Station ${g.id} nicht ab`);

  // Simulation Vokabel-Karteikasten
  const day = store.dayNum();
  const run = (seq, dayStep = 0) => { const id = 'test:' + Math.random(); const real = Date.now; let t = 0; for (const ok of seq) { store.vocabResult(id, ok); store.vocabResult('test:andere', true); } return store.state.vocab[id]; };
  // dieselbe Karte direkt hintereinander zählt nicht für die Serie
  { const id = 'test:direkt'; for (let k = 0; k < 5; k++) store.vocabResult(id, true); if (store.isSolid(store.state.vocab[id]) && store.state.vocab[id][0] < 3) err('logik', 'Vokabel: dieselbe Karte direkt hintereinander ergibt „gekonnt“'); }
  // dreimal in Folge richtig am selben Tag (mit anderen Karten dazwischen) → gekonnt
  let c = run([true, true, true]); if (!store.isSolid(c)) err('logik', `Vokabel: 3× richtig in Folge ergibt nicht „gekonnt“ (${JSON.stringify(c)})`);
  c = run([true, true]); if (store.isSolid(c)) err('logik', `Vokabel: 2× richtig gilt schon als gekonnt (${JSON.stringify(c)})`);
  c = run([true, true, false, true, true]); if (store.isSolid(c)) err('logik', `Vokabel: Fehler setzt die Serie nicht zurück (${JSON.stringify(c)})`);
  c = run([true, true, true, false]); if (store.isSolid(c)) err('logik', `Vokabel: nach einem Fehler gilt ein Wort noch als gekonnt (${JSON.stringify(c)})`);
  // Fortschritts-Zähler (Wochenmeldung) bleibt konsistent
  const before = Object.values(store.state.hist).reduce((n, x) => n + (x.w || 0), 0);
  const nSolid = Object.values(store.state.vocab).filter(store.isSolid).length;
  if (before !== nSolid) err('logik', `Wochenmeldung „Wörter neu sicher“ (${before}) weicht von der Zahl gekonnter Wörter (${nSolid}) ab`);
  // Karteikasten-Intervalle: Fach/Fälligkeit nach richtiger Wiederholung
  void day;

  // Mis errores: Lebenszyklus
  const it = { t: 'gap', q: 'Test ___', a: ['x'] };
  const st = store.state; st.errors = {};
  const real = Date.now;
  const k = errors.keyOf('estar', it);
  errors.noteResult('estar', it, false);
  if (!st.errors[k]) err('logik', 'Mis errores: falsche Antwort wird nicht gemerkt');
  const e = st.errors[k];
  e.due = store.dayNum() - 0; errors.noteResult('estar', it, true);
  if (!st.errors[k] || st.errors[k].b !== 1) err('logik', 'Mis errores: erste fällige richtige Wiederholung zählt nicht');
  st.errors[k].due = store.dayNum(); errors.noteResult('estar', it, true);
  st.errors[k].due = store.dayNum(); const ev = errors.noteResult('estar', it, true);
  if (ev !== 'solved' || st.errors[k]) err('logik', `Mis errores: nach 3 richtigen fälligen Wiederholungen nicht überwunden (${ev})`);
  void real;
  // Elemente mit Problem-Typen in Fehlerrunden
  const rounds = errors.ELIGIBLE;
  for (const topic of topics.GRAMMAR.map((g) => g.id)) {
    const pool = [...(EX[topic] || []), ...(EX2[topic] || []).filter((i) => !i.p || i.p <= 3)].filter((i) => rounds.has(i.t));
    if (pool.length < 4) warn('logik', `Mis errores: Station ${topic} hat nur ${pool.length} Aufgaben für „neuer Satz, gleiche Regel“`);
    const keys = pool.map((i) => errors.keyOf(topic, i)); if (new Set(keys).size !== keys.length) warn('logik', `Mis errores: Station ${topic} hat Aufgaben mit gleichem Schlüssel (gleiche Aufgabe doppelt)`);
  }
  // Level-Logik
  st.topics = {}; st.topics.estar = { d: { '2026-01-01': [4, 5], '2026-01-02': [4, 5] } };
  if (store.topicLevel('estar') !== 3) err('logik', 'topicLevel: zwei sichere Tage ergeben nicht „dominado“');
  st.topics.estar = { d: { '2026-01-01': [4, 5], '2026-01-02': [3, 4] } };
  if (store.topicLevel('estar') !== 2) err('logik', 'topicLevel: ein sicherer Tag ergibt nicht „casi“');

  // Ruhende Stationen: jede Station ist über Paso 1–4 erreichbar und die Empfehlung liefert nie ein leeres Paso
  const practice = await imp('views/practice.js');
  for (const g of topics.GRAMMAR) for (let p = 1; p <= 4; p++) if (!practice.pasoPool(g.id, p).length) err('logik', `Station ${g.id}: Paso ${p} hat keine Aufgaben`);
  st.pasos = {}; st.pasos.estar = { 1: 90, 2: 90, 3: 90, 4: 90 };
  if (practice.recommendedPaso('estar') === 3) warn('logik', 'recommendedPaso: Sind alle vier Pasos ≥ 80 %, wird Paso 3 empfohlen (nicht der schwächste Paso) – bewusst?');
  // Probeklausur: Einmal alles richtig → 100 %
}

// ---------------------------------------------------------------------------
if (on('saetze')) {
  // Falsche-Positiv-Test der Satzprüfung über alle bisher geprüften Lösungen steckt in den Bereichen oben (Art „saetze“).
}

const order = { FEHLER: 0, WARNUNG: 1 };
out.sort((a, b) => order[a.split(' ')[0]] - order[b.split(' ')[0]]);
console.log(out.join('\n'));
if (dumpFile) writeFileSync(dumpFile, dump.join('\n'));
// ---------------------------------------------------------------------------
// Regressionstest: korrekte Sätze (tools/korrekte-saetze.txt) dürfen nicht beanstandet werden
if (on('saetze') || on('logik')) {
  const { readFileSync } = await import('node:fs');
  const lines = readFileSync(new URL('./korrekte-saetze.txt', import.meta.url), 'utf8').split('\n').filter((l) => l.trim() && !l.startsWith('#'));
  for (const l of lines) { const f = checkSentence(l, {}); if (f.length) err('saetze', `Korrekter Satz wird beanstandet: „${l}“ → ${f.map((g) => g.msg).join('; ')}`); }
}

console.log(`\n${nErr} Fehler, ${nWarn} Warnungen (${items.length} Grammatikaufgaben, ${V.VOCAB.length} Vokabeln geprüft)`);
process.exit(nErr ? 1 : 0);

