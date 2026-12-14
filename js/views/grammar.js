import { topicLevel, LEVELS } from '../store.js';
import { GRAMMAR, grammarById } from '../data/topics.js';
import { h, levelDots, ref } from '../ui.js';

export function renderList(app) {
  app.append(h('section', { class: 'card' },
    h('h1', {}, '🧩 Gramática ', h('span', { class: 'de-sub' }, 'Grammatik')),
    h('p', { class: 'muted' }, 'Wähle ein Thema. Jedes Thema hat eine kurze Erklärung und Übungen.'),
    h('ul', { class: 'topics' }, GRAMMAR.map((g) => h('li', {},
      h('a', { href: `#/gramatica/${g.id}` },
        h('span', { class: 'reco-text' }, h('b', {}, g.es), h('small', {}, g.de)),
        levelDots(topicLevel(g.id)),
        h('span', { class: 'chev' }, '›'))))),
  ));
}

export function renderTopic(app, id) {
  const g = grammarById(id);
  if (!g) { location.hash = '#/gramatica'; return; }
  const lvl = topicLevel(id);
  app.append(
    h('p', { class: 'crumbs' }, h('a', { href: '#/gramatica' }, '← Gramática')),
    h('section', { class: 'card' },
      h('h1', {}, g.es),
      h('p', { class: 'de-sub' }, g.de, ' ', ref(g.ref)),
      h('p', { class: 'level-line' }, levelDots(lvl), ' ', LEVELS[lvl].es, ' – ', LEVELS[lvl].de),
      h('h3', {}, '💡 Kurz erklärt'),
      h('ul', { class: 'explain' }, g.explain.map((e) => h('li', { html: e }))),
      g.ojo ? h('p', { class: 'ojo', html: `<b>¡Ojo!</b> ${g.ojo}` }) : null,
      h('p', { class: 'can-line' }, '→ Du kannst ', g.can.charAt(0).toLowerCase() + g.can.slice(1)),
    ),
    h('section', { class: 'card soon' },
      h('h2', {}, '✏️ Ejercicios ', h('span', { class: 'de-sub' }, 'Übungen')),
      h('p', {}, 'Die Übungen zu diesem Thema sind in Arbeit und kommen in Kürze.'),
    ),
  );
}
