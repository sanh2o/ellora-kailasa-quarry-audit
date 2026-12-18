#!/usr/bin/env python3
"""Build web/data/monuments.json for Ellora Kailasa Quarry Audit."""
from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "web" / "data" / "monuments.json"

DATA = {
    "title": "Ellora Kailasa Quarry Audit",
    "monuments": [
        {
            "id": "kailasa_asi",
            "name": "Ellora Cave 16 · Kailasa (ASI courtyard prism)",
            "short": "Kailasa · ASI prism",
            "location": "Verul (Ellora), Maharashtra",
            "rock": "Deccan Trap vesicular/compact basalt",
            "density_t_m3": 2.85,
            "length_m": 84.0,
            "width_m": 47.0,
            "depth_front_m": 6.0,
            "depth_rear_m": 32.0,
            "effective_excavated_frac": 0.56,
            "monument_retained_frac": 0.14,
            "years_claimed": 18,
            "years_alt": 50,
            "perimeter_m": 262.0,
            "active_bench_m2": 1450.0,
            "haul_lift_m": 18.0,
            "source_kind": "sourced",
            "note": "Courtyard ~84 m x 47 m into a ~30–32 m sloped basalt scarp (ASI / Fergusson & Burgess); trapezoidal hill-slope cut minus retained temple monolith.",
        },
        {
            "id": "kailasa_400k",
            "name": "Ellora Cave 16 · Popular '400,000-tonne' Claim",
            "short": "Kailasa · 400k t claim",
            "location": "Verul (Ellora), Maharashtra",
            "rock": "Deccan Trap basalt",
            "density_t_m3": 2.90,
            "length_m": 84.0,
            "width_m": 47.0,
            "depth_front_m": 26.0,
            "depth_rear_m": 35.0,
            "effective_excavated_frac": 0.85,
            "monument_retained_frac": 0.10,
            "years_claimed": 18,
            "years_alt": 80,
            "perimeter_m": 262.0,
            "active_bench_m2": 1450.0,
            "haul_lift_m": 22.0,
            "source_kind": "reported",
            "note": "Upper-bound popular figure (often cited as 200,000–400,000 tonnes / 85,000–140,000 m³) assuming near-full rectangular prism excavation plus upper galleries.",
        },
        {
            "id": "bete_giyorgis",
            "name": "Lalibela · Bete Giyorgis",
            "short": "Lalibela · Bete Giyorgis",
            "location": "Lalibela, Ethiopia",
            "rock": "Red volcanic scoria / basaltic tuff",
            "density_t_m3": 2.05,
            "length_m": 25.0,
            "width_m": 25.0,
            "depth_front_m": 12.0,
            "depth_rear_m": 12.0,
            "effective_excavated_frac": 0.80,
            "monument_retained_frac": 0.22,
            "years_claimed": 24,
            "years_alt": 24,
            "perimeter_m": 100.0,
            "active_bench_m2": 420.0,
            "haul_lift_m": 8.0,
            "source_kind": "sourced",
            "note": "25 m x 25 m x 12 m monolithic trench in softer volcanic tuff (~1,500–2,000 psi vs basalt's 15,000–30,000 psi).",
        },
        {
            "id": "pancha_rathas",
            "name": "Mamallapuram · Five Rathas",
            "short": "Mamallapuram Rathas",
            "location": "Tamil Nadu coast",
            "rock": "Charnockite / granitic gneiss",
            "density_t_m3": 2.75,
            "length_m": 48.0,
            "width_m": 16.0,
            "depth_front_m": 4.0,
            "depth_rear_m": 11.0,
            "effective_excavated_frac": 0.45,
            "monument_retained_frac": 0.35,
            "years_claimed": 30,
            "years_alt": 40,
            "perimeter_m": 128.0,
            "active_bench_m2": 760.0,
            "haul_lift_m": 5.0,
            "source_kind": "sourced",
            "note": "Free-standing granite outcrop boulders carved top-down without a deep enclosing trench (easy spoil clearance).",
        },
        {
            "id": "ajanta_cave1",
            "name": "Ajanta · Typical Chaitya / Vihara (Cave 1–2)",
            "short": "Ajanta Vihara",
            "location": "Ajanta, Maharashtra",
            "rock": "Deccan Trap basalt",
            "density_t_m3": 2.85,
            "length_m": 36.0,
            "width_m": 28.0,
            "depth_front_m": 10.0,
            "depth_rear_m": 10.0,
            "effective_excavated_frac": 0.55,
            "monument_retained_frac": 0.12,
            "years_claimed": 15,
            "years_alt": 20,
            "perimeter_m": 110.0,
            "active_bench_m2": 320.0,
            "haul_lift_m": 6.0,
            "source_kind": "sourced",
            "note": "Horizontal adit excavation into basalt cliff face; severely limited face area (only ~10–14 artisans per heading) compared to open-top Kailasa.",
        },
    ],
    "sources": [
        {"id": "asi_ellora", "label": "ASI Ellora Caves Monograph / Fergusson & Burgess (1880)", "detail": "Courtyard plan dimensions (~84 m x 47 m) and scarp height (~30 m) of Cave 16 Kailasa."},
        {"id": "basalt_props", "label": "GSI / Deccan Trap Engineering Properties", "detail": "Compact to vesicular Deccan basalt bulk density 2.80–2.95 t/m³; UCS 100–220 MPa."},
        {"id": "chisel_rates", "label": "Traditional Quarry & Rock-Cut Chisel Rates (Rockwell / ASI / Ethnographic)", "detail": "Hand iron/steel point-chisel removal 350–900 cm³/worker-hr in basalt depending on finishing vs. trenching stage; blacksmith resharpening every 20–45 min."},
        {"id": "monsoon_cal", "label": "IMD Marathwada Climatology", "detail": "~65–80 heavy monsoon days/yr where open cliff trench drainage and haul paths slow or pause bulk quarrying."},
    ],
}


def main() -> None:
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(DATA, indent=2) + "\n", encoding="utf-8")
    print(f"wrote {OUT} ({len(DATA['monuments'])} monuments)")


if __name__ == "__main__":
    main()
