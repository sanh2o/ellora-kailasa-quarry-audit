# Ellora Kailasa Quarry Audit

**Could Ellora's Kailasa temple have been carved in 18 years?** Possible, but only if each carver broke about 38 litres (110 kg) of basalt every working day. No measured cutting rate for Ellora was found.

> **Correction, version 2:** the first version said at least 101 years. That relied on a cutting rate with no traceable source. See [CHANGELOG.md](CHANGELOG.md).

Site: https://sanh2o.github.io/ellora-kailasa-quarry-audit/

## Run and check

```bash
node --test tests/*.test.mjs
python3 scripts/build_data.py
node scripts/results.mjs
python3 scripts/qa_domain.py
python3 -m http.server -d web 8000
```

To repeat the volume measurement, download the scan from https://doi.org/10.5281/zenodo.10269303 (GSXNet, CC BY 4.0) and run `python3 scripts/measure_volume.py ellora.glb` (needs numpy and scipy).

## Licence

Code: MIT. Text, figures and tables: CC BY 4.0. See [`LICENSE`](LICENSE).
