import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { defaults, evaluate, evaluateMonument, monumentVolumeM3 } from '../web/js/model.js';

const data = JSON.parse(readFileSync(new URL('../web/data/monuments.json', import.meta.url)));

test('monuments.json has 5 monuments and 4 sources', () => {
  assert.equal(data.monuments.length, 5);
  assert.equal(data.sources.length, 4);
});

test('ASI prism volume is between 30,000 and 60,000 m3', () => {
  const m = data.monuments.find((x) => x.id === 'kailasa_asi');
  const v = monumentVolumeM3(m);
  assert.ok(v > 30000 && v < 60000, `got ${v}`);
});

test('400k claim volume exceeds ASI prism volume', () => {
  const asi = data.monuments.find((x) => x.id === 'kailasa_asi');
  const c400 = data.monuments.find((x) => x.id === 'kailasa_400k');
  assert.ok(monumentVolumeM3(c400) > monumentVolumeM3(asi) * 1.8);
});

test('mass_t equals pit_volume_m3 * basalt_density', () => {
  const p = defaults();
  const r = evaluate(data.monuments[0], p);
  assert.ok(Math.abs(r.mass_t - p.pit_volume_m3 * p.basalt_density) < 1e-6);
});

test('daily tonnage decreases monotonically with longer duration', () => {
  const p1 = { ...defaults(), years: 18 };
  const p2 = { ...defaults(), years: 36 };
  const r1 = evaluate(data.monuments[0], p1);
  const r2 = evaluate(data.monuments[0], p2);
  assert.ok(Math.abs(r1.daily_t - 2 * r2.daily_t) < 1e-6);
});

test('halving worker spacing doubles max carvers per shift', () => {
  const r1 = evaluate(data.monuments[0], { ...defaults(), m2_per_worker: 6 });
  const r2 = evaluate(data.monuments[0], { ...defaults(), m2_per_worker: 3 });
  assert.ok(Math.abs(r2.max_carvers_per_shift - 2 * r1.max_carvers_per_shift) < 1e-6);
});

test('400k tonnes in 18 years hits physical crowding or tight packing limit', () => {
  const c400 = data.monuments.find((x) => x.id === 'kailasa_400k');
  const r = evaluateMonument(c400, defaults(), false);
  assert.ok(r.crowding_ratio > 0.85, `expected tight/blocked packing, got ${r.crowding_ratio}`);
});

test('min_feasible_years matches crowding_ratio * years', () => {
  const r = evaluate(data.monuments[0], defaults());
  assert.ok(Math.abs(r.min_feasible_years - r.crowding_ratio * r.p.years) < 1e-6);
});

test('iron chisel consumption scales linearly with volume', () => {
  const r1 = evaluate(data.monuments[0], { ...defaults(), pit_volume_m3: 50000 });
  const r2 = evaluate(data.monuments[0], { ...defaults(), pit_volume_m3: 100000 });
  assert.ok(Math.abs(r2.iron_tonnes - 2 * r1.iron_tonnes) < 1e-6);
});

test('Lalibela soft tuff excavates faster per worker than Deccan basalt', () => {
  const lal = data.monuments.find((x) => x.id === 'bete_giyorgis');
  const asi = data.monuments.find((x) => x.id === 'kailasa_asi');
  const rl = evaluateMonument(lal);
  const ra = evaluateMonument(asi);
  assert.ok(rl.m3_per_worker_day > ra.m3_per_worker_day);
});

test('required haulers scales inversely with basket load', () => {
  const r1 = evaluate(data.monuments[0], { ...defaults(), basket_kg: 20 });
  const r2 = evaluate(data.monuments[0], { ...defaults(), basket_kg: 40 });
  assert.ok(Math.abs(r1.req_haulers - 2 * r2.req_haulers) < 1e-6);
});

test('double shift halves required years at physical packing limit', () => {
  const r1 = evaluate(data.monuments[0], { ...defaults(), shifts_per_day: 1 });
  const r2 = evaluate(data.monuments[0], { ...defaults(), shifts_per_day: 2 });
  assert.ok(Math.abs(r1.min_feasible_years - 2 * r2.min_feasible_years) < 1e-6);
});

test('total crew exceeds carvers + haulers due to blacksmiths', () => {
  const r = evaluate(data.monuments[0], defaults());
  assert.ok(r.total_crew > r.req_carvers + r.req_haulers);
});

test('all 5 monuments evaluate to finite positive numbers', () => {
  for (const m of data.monuments) {
    const r = evaluateMonument(m);
    assert.ok(Number.isFinite(r.req_carvers) && r.req_carvers > 0);
    assert.ok(Number.isFinite(r.daily_t) && r.daily_t > 0);
    assert.ok(Number.isFinite(r.min_feasible_years) && r.min_feasible_years > 0);
  }
});
