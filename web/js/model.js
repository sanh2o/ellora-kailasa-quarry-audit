// Canonical physics & operations model for Ellora Kailasa Quarry Audit.
// Used by the browser pages, Node test suite, and results generator.

export const PARAMS = {
  pit_volume_m3:    [75000, 15000, 160000, 2500, 'm³',          'geom',  'Excavated rock volume',      'sourced',  'ASI ~84×47m sloped pit ~75k m³; 400k t claim ≈ 140k m³'],
  basalt_density:   [2.85,  2.00,  3.10,   0.05, 't/m³',        'sourced',  'Rock bulk density',          'sourced',  'Deccan Trap compact basalt 2.80–2.95 t/m³'],
  years:            [18,    5,     120,    1,    'yr',          'reported', 'Excavation duration',        'reported', 'Traditional attribution to Krishna I (c. 757–773 CE, ~18 yr)'],
  workdays_yr:      [285,   180,   350,    5,    'days/yr',     'ours',  'Active quarry days/year',    'ours',     '365 minus ~80 heavy monsoon / festival days'],
  chisel_cm3_hr:    [650,   200,   1500,   25,   'cm³/w-hr',    'sourced',  'Chisel rate per worker-hr',  'sourced',  'Hand point-chisel removal in basalt (rough trenching 500–900)'],
  hours_per_shift:  [8.0,   4.0,   12.0,   0.5,  'h/shift',     'ours',  'Productive carving hours',   'ours',     'Net daylight hours minus tool swaps & breaks'],
  shifts_per_day:   [1.0,   1.0,   2.0,    0.5,  'shifts/day',  'ours',  'Daily shifts',               'ours',     'Daylight only (1.0) vs. torchlit double shift'],
  bench_area_m2:    [1450,  250,   3000,   50,   'm²',          'sourced',  'Active working bench area',  'sourced',  'Simultaneous horizontal trench + cliff-step work area'],
  m2_per_worker:    [6.0,   2.5,   15.0,   0.5,  'm²/worker',   'ours',  'Minimum worker spacing',     'ours',     'Shoulder-room + hammer swing + spoil clearance'],
  haul_trips_day:   [22,    8,     45,     1,    'trips/day',   'ours',  'Basket/sling spoil trips',   'ours',     '25 kg basket/sling loads lifted out of trench per hauler'],
  basket_kg:        [25,    15,    50,     1,    'kg/load',     'ours',  'Spoil load per trip',        'ours',     'Head-basket / rope-sling load out of the cliff cut'],
  chisel_wear_g_m3: [420,   100,   900,    20,   'g Fe/m³',     'ours',  'Iron chisel wear per m³',    'ours',     'Forged iron point loss + resharpening wastage'],
};

export function defaults() {
  const o = {};
  for (const [k, v] of Object.entries(PARAMS)) o[k] = v[0];
  return o;
}

export function monumentVolumeM3(m) {
  const avgDepth = (m.depth_front_m + m.depth_rear_m) / 2;
  const gross = m.length_m * m.width_m * avgDepth * m.effective_excavated_frac;
  return gross * (1 - m.monument_retained_frac);
}

export function evaluate(monument, p = defaults()) {
  const vol_m3 = p.pit_volume_m3;
  const mass_t = vol_m3 * p.basalt_density;
  const total_workdays = p.years * p.workdays_yr;
  const daily_m3 = vol_m3 / total_workdays;
  const daily_t = mass_t / total_workdays;

  // Worker-hours required per shift (1 worker = 1 shift/day)
  const cm3_per_worker_shift = p.chisel_cm3_hr * p.hours_per_shift;
  const m3_per_worker_day = cm3_per_worker_shift / 1e6;
  const req_carver_shifts_day = daily_m3 / m3_per_worker_day;
  const req_carvers = req_carver_shifts_day / p.shifts_per_day;

  // Physical shoulder-room packing limit per active shift on the bench/face
  const max_carvers_per_shift = p.bench_area_m2 / p.m2_per_worker;
  const max_carvers_day = max_carvers_per_shift;
  const crowding_ratio = req_carvers / max_carvers_per_shift;

  // Spoil haulers needed to clear daily tonnage
  const kg_per_hauler_day = p.haul_trips_day * p.basket_kg;
  const req_haulers = (daily_t * 1000) / kg_per_hauler_day;

  // Blacksmiths (approx 1 smith + helper per 12 carvers) and iron consumed
  const req_smiths = req_carvers / 12;
  const iron_tonnes = (vol_m3 * p.chisel_wear_g_m3) / 1e6;

  // Minimum years required at physical max packing capacity (crowding_ratio = 1.0)
  const min_feasible_years = (vol_m3 / (max_carvers_per_shift * p.shifts_per_day * m3_per_worker_day)) / p.workdays_yr;

  let verdict = 'feasible';
  if (crowding_ratio > 1.35) verdict = 'crowding-blocked';
  else if (crowding_ratio > 0.85) verdict = 'tight-packing';

  return {
    monument,
    p,
    vol_m3,
    mass_t,
    total_workdays,
    daily_m3,
    daily_t,
    m3_per_worker_day,
    req_carvers,
    max_carvers_per_shift,
    max_carvers_day,
    crowding_ratio,
    req_haulers,
    req_smiths,
    total_crew: req_carvers + req_haulers + req_smiths,
    iron_tonnes,
    min_feasible_years,
    verdict,
  };
}

export function evaluateMonument(m, baseP = defaults(), useAltYears = false) {
  const vol = monumentVolumeM3(m);
  const p = {
    ...baseP,
    pit_volume_m3: Math.round(vol),
    basalt_density: m.density_t_m3,
    bench_area_m2: m.active_bench_m2,
    years: useAltYears ? m.years_alt : m.years_claimed,
    // Softer tuff (e.g., Lalibela) chips ~2.3x faster than Deccan basalt; charnockite ~0.85x
    chisel_cm3_hr: m.id === 'bete_giyorgis' ? 1400 : m.id === 'pancha_rathas' ? 550 : baseP.chisel_cm3_hr,
  };
  return evaluate(m, p);
}
