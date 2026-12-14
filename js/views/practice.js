// Übungsrunden zu Grammatik und Zahlen
import { state, recordAnswer, topicLevel, LEVELS } from '../store.js';
import { EX, PERSONS, numberItems } from '../data/exercises.js';
import { GRAMMAR, grammarById } from '../data/topics.js';
import { fill, h, task, shuffle, checkTyped, ref } from '../ui.js';
import { accentBar } from './checkin.js';
import { lineBadge } from '../lines.js';

const ROUND = 8;

function itemsFor(topic) {
  if (topic === 'numeros') return numberItems(ROUND).map((it) => ({ ...it, topic }));
  const pool = (EX[topic] || []).map((it) => ({ ...it, topic }));
  // höchstens eine Konjugationstabelle pro Runde, Rest gemischt
  const tabs = shuffle(pool.filter((i) => i.t === 'tab')).slice(0, 1);
  const rest = shuffle(pool.filter((i) => i.t !== 'tab')).slice(0, ROUND - tabs.length);
  return [...tabs, ...rest];
}

function mixItems() {
  // gemischte Wiederholung: Themen, die schon angefangen, aber nicht dominado sind, zuerst
  const started = GRAMMAR.filter((g) => topicLevel(g.id) > 0);
  const base = started.length >= 3 ? started : GRAMMAR;
  const weighted = shuffle(base).sort((a, b) => topicLevel(a.id) - topicLevel(b.id));
  const out = [];
  for (const g of weighted.slice(0, 10)) {
    const pool = g.id === 'numeros' ? numberItems(2) : (EX[g.id] || []).filter((i) => i.t !== 'tab');
    const it = shuffle(pool)[0];
    if (it) out.push({ ...it, topic: g.id });
  }
  return shuffle(out);
}

export function renderPractice(app, topic) {
  const mix = topic === 'mezcla';
  const g = mix ? null : grammarById(topic);
  if (!mix && !g) { location.hash = '#/gramatica'; return; }
  const items = (mix ? mixItems() : itemsFor(topic)).map((it) => (it.t === 'mc' ? { ...it, shown: shuffle(it.o) } : it));
  const queue = items.map((it) => ({ it, retry: false }));
  const total = items.length;
  let n = 0, right = 0, xpSum = 0;
  const wrongTopics = new Set();

  const next = () => {
    app.replaceChildren();
    if (!queue.length) return summary();
    const { it, retry } = queue.shift();
    const tg = grammarById(it.topic);
    const fb = h('div', { class: 'feedback', 'aria-live': 'polite' });
    const body = h('div', { class: 'qbody' });
    let answered = false;

    const finish = (ok, hint, solutionText) => {
      answered = true;
      body.querySelectorAll('button:not(.keep), input').forEach((b) => { b.disabled = true; });
      if (!retry) {
        n++;
        xpSum += recordAnswer({ topic: it.topic, correct: ok, hint });
        if (ok) right++; else { wrongTopics.add(it.topic); queue.push({ it, retry: true }); }
      }
      fb.className = 'feedback ' + (ok ? (hint ? 'hint' : 'ok') : 'bad');
      fill(fb, 
        h('p', {}, ok ? (hint ? 'Fast! Achte auf die Akzente: ' : '¡Correcto! ') : 'Richtig ist: ', solutionText ? h('b', {}, solutionText) : null),
        it.e ? h('p', { class: 'small' }, it.e) : null,
        !ok ? h('p', { class: 'small' }, retry ? 'Schau dir die Regel noch einmal an: ' : 'Die Aufgabe kommt am Ende der Runde noch einmal. Regel: ', ref(tg.ref)) : null,
        h('button', { class: 'btn primary keep', onclick: next }, 'Weiter'),
      );
      fb.querySelector('button').focus();
    };

    let instr;
    if (it.t === 'mc') {
      instr = task('Elige la respuesta correcta.', 'Wähle die richtige Antwort.');
      body.append(h('div', { class: 'options' }, it.shown.map((o) => h('button', {
        class: 'opt', onclick: (e) => {
          if (answered) return;
          const ok = o === it.o[0];
          e.currentTarget.classList.add(ok ? 'right' : 'wrong');
          if (!ok) [...body.querySelectorAll('.opt')].find((b) => b.textContent === it.o[0])?.classList.add('right');
          finish(ok, false, ok ? null : it.o[0]);
        },
      }, h('span', { html: o })))));
    } else if (it.t === 'gap') {
      instr = task('Completa.', 'Ergänze.');
      const input = h('input', { type: 'text', class: 'answer', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-label': 'Antwort' });
      const submit = () => {
        if (answered) return;
        const r = checkTyped(input.value, it.a);
        if (r.empty) { input.focus(); return; }
        input.classList.add(r.ok ? 'right' : 'wrong');
        finish(r.ok, r.hint, r.ok && !r.hint ? null : it.a[0]);
      };
      input.addEventListener('keydown', (e) => { if (e.key === 'Enter') submit(); });
      body.append(h('div', { class: 'typed' }, input,
        h('button', { class: 'btn primary', onclick: submit }, 'Prüfen'),
        h('button', { class: 'btn', onclick: () => { if (!answered) { input.classList.add('wrong'); finish(false, false, it.a[0]); } } }, 'Weiß ich nicht')),
        accentBar(input));
      setTimeout(() => input.focus(), 30);
    } else {
      instr = task('Conjuga el verbo.', 'Konjugiere das Verb.');
      const inputs = PERSONS.map((p) => h('input', { type: 'text', class: 'answer', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-label': p }));
      let last = inputs[0];
      inputs.forEach((inp, k) => {
        inp.addEventListener('focus', () => { last = inp; });
        inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { if (k < 5) inputs[k + 1].focus(); else submit(); } });
      });
      const submit = () => {
        if (answered) return;
        let allOk = true, anyHint = false;
        inputs.forEach((inp, k) => {
          const r = checkTyped(inp.value, [it.a[k]]);
          inp.classList.add(r.ok ? 'right' : 'wrong');
          if (!r.ok) { allOk = false; inp.insertAdjacentElement('afterend', h('span', { class: 'tab-fix' }, it.a[k])); }
          if (r.hint) anyHint = true;
        });
        finish(allOk, anyHint, allOk && !anyHint ? null : it.a.join(', '));
      };
      const bar = h('div', { class: 'accents' });
      body.append(
        h('table', { class: 'conj' }, h('caption', {}, it.verb),
          h('tbody', {}, PERSONS.map((p, k) => h('tr', {}, h('th', { scope: 'row' }, p), h('td', {}, inputs[k]))))),
        bar,
        h('div', { class: 'row' }, h('button', { class: 'btn primary', onclick: submit }, 'Prüfen')),
      );
      bar.replaceWith(accentBarFor(() => last));
      setTimeout(() => inputs[0].focus(), 30);
    }

    app.append(
      h('nav', { class: 'crumbs' }, h('a', { href: mix ? '#/gramatica' : `#/gramatica/${topic}` }, lineBadge('G', 'small'), mix ? 'Gramática' : g.es)),
      h('section', { class: 'panel quiz' },
        h('div', { class: 'progress' }, h('div', { class: 'bar', style: `width:${(n / total) * 100}%` })),
        h('p', { class: 'muted small' }, retry ? 'Noch einmal' : `Aufgabe ${n + 1} von ${total}`, mix ? `: ${tg.es}` : ''),
        instr,
        it.t !== 'tab' ? h('p', { class: 'question' }, h('span', { html: it.q.replace('___', '<span class="blank">___</span>') }), it.h ? h('span', { class: 'hint' }, ` (${it.h})`) : null) : null,
        body, fb));
  };

  const summary = () => {
    const pct = n ? Math.round((right / n) * 100) : 0;
    const lvl = mix ? null : topicLevel(topic);
    app.append(h('section', { class: 'panel' },
      h('h1', {}, pct >= 80 ? '¡Muy bien!' : pct >= 50 ? '¡Bien!' : '¡Sigue así!'),
      h('p', { class: 'big-num' }, `${right} / ${n}`, h('small', {}, ' beim ersten Versuch richtig')),
      h('p', {}, `+${xpSum} XP`),
      lvl != null ? h('p', { class: 'level-line' }, h('span', { class: `dot d${lvl}`, style: '--lc:#C46200' }), `${LEVELS[lvl].es}: ${LEVELS[lvl].de}`) : null,
      lvl === 2 ? h('p', { class: 'small muted' }, 'Komm an einem anderen Tag wieder. Wenn es dann wieder sitzt, ist die Station dominado.') : null,
      wrongTopics.size ? h('p', { class: 'small' }, 'Schau dir diese Regeln noch einmal an: ',
        ...[...wrongTopics].map((t) => h('a', { href: `#/gramatica/${t}`, class: 'tag' }, grammarById(t).es))) : null,
      h('div', { class: 'row' },
        h('button', { class: 'btn primary', onclick: () => { app.replaceChildren(); renderPractice(app, topic); } }, 'Noch eine Runde'),
        h('a', { class: 'btn', href: '#/gramatica' }, 'Zur Übersicht')),
    ));
  };

  next();
}

function accentBarFor(getInput) {
  return h('div', { class: 'accents', 'aria-label': 'Sonderzeichen einfügen' },
    ['á', 'é', 'í', 'ó', 'ú', 'ñ'].map((c) => h('button', {
      type: 'button', class: 'acc keep', tabindex: '-1',
      onmousedown: (e) => e.preventDefault(),
      onclick: () => {
        const input = getInput();
        const s = input.selectionStart ?? input.value.length, e = input.selectionEnd ?? s;
        input.value = input.value.slice(0, s) + c + input.value.slice(e);
        input.focus(); input.setSelectionRange(s + 1, s + 1);
      },
    }, c)));
}
