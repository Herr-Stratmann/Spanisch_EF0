// Textproduktion: kleine Schreibanlässe mit Redemitteln, Textlupe und Selbstcheck
import { state, topicLevel, LEVELS, saveDraft, finishWriting } from '../store.js';
import { TASKS, taskById, LUPE, CONNECTORS } from '../data/schreiben.js';
import { SCHREIBEN_CAN } from '../data/topics.js';
import { fill, h, task, ref, toast } from '../ui.js';
import { metroLine, lineBadge, legend } from '../lines.js';
import { accentBar } from './checkin.js';

export function renderList(app) {
  app.append(
    h('header', { class: 'page-head' },
      h('h1', {}, lineBadge('T', 'big'), 'Producción de textos'),
      h('p', {}, 'Textproduktion. Kleine Schreibaufgaben zu je einem Thema. Jede hat Redemittel, eine Textlupe für typische Fehler und eine Checkliste zum Selbst-Überprüfen.'),
      legend()),
    metroLine('T', TASKS.map((t) => ({ label: t.title, sub: t.de, level: topicLevel('schreiben:' + t.id), href: `#/schreiben/${t.id}` })), { title: false }),
    h('section', { class: 'panel' },
      h('h2', {}, 'Du kannst …'),
      h('ul', {}, SCHREIBEN_CAN.map((c) => h('li', {}, c.text)))),
  );
}

const words = (t) => (t.trim().match(/[\p{L}\d]+/gu) || []).length;

export function renderTask(app, id) {
  const tk = taskById(id);
  if (!tk) { location.hash = '#/schreiben'; return; }
  const idx = TASKS.indexOf(tk);
  const lvl = topicLevel('schreiben:' + id);
  const draft = state.writing[id]?.text || '';

  const area = h('textarea', { class: 'write', rows: 10, spellcheck: 'false', lang: 'es', 'aria-label': 'Dein Text', placeholder: 'Escribe aquí … | Schreib hier …' });
  area.value = draft;
  const counter = h('span', { class: 'wc' });
  const lupe = h('div', { class: 'lupe', 'aria-live': 'polite' });
  const checks = tk.check.map((c, i) => h('label', { class: 'self' }, h('input', { type: 'checkbox', 'data-i': i }), h('span', {}, c)));
  const done = h('div', { class: 'feedback', 'aria-live': 'polite' });

  let timer;
  const update = () => {
    const n = words(area.value);
    counter.textContent = `${n} Wörter${n < tk.min ? ` (Ziel: mindestens ${tk.min})` : ' ✓'}`;
    counter.classList.toggle('ok', n >= tk.min);
    clearTimeout(timer);
    timer = setTimeout(() => saveDraft(id, area.value), 400);
  };
  area.addEventListener('input', update);
  update();

  const runLupe = () => {
    const t = area.value;
    const found = LUPE.filter((r) => r.re.test(t));
    const used = CONNECTORS.filter((c) => new RegExp(`(^|[^\\p{L}])${c}([^\\p{L}]|$)`, 'iu').test(t));
    const noQ = /\?/.test(t) && !/¿/.test(t);
    const noEx = /!/.test(t) && !/¡/.test(t);
    fill(lupe,
      h('h3', {}, 'Textlupe'),
      found.length
        ? h('ul', {}, found.map((r) => h('li', {}, r.msg, ' ', ref(r.ref))))
        : h('p', { class: 'ok-note' }, 'Keine typischen Fehler gefunden. Prüf trotzdem selbst mit der Checkliste.'),
      noQ ? h('p', {}, 'Fragen beginnen im Spanischen mit ¿.') : null,
      noEx ? h('p', {}, 'Ausrufe beginnen im Spanischen mit ¡.') : null,
      h('p', { class: 'small' }, used.length >= 2 ? `Gut verbunden: ${used.join(', ')}.` : 'Tipp: Verbinde deine Sätze, z. B. mit y, pero, también, además oder porque.'),
      h('p', { class: 'muted small' }, 'Die Textlupe findet nur einige typische Fehler. Sie ersetzt keine Korrektur.'));
  };

  app.append(
    h('nav', { class: 'crumbs' }, h('a', { href: '#/schreiben' }, lineBadge('T', 'small'), 'Producción de textos'), h('span', { class: 'muted' }, ` Station ${idx + 1} von ${TASKS.length}`)),
    h('header', { class: 'page-head' },
      h('h1', {}, tk.title),
      h('p', {}, tk.de),
      h('p', { class: 'level-line' }, h('span', { class: `dot d${lvl}`, style: '--lc:#14905A' }), `${LEVELS[lvl].es}: ${lvl === 3 ? 'an zwei Tagen geschrieben' : lvl === 2 ? 'einmal abgeschlossen' : lvl === 1 ? 'Entwurf gespeichert' : 'noch nicht geschrieben'}`)),
    h('section', { class: 'panel writing-task' },
      task('Escribe un texto.', tk.situation),
      h('p', { class: 'points-head' }, 'Das muss in deinem Text vorkommen:'),
      h('ol', { class: 'points' }, tk.points.map((p) => h('li', {}, p))),
      h('p', { class: 'min-words' }, `Mindestens ${tk.min} Wörter`)),
    h('div', { class: 'write-grid' },
      h('section', { class: 'panel' },
        h('h2', { class: 'write-step' }, h('span', { class: 'step-n', 'aria-hidden': 'true' }, '1'), 'Schreib deinen Text'),
        area, h('div', { class: 'write-bar' }, counter, h('span', { class: 'muted small' }, 'Dein Text wird automatisch gespeichert.')),
        accentBar(area),
        h('div', { class: 'row' }, h('button', { class: 'btn', onclick: runLupe }, 'Mit der Textlupe prüfen')),
        lupe),
      h('aside', { class: 'panel phrases' },
        h('h3', {}, 'Redemittel'),
        h('dl', {}, tk.phrases.map(([es, de]) => [h('dt', {}, es), h('dd', {}, de)]).flat()))),
    h('section', { class: 'panel' },
      h('h2', { class: 'write-step' }, h('span', { class: 'step-n', 'aria-hidden': 'true' }, '2'), 'Selbstcheck und abschließen'),
      h('p', { class: 'step-tip' }, 'Lies deinen Text noch einmal und hake ab, was stimmt. Dann tippe auf „Aufgabe abschließen“.'),
      checks,
      h('div', { class: 'row' }, h('button', {
        class: 'btn primary', onclick: () => {
          const n = words(area.value);
          const all = checks.every((c) => c.querySelector('input').checked);
          if (n < tk.min) { done.className = 'feedback hint'; fill(done, h('p', {}, `Dein Text ist noch etwas kurz: ${n} von mindestens ${tk.min} Wörtern.`)); return; }
          if (LUPE.some((r) => r.re.test(area.value))) { runLupe(); done.className = 'feedback hint'; fill(done, h('p', {}, 'Die Textlupe hat noch etwas gefunden. Verbessere es zuerst.')); return; }
          if (!all) { done.className = 'feedback hint'; fill(done, h('p', {}, 'Geh erst die ganze Checkliste durch und verbessere, was noch nicht stimmt.')); return; }
          saveDraft(id, area.value);
          const xp = finishWriting(id);
          done.className = 'feedback ok';
          fill(done, h('p', {}, xp ? `¡Muy bien! Aufgabe abgeschlossen: +${xp} XP.` : 'Heute schon abgeschlossen. Schreib an einem anderen Tag eine neue Version, dann wird die Station dominado.'),
            h('p', { class: 'small' }, 'Tipp: Zeig deinen Text deiner Lehrkraft oder einer Mitschülerin oder einem Mitschüler.'),
            h('div', { class: 'row' },
              h('button', { class: 'btn', onclick: () => navigator.clipboard?.writeText(area.value).then(() => toast('📋 Text kopiert')) }, 'Text kopieren'),
              TASKS[idx + 1] ? h('a', { class: 'btn primary', href: `#/schreiben/${TASKS[idx + 1].id}` }, `Nächste Aufgabe: ${TASKS[idx + 1].title}`) : null));
        },
      }, 'Aufgabe abschließen')),
      done),
  );
}
