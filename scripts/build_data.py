#!/usr/bin/env python3
"""Build web/data/study.json from the measured volume and the listed sources."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = {
    "measured": json.loads((ROOT / "results" / "volume.json").read_text()),
    "first_version": {"volume_m3": 36126, "mass_t": 102959, "min_years": 101, "carvers_that_fit": 242},
    "popular": {"mass_t": 400000, "years": 18},
    "sources": [
        {"label": "3D scan, “Ellora Caves | India”, GSXNet", "url": "https://doi.org/10.5281/zenodo.10269303", "detail": "CC BY 4.0. Used for the shape and volume of the court."},
        {"label": "Fergusson & Burgess, The Cave Temples of India, 1880", "url": "https://archive.org/details/the-cave-temples", "detail": "Pages 449 to 461 and Plate LXXXI. Used for the plan, the scale and the 107 ft back wall."},
        {"label": "Engelbach, The Aswân Obelisk, 1922", "url": "https://gutenberg.org/ebooks/59320", "detail": "Trial of pounding granite with stone balls. Used for the slow end of the range."},
        {"label": "Kailasa Temple, Ellora, Wikipedia", "url": "https://en.wikipedia.org/wiki/Kailasa_Temple,_Ellora", "detail": "Dates of Krishna I, about 756 to 773, and Dhavalikar’s 1982 estimate. A secondary source; the paper itself has not been read."},
    ],
}
out = ROOT / "web" / "data" / "study.json"
out.write_text(json.dumps(DATA, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
print("wrote", out)
