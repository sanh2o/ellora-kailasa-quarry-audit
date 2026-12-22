// The whole model of the Ellora Kailasa Quarry Audit, version 2.
// Used by the browser pages, the tests and the results generator.

// key: [default, min, max, step, unit, label, kind, basis]
export const PARAMS = {
  litres_day:  [38,    3,     200,    1,    'litres/day', 'Rock broken by one carver',   'unknown',  'No measured rate for Ellora was found. 38 is what 18 years needs, not a finding.'],
  m2_carver:   [6,     3,     12,     0.5,  'm²',         'Floor for each carver',       'ours',     'Room to swing a hammer and clear chips. Our assumption.'],
  workdays:    [285,   150,   350,    5,    'days/year',  'Working days in a year',      'ours',     'A full year less about 80 days of monsoon and festivals. Our assumption.'],
  years:       [18,    5,     150,    1,    'years',      'Time claimed',                'reported', 'Popular figure. We found no record from the time that states it.'],
  depth_m:     [32.6,  15,    40,     0.1,  'm',          'Depth at the back wall',      'sourced',  'Fergusson & Burgess 1880: 107 ft. The scan gives 31.9 m.'],
  volume_m3:   [60000, 30000, 150000, 1000, 'm³',         'Rock removed from the court', 'measured', '60,918 m³ on the 3D scan, rounded. See scripts/measure_volume.py.'],
  density:     [2.85,  2.5,   3.0,    0.05, 't/m³',       'Rock density',                'sourced',  'Usual value for compact Deccan basalt, 2.8 to 2.95.'],
};

// Rates that bracket the unknown one
export const RATES = [
  { id: 'dust', litres: 5, label: 'Ground to dust', kind: 'ours', basis: 'Our estimate from Engelbach’s 1922 trial of stone balls on Aswan granite: about 5 mm an hour over about 0.11 m², for 8 hours.' },
  { id: 'need', litres: 38, label: 'What 18 years needs', kind: 'calculated', basis: 'Worked backwards from the claim.' },
  { id: 'dhavalikar', litres: 113, label: 'Dhavalikar’s assumption', kind: 'reported', basis: '4 cubic feet a day (1982). Read through later summaries, not the paper itself.' },
];

export const defaults = () => Object.fromEntries(Object.entries(PARAMS).map(([k, v]) => [k, v[0]]));

export function evaluate(p = defaults()) {
  const column_m3 = p.depth_m * p.m2_carver;                              // one carver's whole job
  const years_needed = column_m3 * 1000 / (p.litres_day * p.workdays);     // does not depend on crew size
  const litres_needed = column_m3 * 1000 / (p.years * p.workdays);         // rate the claimed time needs
  return {
    column_m3, years_needed, litres_needed,
    kg_needed: litres_needed * p.density,
    kg_day: p.litres_day * p.density,
    crew: p.volume_m3 / column_m3,                                       // average number at work
    mass_t: p.volume_m3 * p.density,
    spoil_t_day: p.volume_m3 * p.density / (p.years * p.workdays),
    fits: years_needed <= p.years * 1.02,
  };
}
export const roundYears = (y) => (y >= 100 ? Math.round(y / 5) * 5 : y >= 10 ? Math.round(y) : Math.round(y * 10) / 10);
