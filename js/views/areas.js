import { topicLevel } from '../store.js';
import { GRAMMAR, AREAS, HOEREN_CAN, SCHREIBEN_CAN } from '../data/topics.js';
import { SECTIONS } from '../data/vocab.js';
import { h, levelDots } from '../ui.js';

export function renderWG(app) {
  app.append(h('section', { class: 'card' },
    h('h1', {}, AREAS[1].icon, ' ', AREAS[1].es, ' ', h('span', { class: 'de-sub' }, AREAS[1].de)),
    h('h2', {}, '📚 Vocabulario'),
    h('ul', { class: 'topics' }, SECTIONS.map((s) => h('li', {},
      h('a', { href: `#/vocabulario/erkennen/${s.id}` },
        h('span', { class: 'reco-text' }, h('b', {}, s.title), h('small', {}, `${s.sub} · ${s.page}`)),
        levelDots(topicLevel('vocab:' + s.id)), h('span', { class: 'chev' }, '›'))))),
    h('p', {}, h('a', { class: 'btn', href: '#/vocabulario' }, 'Alle Übungsformen für Vokabeln')),
    h('h2', {}, '🧩 Gramática'),
    h('ul', { class: 'topics' }, GRAMMAR.map((g) => h('li', {},
      h('a', { href: `#/gramatica/${g.id}` },
        h('span', { class: 'reco-text' }, h('b', {}, g.es), h('small', {}, g.de)),
        levelDots(topicLevel(g.id)), h('span', { class: 'chev' }, '›'))))),
  ));
}

function soon(app, area, cans, text) {
  app.append(h('section', { class: 'card' },
    h('h1', {}, area.icon, ' ', area.es, ' ', h('span', { class: 'de-sub' }, area.de)),
    h('p', { class: 'muted' }, '→ Du kannst …'),
    h('ul', {}, cans.map((c) => h('li', {}, c.text))),
  ), h('section', { class: 'card soon' },
    h('h2', {}, '🚧 Próximamente ', h('span', { class: 'de-sub' }, 'Kommt bald')),
    h('p', {}, text),
  ));
}

export const renderHoeren = (app) => soon(app, AREAS[0], HOEREN_CAN,
  'Hier kommen kurze Hörtexte (Sprachnachrichten, Ansagen, Gespräche) mit Aufgaben in drei Stufen: erst das Thema erfassen, dann gezielt Informationen und Details heraushören. Jeder Text kann langsam und in normalem Tempo abgespielt werden.');

export const renderSchreiben = (app) => soon(app, AREAS[2], SCHREIBEN_CAN,
  'Hier kommen kleine Schreibaufgaben zu je einem Thema, mit Redemittel-Kasten und Checkliste zum Selbst-Überprüfen.');
