#!/usr/bin/env python3
"""Domain QA invariants for Ellora Kailasa Quarry Audit."""
from __future__ import annotations

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = json.loads((ROOT / "web" / "data" / "monuments.json").read_text(encoding="utf-8"))

assert len(DATA["monuments"]) == 5, "Expected 5 monuments"
for m in DATA["monuments"]:
    assert 1.5 <= m["density_t_m3"] <= 3.5, f"Unphysical density for {m['id']}"
    assert m["length_m"] > 0 and m["width_m"] > 0 and m["depth_rear_m"] > 0
    assert 0 < m["effective_excavated_frac"] <= 1.0
    assert 0 < m["monument_retained_frac"] < 0.5
    assert m["active_bench_m2"] > 0
print("OK: all 5 monument physical bounds & density invariants verified")
