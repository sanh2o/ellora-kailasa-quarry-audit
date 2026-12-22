import { chrome, loadData, fmt, COL, hBars } from './common.js';
import { defaults, evaluate, RATES, roundYears } from './model.js';
chrome('index');
const data = await loadData(), D = defaults(), col = { dust: COL.indigo, need: COL.terra, dhavalikar: COL.teal };

hBars(document.getElementById('years-chart'), RATES.map((r) => { const y = roundYears(evaluate({ ...D, litres_day: r.litres }).years_needed); return [`${r.litres} litres a day`, y, col[r.id], `<b>${r.label}</b><br>${r.basis}`]; }), { W: 540, left: 125, unit: (v) => `${fmt.n(v, v < 10 ? 1 : 0)} years` });
document.getElementById('years-chart').insertAdjacentHTML('beforeend', `<ul class="small">${RATES.map((r) => `<li><b>${r.litres} litres:</b> ${r.label.toLowerCase().replace('dhavalikar', 'Dhavalikar')}. ${r.basis}</li>`).join('')}</ul>`);
hBars(document.getElementById('mass-chart'), [
  ['Measured on the scan', evaluate().mass_t / 1000, COL.teal, `${fmt.n(data.measured.court_volume_m3)} m³, taken as 60,000, × ${D.density} t/m³`],
  ['Popular claim', data.popular.mass_t / 1000, COL.terra, 'Often quoted in guides'],
  ['Our first version', data.first_version.mass_t / 1000, COL.muted, 'Withdrawn'],
], { W: 540, left: 150, unit: (v) => `${fmt.n(Math.round(v))}k t` });

const areas = [4, 6, 9], days = [240, 285, 330];
document.getElementById('sens').innerHTML = `<thead><tr><th>Floor per carver</th>${days.map((d) => `<th class="n">${d} days a year</th>`).join('')}</tr></thead><tbody>${areas.map((a) => `<tr><td>${a} m²</td>${days.map((d) => `<td class="n">${fmt.n(evaluate({ ...D, m2_carver: a, workdays: d }).kg_needed)} kg</td>`).join('')}</tr>`).join('')}</tbody>`;
