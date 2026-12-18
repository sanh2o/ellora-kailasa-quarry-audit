import { chrome, loadData, fmt, COL, svg, text, hBars, hover, verdictBadge, defaults, evaluateMonument } from './common.js';

chrome('index');
const data = await loadData();
const P0 = defaults();

// Summary mass & crowding chart
const resList = data.monuments.map((m) => ({ m, r: evaluateMonument(m, P0, false) }));

hBars(document.getElementById('mass-chart'), resList.map(({ m, r }) => [
  m.short,
  r.mass_t / 1000,
  m.id === 'kailasa_400k' ? COL.terra : m.id === 'kailasa_asi' ? COL.teal : COL.indigo,
  `<b>${m.name}</b><br>Volume: ${fmt.n(r.vol_m3)} m³ · Mass: ${fmt.n(r.mass_t)} t`,
]), { W: 540, left: 165, unit: (v) => `${fmt.n(v, 0)}k t` });

hBars(document.getElementById('crowd-chart'), resList.map(({ m, r }) => [
  m.short,
  r.crowding_ratio,
  r.verdict === 'feasible' ? COL.sage : r.verdict === 'tight-packing' ? COL.ochre : COL.terra,
  `<b>${m.name}</b><br>Needed: ${fmt.n(r.req_carvers)} carvers · Max on face: ${fmt.n(r.max_carvers_day)}<br>Min years at 100% packing: ${fmt.n(r.min_feasible_years, 1)} yr`,
]), { W: 540, left: 165, unit: (v) => `${fmt.n(v, 2)}× face` });

// Monument cards
const cardsHost = document.getElementById('cards');
for (const { m, r } of resList) {
  const [cls, word] = verdictBadge(r.verdict);
  const el = document.createElement('article');
  el.className = 'card cor';
  el.innerHTML = `
    <div>
      <span class="chip ${cls}">${word}</span>
      <h3 style="margin-top:8px">${m.name}</h3>
      <div class="where">${m.location} · ${m.rock}</div>
    </div>
    <p class="small">${m.note}</p>
    <div class="stats">
      <div class="stat"><b>${fmt.n(r.vol_m3 / 1000, 1)}k m³</b><span>rock excavated</span></div>
      <div class="stat"><b>${fmt.n(r.mass_t / 1000, 0)}k t</b><span>mass (${m.density_t_m3} t/m³)</span></div>
      <div class="stat"><b>${fmt.n(r.daily_t, 1)} t/d</b><span>spoil in ${m.years_claimed} yr</span></div>
      <div class="stat"><b>${fmt.n(r.req_carvers)}</b><span>carvers needed</span></div>
      <div class="stat"><b>${fmt.n(r.max_carvers_day)}</b><span>face limit</span></div>
      <div class="stat"><b>${fmt.n(r.min_feasible_years, 1)} yr</b><span>min physical years</span></div>
    </div>
    <div><a class="btn ghost" href="calculator.html?m=${m.id}">Test in calculator →</a></div>
  `;
  cardsHost.appendChild(el);
}

// Key findings
const asi = resList.find((x) => x.m.id === 'kailasa_asi').r;
const c400 = resList.find((x) => x.m.id === 'kailasa_400k').r;
const findings = [
  ['1. The pit is a wedge, not a cube', `Because Kailasa sits in a sloping scarp (~6 m front to ~32 m rear), the ASI courtyard geometry yields ≈ ${fmt.n(asi.mass_t / 1000, 0)}k tonnes (${fmt.n(asi.vol_m3 / 1000, 0)}k m³), roughly a third of the viral "400,000-tonne" figure.`],
  ['2. Shoulder-room beats headcount', `At ${P0.m2_per_worker} m² per stonecutter on a ${asi.p.bench_area_m2} m² active face, only ~${fmt.n(asi.max_carvers_day)} carvers fit simultaneously. Finishing 400k tonnes in 18 years requires ${fmt.n(c400.crowding_ratio, 2)}× the physical face capacity.`],
  ['3. Spoil haulage & iron logistics', `Even the realistic ASI prism averages ${fmt.n(asi.daily_t, 1)} tonnes/day of basalt spoil (${fmt.n(asi.req_haulers)} basket/sling haulers/day) and consumes ≈ ${fmt.n(asi.iron_tonnes, 0)} tonnes of forged chisel steel over the build.`],
];
document.getElementById('findings').innerHTML = findings.map(([t, b]) => `<div class="card"><h3>${t}</h3><p class="small" style="color:var(--ink2)">${b}</p></div>`).join('');
