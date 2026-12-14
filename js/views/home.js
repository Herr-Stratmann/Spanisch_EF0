import { state, save, topicLevel, xpToday, DAILY_GOAL, currentStreak, dueCount } from '../store.js';
import { GRAMMAR, AREAS, HOEREN_CAN, SCHREIBEN_CAN, VOCAB_TOPIC } from '../data/topics.js';
import { h, ring, levelDots } from '../ui.js';
import { recommendations } from '../reco.js';

export function render(app) {
  const due = dueCount();
  const goal = xpToday();

  app.append(
    h('section', { class: 'hero' },
      h('div', {},
        h('h1', {}, '¡Hola! ', h('span', { class: 'de-sub' }, 'Was möchtest du heute üben?')),
        h('p', { class: 'muted' }, 'Unidad 2 „Mi mundo y yo“ · Hörverstehen, Wortschatz und Grammatik, Textproduktion'),
      ),
      h('div', { class: 'hero-stats' },
        h('div', { class: 'stat' }, ring(goal, DAILY_GOAL, `Tagesziel ${goal} von ${DAILY_GOAL}`, 64),
          h('div', {}, h('b', {}, 'Meta del día'), h('small', {}, goal >= DAILY_GOAL ? '¡Cumplida! Tagesziel erreicht.' : `${goal} / ${DAILY_GOAL} XP`))),
        h('div', { class: 'stat' }, h('span', { class: 'big' }, '🔥'),
          h('div', {}, h('b', {}, `Racha: ${currentStreak()} Tag${currentStreak() === 1 ? '' : 'e'}`), h('small', {}, 'Tage in Folge mit mind. 30 XP'))),
      ),
    ),
  );

  // Check-in oder Empfehlungen
  if (!state.checkin) {
    app.append(h('section', { class: 'card cta' },
      h('div', {},
        h('h2', {}, '🧭 Check-in ', h('span', { class: 'de-sub' }, 'Wo stehst du?')),
        h('p', {}, 'In etwa 10 Minuten findest du heraus, was schon sitzt. Danach schlagen wir dir passende Übungen vor. Du kannst den Check-in auch überspringen und direkt loslegen.'),
      ),
      h('a', { class: 'btn primary', href: '#/checkin' }, 'Check-in starten'),
    ));
  }

  const recos = recommendations(4);
  if (state.checkin || due) {
    app.append(h('section', { class: 'card' },
      h('h2', {}, '✨ Para ti ', h('span', { class: 'de-sub' }, 'Empfohlen für dich')),
      h('ul', { class: 'reco' }, recos.map((r) => h('li', {},
        h('a', { href: r.href },
          h('span', { class: 'reco-icon', 'aria-hidden': 'true' }, r.icon),
          h('span', { class: 'reco-text' }, h('b', {}, r.label), r.sub ? h('small', {}, r.sub) : null, h('em', {}, r.why)),
          h('span', { class: 'chev', 'aria-hidden': 'true' }, '›'))))),
      state.checkin ? h('p', { class: 'muted small' }, `Check-in vom ${fmt(state.checkin.date)} · `, h('a', { href: '#/checkin' }, 'wiederholen')) : null,
    ));
  }

  // Bereiche
  app.append(h('section', { class: 'areas' },
    h('a', { class: 'area', href: '#/hoeren' }, h('span', { class: 'area-icon' }, AREAS[0].icon), h('b', {}, AREAS[0].es), h('small', {}, AREAS[0].de)),
    h('a', { class: 'area', href: '#/wortschatz-grammatik' }, h('span', { class: 'area-icon' }, AREAS[1].icon), h('b', {}, AREAS[1].es), h('small', {}, AREAS[1].de)),
    h('a', { class: 'area', href: '#/schreiben' }, h('span', { class: 'area-icon' }, AREAS[2].icon), h('b', {}, AREAS[2].es), h('small', {}, AREAS[2].de)),
  ));

  // Checkliste
  app.append(checklist());
}

const fmt = (d) => d.split('-').reverse().join('.');

function canItem(id, text, href, level = null) {
  const cb = h('input', {
    type: 'checkbox', id: 'can-' + id,
    onchange: (e) => { state.can[id] = e.target.checked; save(); },
  });
  cb.checked = !!state.can[id];
  return h('li', { class: 'can' },
    cb,
    h('label', { for: 'can-' + id }, text),
    h('span', { class: 'can-meta' },
      level != null ? levelDots(level) : null,
      href ? h('a', { class: 'btn small', href }, 'Üben') : null),
  );
}

function checklist() {
  return h('section', { class: 'card checklist' },
    h('h2', {}, '✅ Practicar para el segundo examen'),
    h('p', { class: 'muted' }, 'Hake ab, was du schon sicher kannst! Die Punkte zeigen, wie sicher du beim Üben warst: ',
      levelDots(1), ' angefangen · ', levelDots(2), ' einmal sicher · ', levelDots(3), ' dominado (an zwei Tagen sicher)'),
    h('h3', {}, '🎧 Comprensión auditiva ', h('span', { class: 'de-sub' }, 'Hörverstehen')),
    h('p', { class: 'muted small' }, '→ Du kannst beim Hören …'),
    h('ul', {}, HOEREN_CAN.map((c) => canItem(c.id, c.text, '#/hoeren'))),
    h('h3', {}, '🧩 Vocabulario y gramática ', h('span', { class: 'de-sub' }, 'Wortschatz und Grammatik')),
    h('p', { class: 'muted small' }, '→ Du kannst …'),
    h('ul', {},
      canItem('vocab', VOCAB_TOPIC.can + ' ', '#/vocabulario', Math.round(['vamos', 'a', 'b', 'c'].reduce((s, x) => s + topicLevel('vocab:' + x), 0) / 4)),
      GRAMMAR.map((g) => canItem(g.id, h('span', {}, g.can, ' ', h('span', { class: 'ref' }, `[→ ${g.ref}]`)), `#/gramatica/${g.id}`, topicLevel(g.id))),
    ),
    h('h3', {}, '✍️ Producción de textos ', h('span', { class: 'de-sub' }, 'Textproduktion')),
    h('p', { class: 'muted small' }, '→ Du kannst …'),
    h('ul', {}, SCHREIBEN_CAN.map((c) => canItem(c.id, c.text, '#/schreiben'))),
  );
}
