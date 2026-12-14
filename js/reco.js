// Empfehlungen: Was sollte als Nächstes geübt werden?
import { state, topicLevel, dueCount } from './store.js';
import { GRAMMAR } from './data/topics.js';
import { SECTIONS } from './data/vocab.js';

export function recommendations(max = 4) {
  const out = [];
  const due = dueCount();
  if (due > 0) out.push({ prio: 100, icon: '🔁', label: `${due} Vokabel${due === 1 ? '' : 'n'} wiederholen`, why: 'Heute fällig: Jetzt wiederholen bringt am meisten.', href: '#/vocabulario/repaso/todo' });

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
    if (sc && sc[0] < sc[1]) { prio += 15; why = 'Im Check-in unsicher.'; }
    out.push({ prio, icon: '📚', label: `Vokabeln ${s.title}`, sub: s.sub, why, href: `#/vocabulario/erkennen/${s.id}` });
  }
  if (ci?.self) {
    if (ci.self.hoeren < 3) out.push({ prio: 12 + (3 - ci.self.hoeren) * 8, icon: '🎧', label: 'Hörverstehen', sub: 'Comprensión auditiva', why: 'Du hast dich hier noch unsicher eingeschätzt.', href: '#/hoeren' });
    if (ci.self.schreiben < 3) out.push({ prio: 12 + (3 - ci.self.schreiben) * 8, icon: '✍️', label: 'Textproduktion', sub: 'Producción de textos', why: 'Du hast dich hier noch unsicher eingeschätzt.', href: '#/schreiben' });
  }
  return out.sort((a, b) => b.prio - a.prio).slice(0, max);
}
