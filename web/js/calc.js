import { chrome, loadData, fmt, COL, svg, text, clear, hBars, verdictBadge, defaults } from './common.js';
import { PARAMS, evaluate, monumentVolumeM3 } from './model.js';

chrome('calc');
const data = await loadData();
const $ = (id) => document.getElementById(id);

const q = new URLSearchParams(location.search);
const state = { m: data.byId[q.get('m')] ? q.get('m') : 'kailasa_asi', p: defaults() };
function applyMonumentDefaults(mon) {
  const d = defaults();
  d.pit_volume_m3 = Math.round(monumentVolumeM3(mon) / 2500) * 2500;
  d.basalt_density = mon.density_t_m3;
  d.bench_area_m2 = mon.active_bench_m2;
  d.years = mon.years_claimed;
  d.chisel_cm3_hr = mon.id === 'bete_giyorgis' ? 1400 : mon.id === 'pancha_rathas' ? 550 : 650;
  return d;
}
state.p = applyMonumentDefaults(data.byId[state.m]);
for (const k of Object.keys(PARAMS)) if (q.has(k) && isFinite(+q.get(k))) state.p[k] = +q.get(k);

const GROUPS = { geom: 'Geometry & rock', ops: 'Workforce & shifts', sourced: 'Rock properties', reported: 'Timeline claim', ours: 'Packing & chisel wear' };

function buildControls() {
  const ms = $('m');
  ms.innerHTML = data.monuments.map((m) => `<option value="${m.id}">${m.name}</option>`).join('');
  const host = $('params');
  host.innerHTML = '';
  for (const [k, [def, lo, hi, step, unit, grp, label, kind, note]] of Object.entries(PARAMS)) {
    const d = document.createElement('div');
    d.className = 'ctl';
    d.innerHTML = `<label for="p-${k}">${label} <span class="v" id="pv-${k}"></span></label>`
      + `<input type="range" id="p-${k}" min="${lo}" max="${hi}" step="${step}">`
      + `<div class="src"><span class="kind ${kind}">${kind}</span> ${note}</div>`;
    host.appendChild(d);
    const el = $('p-' + k);
    el.oninput = () => { state.p[k] = +el.value; render(); };
  }
  ms.onchange = () => { state.m = ms.value; state.p = applyMonumentDefaults(data.byId[state.m]); render(); };
  $('reset').onclick = () => { state.p = applyMonumentDefaults(data.byId[state.m]); render(); };
}

function syncUI() {
  $('m').value = state.m;
  for (const [k, [, , , , unit]] of Object.entries(PARAMS)) {
    const el = $('p-' + k);
    el.value = state.p[k];
    $('pv-' + k).textContent = `${fmt.n(state.p[k], state.p[k] % 1 ? 2 : 0)} ${unit}`;
  }
  const base = applyMonumentDefaults(data.byId[state.m]);
  const u = new URLSearchParams({ m: state.m });
  for (const [k, v] of Object.entries(state.p)) if (v !== base[k]) u.set(k, v);
  history.replaceState(null, '', '?' + u.toString());
}

function render() {
  syncUI();
  const m = data.byId[state.m];
  const r = evaluate(m, state.p);
  const [cls, word] = verdictBadge(r.verdict);
  $('title').textContent = m.name;
  $('lede').textContent = m.note;

  const kpis = [
    [fmt.n(r.mass_t, 0) + ' t', 'excavated rock mass', ''],
    [fmt.n(r.daily_t, 1) + ' t/d', `spoil rate (${fmt.n(r.daily_m3, 1)} m³/d)`, ''],
    [fmt.n(r.req_carvers, 0), 'stonecutters required', r.crowding_ratio <= 1 ? 'good' : 'bad'],
    [fmt.n(r.max_carvers_day, 0), 'max carvers on active face', ''],
    [fmt.n(r.crowding_ratio, 2) + '×', 'crowding ratio (req / max)', cls],
    [fmt.n(r.min_feasible_years, 1) + ' yr', 'minimum physical duration', r.min_feasible_years <= r.p.years ? 'good' : 'bad'],
    [fmt.n(r.total_crew, 0), `total daily crew (+${Math.round(r.req_haulers)} haulers, ${Math.round(r.req_smiths)} smiths)`, ''],
    [fmt.n(r.iron_tonnes, 1) + ' t', 'forged iron chisel loss', ''],
  ];
  $('kpis').innerHTML = kpis.map(([b, s, c]) => `<div class="kpi ${c}"><b>${b}</b><span>${s}</span></div>`).join('')
    + `<div class="kpi"><b><span class="chip ${cls}">${word}</span></b><span>at ${r.p.years} yr target</span></div>`;

  const crewEl = clear($('crew-chart'));
  hBars(crewEl, [
    ['Carvers needed', r.req_carvers, r.crowding_ratio > 1 ? COL.terra : COL.teal, 'Stonecutters needed to meet daily m³'],
    ['Face capacity limit', r.max_carvers_day, COL.sage, 'Max carvers fitting simultaneously on bench'],
    ['Spoil haulers', r.req_haulers, COL.ochre, 'Basket/sling haulers carrying rock out'],
    ['Blacksmiths', r.req_smiths, COL.indigo, 'Tool sharpening & reforging crew'],
  ], { W: 560, left: 155, unit: (v) => `${fmt.n(v, 0)} workers` });

  // Duration vs crowding curve (5 to 100 years)
  const curveEl = clear($('dur-chart'));
  const W = 560, H = 220, L = 54, R = 16, T = 16, B = 32;
  const s = svg('svg', { viewBox: `0 0 ${W} ${H}`, class: 'chart' }, curveEl);
  const yrs = [10, 15, 18, 25, 35, 50, 75, 100];
  const pts = yrs.map((y) => [y, evaluate(m, { ...state.p, years: y }).crowding_ratio]);
  const mxY = Math.max(2.0, ...pts.map((p) => p[1])) * 1.05;
  const xS = (y) => L + ((y - 10) / 90) * (W - L - R);
  const yS = (c) => H - B - (c / mxY) * (H - T - B);
  svg('line', { x1: L, y1: yS(1.0), x2: W - R, y2: yS(1.0), stroke: COL.terra, 'stroke-dasharray': '4 3', 'stroke-width': 1.5 }, s);
  text(s, W - R - 4, yS(1.0) - 5, '1.0× physical packing ceiling', { 'text-anchor': 'end', fill: COL.terra, class: 'lbl' });
  svg('polyline', {
    points: pts.map(([y, c]) => `${xS(y)},${yS(c)}`).join(' '),
    fill: 'none', stroke: COL.teal, 'stroke-width': 2.5,
  }, s);
  for (const [y, c] of pts) {
    svg('circle', { cx: xS(y), cy: yS(c), r: 3.5, fill: y === state.p.years ? COL.terra : COL.teal }, s);
    text(s, xS(y), H - 10, `${y}y`, { 'text-anchor': 'middle', class: 'lbl' });
  }
  svg('circle', { cx: xS(Math.min(100, Math.max(10, state.p.years))), cy: yS(r.crowding_ratio), r: 6, fill: COL.terra, stroke: '#fff', 'stroke-width': 1.5 }, s);
}

buildControls();
render();
