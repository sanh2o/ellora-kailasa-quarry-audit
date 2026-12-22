import { chrome, loadData, fmt } from './common.js';
import { PARAMS, RATES } from './model.js';
chrome('methods');
const data = await loadData(), rows = (id, a) => { document.getElementById(id).innerHTML = a.join(''); }, kind = (k) => `<span class="kind ${k}">${k}</span>`;
rows('param-rows', Object.values(PARAMS).map(([d, , , , unit, label, k, note]) => `<tr><td>${label}</td><td class="n">${fmt.n(d, d % 1 ? (d * 10 % 1 ? 2 : 1) : 0)} ${unit}</td><td>${kind(k)}</td><td>${note}</td></tr>`));
rows('rate-rows', RATES.map((r) => `<tr><td>${r.label}</td><td class="n">${r.litres}</td><td>${kind(r.kind)}</td><td>${r.basis}</td></tr>`));
rows('source-rows', data.sources.map((s) => `<tr><td><a href="${s.url}">${s.label}</a></td><td>${s.detail}</td></tr>`));
if (location.hash) document.querySelector(location.hash)?.scrollIntoView();
