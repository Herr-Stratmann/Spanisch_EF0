// „Jetzt üben“: eine Runde von etwa 10 Minuten aus bis zu drei Schritten, die es schon gibt:
//   1. fällige Vokabeln (Repaso)   2. fällige Fehler (Mis errores)   3. die nächste empfohlene Grammatik-Station (empfohlener Paso)
// Sind weniger als zwei Schritte fällig, kommen neue Vokabeln (oder ein anderer Vorschlag) dazu.
// Die Schritte laufen in den bekannten Übungsansichten; deren Ergebnisseite zeigt unten „Weiter“ (footer()).
import { dueCount } from './store.js';
import { errorCounts } from './errors.js';
import { recommendations } from './reco.js';
import { h } from './ui.js';
import { lineBadge } from './lines.js';

let plan = null; // { steps: [{ href, label, line }] }, nur im Speicher

export function buildPlan() {
  const steps = [];
  const due = dueCount();
  if (due) steps.push({ href: '#/vocabulario/repaso/todo', line: 'V', label: `${Math.min(due, 15)} fällige Vokabeln` });
  const ec = errorCounts();
  if (ec.due) steps.push({ href: '#/ejercicios/errores', line: 'G', label: `${Math.min(ec.due, 5)} Fehler aus Mis errores` });
  const recos = recommendations(60);
  const g = recos.find((r) => r.href.startsWith('#/gramatica/'));
  if (g) steps.push({ href: `#/ejercicios/${g.href.split('/').pop()}`, line: 'G', label: g.label });
  for (const pick of [(r) => r.href.startsWith('#/vocabulario/erkennen/'), (r) => !steps.some((s) => s.href === r.href) && !/^#\/(vocabulario\/repaso|errores|gramatica)/.test(r.href)]) {
    if (steps.length >= 2) break;
    const r = recos.find(pick);
    if (r) steps.push({ href: r.href, line: r.icon === '📚' ? 'V' : r.icon === '🎧' ? 'H' : 'T', label: r.icon === '📚' ? '10 neue Vokabeln' : r.label });
  }
  return steps.slice(0, 3);
}

/** Route #/jetzt: Plan bauen und den ersten Schritt öffnen */
export function start() {
  const steps = buildPlan();
  plan = steps.length ? { steps } : null;
  location.replace(steps.length ? steps[0].href : '#/');
}

const at = (hash, href) => hash === href || hash.startsWith(href + '/');
const indexOf = (hash) => (plan ? plan.steps.findIndex((s) => at(hash, s.href)) : -1);

/** Bei jedem Seitenwechsel: wer die Runde verlässt, beendet sie. */
export function sync(hash) {
  if (plan && hash !== '#/jetzt' && indexOf(hash) < 0) plan = null;
}

/** Block für die Ergebnisseite eines Schritts (leeres Fragment, wenn keine Runde läuft, damit append() nichts ausgibt). */
export function footer() {
  const i = indexOf(location.hash);
  if (i < 0) return document.createDocumentFragment();
  const next = plan.steps[i + 1];
  if (!next) {
    plan = null;
    return h('section', { class: 'panel jetzt-next done' }, h('p', {}, h('b', {}, '¡Ronda terminada!'), ' Deine Übungsrunde für heute ist geschafft.'), h('a', { class: 'btn primary', href: '#/' }, 'Zur Startseite'));
  }
  return h('section', { class: 'panel jetzt-next' },
    h('p', { class: 'jetzt-step' }, `Jetzt üben: Schritt ${i + 1} von ${plan.steps.length} geschafft`),
    h('a', { class: 'btn primary block', href: next.href }, lineBadge(next.line, 'small'), `Weiter: ${next.label} ›`),
    h('a', { class: 'jetzt-stop', href: '#/' }, 'Für heute reicht es'));
}
