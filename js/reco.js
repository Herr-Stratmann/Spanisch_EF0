// Empfehlungen: Was sollte als Nächstes geübt werden?
import { state, topicLevel, dueCount } from './store.js';
import { GRAMMAR } from './data/topics.js';
import { SECTIONS } from './data/vocab.js';
import { TEXTS } from './data/hoeren.js';
import { TASKS } from './data/schreiben.js';
import { errorCounts } from './errors.js';

export function recommendations(max = 4) {
  const out = [];
  const due = dueCount();
  if (due > 0) out.push({ prio: 100, icon: '🔁', label: `${due} Vokabel${due === 1 ? '' : 'n'} wiederholen`, why: 'Heute fällig: Jetzt wiederholen bringt am meisten.', href: '#/vocabulario/repaso/todo' });

  const ec = errorCounts();
  if (ec.due > 0) out.push({ prio: 95, icon: '🩹', label: `${ec.due} Fehler wiederholen`, sub: 'Mis errores', why: 'Heute fällig: kurz üben, dann sitzt es.', href: '#/errores' });

  const ci = state.checkin;
  for (const g of GRAMMAR) {
    const lvl = topicLevel(g.id);
    if (lvl === 3) continue;
    let prio = 10 - lvl * 3;
    let why = lvl === 2 ? 'Einmal sicher – heute noch einmal festigen.' : 'Noch nicht sicher geübt.';
    const sc = ci?.scores?.[g.id];
    if (sc) {
      const miss = sc[1] - sc[0];
      prio += miss * 15;
      if (miss) why = `Im Check-in ${miss} von ${sc[1]} falsch.`;
    }
    out.push({ prio, icon: '🧩', label: `${g.es}`, sub: g.de, why, href: `#/gramatica/${g.id}` });
  }
  for (const s of SECTIONS) {
    const lvl = topicLevel('vocab:' + s.id);
    if (lvl === 3) continue;
    let prio = 9 - lvl * 3;
    let why = lvl ? 'Noch nicht alle Wörter sicher.' : 'Noch nicht geübt.';
    const sc = ci?.scores?.['vocab:' + s.id];
    if (sc && sc[0] < sc[1]) { prio += sc[1] >= 2 ? 15 : 5; why = sc[1] >= 2 ? `Im Check-in ${sc[1] - sc[0]} von ${sc[1]} Wörtern falsch.` : 'Im Check-in eine Frage falsch (nur ein Hinweis).'; }
    out.push({ prio, icon: '📚', label: `Vokabeln ${s.title}`, sub: s.sub, why, href: `#/vocabulario/erkennen/${s.id}` });
  }
  const nextText = TEXTS.find((t) => topicLevel('hoeren:' + t.id) < 2);
  if (nextText) out.push({ prio: 6 + (ci?.self ? (3 - ci.self.hoeren) * 10 : 0), icon: '🎧', label: nextText.title, sub: 'Hörverstehen', why: 'Ein Hörtext, den du noch nicht sicher verstanden hast.', href: `#/hoeren/${nextText.id}` });
  const nextTask = TASKS.find((t) => topicLevel('schreiben:' + t.id) < 2);
  if (nextTask) out.push({ prio: 5 + (ci?.self ? (3 - ci.self.schreiben) * 10 : 0), icon: '✍️', label: nextTask.title, sub: 'Textproduktion', why: 'Eine Schreibaufgabe, die du noch nicht abgeschlossen hast.', href: `#/schreiben/${nextTask.id}` });
  if (ci?.self) {

  }
  return out.sort((a, b) => b.prio - a.prio).slice(0, max);
}
