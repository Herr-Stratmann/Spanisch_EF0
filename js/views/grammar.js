import { topicLevel, LEVELS } from '../store.js';
import { GRAMMAR, grammarById } from '../data/topics.js';
import { h, ref } from '../ui.js';
import { metroLine, lineBadge, legend } from '../lines.js';

export function renderList(app) {
  app.append(
    h('header', { class: 'page-head' },
      h('h1', {}, lineBadge('G', 'big'), 'Gramática'),
      h('p', {}, 'Dreizehn Stationen. Jede hat eine kurze Erklärung und Übungen.'),
      legend()),
    h('a', { class: 'mix-strip', href: '#/ejercicios/mezcla' }, h('b', {}, 'Mezcla'), h('span', {}, 'Gemischte Wiederholung: zehn Aufgaben aus verschiedenen Stationen'), h('span', { class: 'due-go' }, 'Starten')),
    metroLine('G', GRAMMAR.map((g) => ({ label: g.es, sub: g.de, level: topicLevel(g.id), href: `#/gramatica/${g.id}` })), { title: false }),
  );
}

export function renderTopic(app, id) {
  const g = grammarById(id);
  if (!g) { location.hash = '#/gramatica'; return; }
  const idx = GRAMMAR.indexOf(g);
  const lvl = topicLevel(id);
  const prev = GRAMMAR[idx - 1], next = GRAMMAR[idx + 1];
  app.append(
    h('nav', { class: 'crumbs' }, h('a', { href: '#/gramatica' }, lineBadge('G', 'small'), 'Gramática'), h('span', { class: 'muted' }, ` Station ${idx + 1} von ${GRAMMAR.length}`)),
    h('header', { class: 'page-head' },
      h('h1', {}, g.es),
      h('p', {}, g.de, ' ', ref(g.ref)),
      h('p', { class: 'level-line' }, h('span', { class: `dot d${lvl}`, style: '--lc:#C46200' }), `${LEVELS[lvl].es}: ${LEVELS[lvl].de}`)),
    h('section', { class: 'panel' },
      h('h2', {}, 'Kurz erklärt'),
      h('ul', { class: 'explain' }, g.explain.map((e) => h('li', { html: e }))),
      g.ojo ? h('p', { class: 'ojo', html: `<b>¡Ojo!</b> ${g.ojo}` }) : null,
      h('p', { class: 'can-line' }, '→ Du kannst ', g.can.charAt(0).toLowerCase() + g.can.slice(1)),
    ),
    h('section', { class: 'panel start' },
      h('div', {}, h('h2', {}, 'Ejercicios ', h('span', { class: 'de-sub' }, 'Übungen')),
        h('p', {}, id === 'numeros' ? 'Acht Aufgaben mit immer neuen Zahlen.' : 'Acht Aufgaben, jedes Mal neu gemischt. Was falsch war, kommt am Ende noch einmal.')),
      h('a', { class: 'btn primary', href: `#/ejercicios/${id}` }, 'Übung starten')),
    h('nav', { class: 'pager' },
      prev ? h('a', { href: `#/gramatica/${prev.id}` }, '‹ ', prev.es) : h('span'),
      next ? h('a', { href: `#/gramatica/${next.id}` }, next.es, ' ›') : h('span')),
  );
}
