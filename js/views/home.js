import { state, topicLevel, dueCount, sectionStats } from '../store.js';
import { GRAMMAR, HOEREN_CAN, SCHREIBEN_CAN } from '../data/topics.js';
import { SECTIONS } from '../data/vocab.js';
import { TEXTS } from '../data/hoeren.js';
import { TASKS } from '../data/schreiben.js';
import { h } from '../ui.js';
import { recommendations } from '../reco.js';
import { metroLine, lineBadge, legend } from '../lines.js';

const ICON_TO_LINE = { '🔁': 'V', '📚': 'V', '🧩': 'G', '🎧': 'H', '✍️': 'T' };

export function render(app) {
  const due = dueCount();
  const recos = recommendations(4);
  const first = state.checkin ? recos[0] : null;

  // Anzeigetafel „Próxima parada“
  const board = h('section', { class: 'board', 'aria-label': 'Nächste Station' },
    h('p', { class: 'board-top' }, h('span', {}, 'Próxima parada'), h('span', { class: 'board-de' }, 'Nächste Station')),
    first
      ? h('a', { class: 'board-main', href: first.href }, lineBadge(ICON_TO_LINE[first.icon] || 'G', 'big'),
          h('span', { class: 'board-name' }, h('b', {}, first.label), h('small', {}, first.why)))
      : h('a', { class: 'board-main', href: '#/checkin' }, h('span', { class: 'lb big check', 'aria-hidden': 'true' }, '✓'),
          h('span', { class: 'board-name' }, h('b', {}, 'Check-in'), h('small', {}, 'Rund 10 Minuten. Danach weißt du, was schon sitzt, und bekommst passende Übungen vorgeschlagen.'))),
    first && recos.length > 1 ? h('div', { class: 'board-next' }, h('span', { class: 'board-label' }, 'Después'),
      h('ul', {}, recos.slice(1).map((r) => h('li', {}, h('a', { href: r.href }, lineBadge(ICON_TO_LINE[r.icon] || 'G', 'small'), r.label))))) : null,
    !first ? h('p', { class: 'board-skip' }, 'Oder such dir unten direkt eine Station aus.') : null,
  );
  app.append(board);

  if (due) {
    app.append(h('a', { class: 'due-strip', href: '#/vocabulario/repaso/todo' },
      h('span', { class: 'due-num' }, due),
      h('span', {}, h('b', {}, due === 1 ? 'Vokabel ist heute fällig' : 'Vokabeln sind heute fällig'), h('small', {}, 'Jetzt wiederholen: +5 XP Bonus pro Wort')),
      h('span', { class: 'due-go' }, 'Wiederholen')));
  }

  app.append(
    h('header', { class: 'page-head' },
      h('h1', {}, 'Practicar para el segundo examen'),
      h('p', {}, 'Unidad 2, Mi mundo y yo. Jede Linie ist ein Bereich der Klausur, jede Station ein Thema. Hake ab, was du schon sicher kannst.'),
      legend()),
    h('div', { class: 'network' },
      metroLine('H', TEXTS.map((t) => ({ label: t.title, sub: `${t.kind}: ${t.de}`, level: topicLevel('hoeren:' + t.id), href: `#/hoeren/${t.id}`, can: 'h-' + t.id }))),
      metroLine('V', SECTIONS.map((s) => {
        const st = sectionStats(s.id);
        return { label: s.title, sub: `${s.sub}. ${st.solid} von ${st.total} Wörtern sicher.`, level: topicLevel('vocab:' + s.id), href: `#/vocabulario/erkennen/${s.id}`, can: 'vocab-' + s.id };
      })),
      metroLine('G', GRAMMAR.map((g) => ({ label: g.es, sub: g.de, level: topicLevel(g.id), href: `#/gramatica/${g.id}`, can: g.id }))),
      metroLine('T', TASKS.map((t) => ({ label: t.title, sub: t.de, level: topicLevel('schreiben:' + t.id), href: `#/schreiben/${t.id}`, can: 's-' + t.id }))),
    ),
  );
  if (state.checkin) app.append(h('p', { class: 'muted small center' }, `Letzter Check-in am ${state.checkin.date.split('-').reverse().join('.')}. `, h('a', { href: '#/checkin' }, 'Check-in wiederholen')));
}
