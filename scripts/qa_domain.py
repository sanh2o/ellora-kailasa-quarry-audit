#!/usr/bin/env python3
"""Checks that the measurement agrees with the 1880 survey."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
d = json.loads((ROOT / "web" / "data" / "study.json").read_text(encoding="utf-8")); m = d["measured"]
assert m == json.loads((ROOT / "results" / "volume.json").read_text()), "study.json is stale: run build_data.py"
assert m["fit_error_m"] < 0.5, "scan and plan disagree"
assert abs(m["back_wall_m"] - 107 * 0.3048) < 1, "back wall differs from the survey"
assert abs(m["spire_m"] - 96 * 0.3048) < 4, "spire height differs from the survey"
assert abs(m["court_volume_m3"] - 60000) < 1500
assert all(s["url"].startswith("https://") for s in d["sources"]), "every source needs a link"
print("OK: measurement agrees with the 1880 survey, every source has a link")
