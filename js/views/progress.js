import { state, BADGES, topicLevel, xpToday, DAILY_GOAL, currentStreak, dayStr, dayNum, sectionStats, LEVELS } from '../store.js';
import { GRAMMAR } from '../data/topics.js';
import { SECTIONS } from '../data/vocab.js';
import { h, ring } from '../ui.js';

export function render(app) {
  const s = state.stats;
  const acc = s.answers ? Math.round((s.correct / s.answers) * 100) : 0;

  // Letzte 14 Tage als kleiner Kalender
  const today = dayNum();
  const days = [];
  for (let k = 13; k >= 0; k--) {
    const d = new Date(); d.setDate(d.getDate() - k);
    const key = dayStr(d);
    const xp = state.xpDay[key] || 0;
    days.push(h('span', {
      class: 'day ' + (xp >= DAILY_GOAL ? 'full' : xp >= 30 ? 'some' : xp ? 'little' : ''),
      title: `${key.split('-').reverse().join('.')}: ${xp} XP`,
    }, String(d.getDate())));
  }

  const tile = (label, lvl, href) => h('a', { class: `tile t${lvl}`, href, title: LEVELS[lvl].de }, h('b', {}, label), h('small', {}, LEVELS[lvl].es));

  app.append(
    h('section', { class: 'card' },
      h('h1', {}, '📈 Mi progreso ', h('span', { class: 'de-sub' }, 'Mein Fortschritt')),
      h('div', { class: 'stats-grid' },
        h('div', { class: 'stat' }, ring(xpToday(), DAILY_GOAL, 'Tagesziel', 64), h('div', {}, h('b', {}, 'Meta del día'), h('small', {}, `${xpToday()} / ${DAILY_GOAL} XP`))),
        h('div', { class: 'stat' }, h('span', { class: 'big' }, '🔥'), h('div', {}, h('b', {}, `${currentStreak()} ${currentStreak() === 1 ? 'Tag' : 'Tage'}`), h('small', {}, `Rekord: ${state.streak.best} · Joker: ${'🃏'.repeat(state.streak.jokers) || '–'}`))),
        h('div', { class: 'stat' }, h('span', { class: 'big' }, '✦'), h('div', {}, h('b', {}, `${state.xp} XP`), h('small', {}, 'insgesamt'))),
        h('div', { class: 'stat' }, h('span', { class: 'big' }, '🎯'), h('div', {}, h('b', {}, `${acc} %`), h('small', {}, `richtig beim 1. Versuch (${s.answers} Aufgaben)`))),
      ),
      h('h3', {}, 'Letzte 14 Tage'),
      h('div', { class: 'cal' }, days),
      h('details', { class: 'how' }, h('summary', {}, 'Wie bekomme ich Punkte?'),
        h('ul', {},
          h('li', {}, 'Richtig beim ersten Versuch: 10 XP (mit kleinem Akzent- oder Artikelfehler: 7 XP).'),
          h('li', {}, 'Fällige Vokabel wiederholt: +5 XP Bonus. Wiederholen lohnt sich am meisten!'),
          h('li', {}, 'Zweite Versuche und Karteikarten zum Kennenlernen geben keine Punkte. Raten lohnt sich also nicht.'),
          h('li', {}, 'Racha: Ein Tag zählt ab 30 XP. Für je 7 Tage in Folge gibt es einen Joker (höchstens 2), der einen verpassten Tag überbrückt.'),
          h('li', {}, 'Ein Thema ist „dominado“, wenn du an zwei verschiedenen Tagen mindestens 5 Aufgaben mit 80 % richtig gelöst hast.'),
        )),
    ),
    h('section', { class: 'card' },
      h('h2', {}, '🗺️ Mi mapa ', h('span', { class: 'de-sub' }, 'Deine Karte durch die Unidad')),
      h('h3', {}, 'Vocabulario'),
      h('div', { class: 'tiles' }, SECTIONS.map((x) => {
        const st = sectionStats(x.id);
        return tile(`${x.title} · ${st.solid}/${st.total}`, topicLevel('vocab:' + x.id), `#/vocabulario`);
      })),
      h('h3', {}, 'Gramática'),
      h('div', { class: 'tiles' }, GRAMMAR.map((g) => tile(g.es, topicLevel(g.id), `#/gramatica/${g.id}`))),
    ),
    h('section', { class: 'card' },
      h('h2', {}, '🏅 Insignias ', h('span', { class: 'de-sub' }, 'Abzeichen')),
      h('div', { class: 'badges' }, BADGES.map((b) => {
        const got = state.badges[b.id];
        return h('div', { class: 'badge' + (got ? ' got' : '') },
          h('span', { class: 'b-icon', 'aria-hidden': 'true' }, got ? b.icon : '🔒'),
          h('b', {}, b.es), h('small', {}, b.de),
          got ? h('small', { class: 'muted' }, got.split('-').reverse().join('.')) : null);
      })),
    ),
    h('p', { class: 'center' }, h('a', { class: 'btn', href: '#/guardar' }, '💾 Fortschritt sichern oder mitnehmen')),
  );
}
