import { renderChrome, fmt, COL, svg, text, scale, hBars, clear, hover } from './kit.js';
import { defaults, evaluateMonument } from './model.js';

export const REPO = 'https://github.com/sanh2o/ellora-kailasa-quarry-audit';
export const PAGES = 'https://sanh2o.github.io/ellora-kailasa-quarry-audit/';

export async function loadData() {
  const r = await fetch('data/monuments.json');
  const d = await r.json();
  d.byId = Object.fromEntries(d.monuments.map((m) => [m.id, m]));
  return d;
}

export function chrome(active) {
  renderChrome({
    brandMain: 'Ellora Kailasa',
    brandSub: '· Quarry Audit',
    repo: REPO,
    tabs: [
      ['index', 'index.html', 'Monuments'],
      ['calc', 'calculator.html', 'Calculator'],
      ['methods', 'methods.html', 'Methods &amp; sources'],
    ],
    active,
    footerHtml: `Independent empirical heritage audit under <a href="https://sanh2o.github.io/">sanh2o / ANS</a>.
      Every calculation runs in your browser from <a href="${REPO}/blob/main/web/js/model.js">one model file</a>.
      See <a href="methods.html">Methods &amp; sources</a> for ASI dimensions, rock-mechanics bounds, and labelled assumptions. Code MIT, text and data CC BY 4.0.`,
  });
}

export function verdictBadge(v) {
  if (v === 'feasible') return ['good', 'fits face area'];
  if (v === 'tight-packing') return ['warn', 'near packing limit'];
  return ['bad', 'crowding-blocked'];
}

export { fmt, COL, svg, text, scale, hBars, clear, hover, defaults, evaluateMonument };
