# Ellora Kailasa Quarry Audit

**Did artisans really carve 400,000 tonnes of basalt at Ellora's Kailasa Temple in 18 years?**

An open engineering calculation audit comparing pit-volume geometry, Deccan basalt chisel rates, active-face worker crowding ceilings, spoil haulage, and forged iron consumption across five rock-cut benchmarks (`Ellora ASI prism`, `400k-tonne popular claim`, `Lalibela Bete Giyorgis`, `Mamallapuram Five Rathas`, and `Ajanta Vihara`).

Site: https://sanh2o.github.io/ellora-kailasa-quarry-audit/

## Run & verify locally

```bash
node --test tests/*.test.mjs
node scripts/results.mjs
python3 scripts/qa_domain.py
python3 -m http.server -d web 8000
```

## Licence

Code: MIT. Text, figures, and derived tables: CC BY 4.0. See [`LICENSE`](LICENSE).
