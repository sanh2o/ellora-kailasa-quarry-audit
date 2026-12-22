import { chrome, fmt, COL, svg, text, clear } from './common.js';
import { PARAMS, RATES, defaults, evaluate, roundYears } from './model.js';
chrome('calc');
const $ = (id) => document.getElementById(id), q = new URLSearchParams(location.search); let p = defaults();
for (const [k, [, lo, hi]] of Object.entries(PARAMS)) if (q.has(k) && Number.isFinite(+q.get(k))) p[k] = Math.min(hi, Math.max(lo, +q.get(k)));

for (const [k, [, lo, hi, step, , label, kind, note]] of Object.entries(PARAMS)) {
  const d = document.createElement('div'); d.className = 'ctl';
  d.innerHTML = `<label for="p-${k}">${label} <span class="v" id="pv-${k}"></span></label><input type="range" id="p-${k}" min="${lo}" max="${hi}" step="${step}"><div class="src"><span class="kind ${kind}">${kind}</span> ${note}</div>`;
  $('params').append(d); $('p-' + k).oninput = (e) => { p[k] = +e.target.value; render(); };
}
$('reset').onclick = () => { p = defaults(); render(); };

function render() {
  const D = defaults(), u = new URLSearchParams();
  for (const [k, v] of Object.entries(PARAMS)) { $('p-' + k).value = p[k]; $('pv-' + k).textContent = `${fmt.n(p[k], v[3] < 0.1 ? 2 : v[3] < 1 ? 1 : 0)} ${v[4]}`; if (p[k] !== D[k]) u.set(k, p[k]); }
  history.replaceState(null, '', u.size ? '?' + u : location.pathname);
  const r = evaluate(p), y = roundYears(r.years_needed);
  $('lede').textContent = r.fits ? `At ${p.litres_day} litres a day, the court is done in ${y} years, within the ${p.years} claimed.` : `At ${p.litres_day} litres a day it takes ${y} years, longer than the ${p.years} claimed.`;
  $('kpis').innerHTML = [[`${y} years`, 'to finish', r.fits ? 'good' : 'bad'], [`${fmt.n(r.kg_day)} kg`, 'broken by each carver a day', ''], [`${fmt.n(r.litres_needed)} litres`, `a day needed for ${p.years} years (${fmt.n(r.kg_needed)} kg)`, ''], [fmt.n(r.crew), 'carvers at work on average', ''], [`${fmt.n(r.mass_t / 1000)}k t`, 'rock removed', '']].map(([b, s, c]) => `<div class="kpi ${c}"><b>${b}</b><span>${s}</span></div>`).join('');
  const W = 720, H = 300, L = 52, B = 40, T = 14, lx = (v) => L + Math.log(v / 3) / Math.log(200 / 3) * (W - L - 14), Y = 160, ly = (v) => H - B - Math.min(v, Y) / Y * (H - B - T), s = svg('svg', { viewBox: `0 0 ${W} ${H}`, class: 'chart' }, clear($('curve')));
  for (const v of [0, 50, 100, 150]) { svg('line', { x1: L, x2: W - 14, y1: ly(v), y2: ly(v), stroke: COL.line }, s); text(s, L - 8, ly(v) + 4, v, { 'text-anchor': 'end' }); }
  for (const v of [5, 10, 20, 50, 100, 200]) text(s, lx(v), H - 20, v, { 'text-anchor': 'middle' });
  text(s, (W + L) / 2, H - 4, 'litres of rock per carver per day', { 'text-anchor': 'middle' });
  const pts = []; for (let i = 0; i <= 80; i++) { const v = 3 * (200 / 3) ** (i / 80), yy = evaluate({ ...p, litres_day: v }).years_needed; if (yy <= Y) pts.push(`${lx(v)},${ly(yy)}`); }
  svg('polyline', { points: pts.join(' '), fill: 'none', stroke: COL.teal, 'stroke-width': 2.5 }, s);
  svg('line', { x1: L, x2: W - 14, y1: ly(p.years), y2: ly(p.years), stroke: COL.terra, 'stroke-width': 1.5, 'stroke-dasharray': '5 4' }, s);
  for (const k of RATES.filter((k) => k.id !== 'need')) { const yy = evaluate({ ...p, litres_day: k.litres }).years_needed; if (yy > Y) continue; svg('circle', { cx: lx(k.litres), cy: ly(yy), r: 4, fill: COL.indigo }, s); k.id === 'dust' ? text(s, lx(k.litres) + 9, ly(yy), k.label) : text(s, lx(k.litres), Math.min(ly(yy), ly(p.years)) - 12, 'Dhavalikar', { 'text-anchor': 'middle' }); }
  if (r.years_needed <= Y) svg('circle', { cx: lx(p.litres_day), cy: ly(r.years_needed), r: 7, fill: COL.terra, stroke: '#fff', 'stroke-width': 2 }, s);
}
render();
