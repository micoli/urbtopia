import os
import sys

REPO = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))))
sys.path.insert(0, os.path.join(REPO, ".claude/skills/create-building-model/scripts"))
import building_lib  # noqa: E402

SPEC = {
    "id": "tax-office-3x3-t5",
    "kind": "office",
    "style": "urbtopia",
    "footprint": (3, 2.76),
    "floors": 2,
    "roof": "flat",
    "window_sizes": "same",
    "colors": {"wall": "uwall", "roof": "uslab", "trim": "utrim", "accent": "uroof"},
    "wing": None,
    "features": [
        {"type": "colonnade", "columns": 4, "text": "TAX OFFICE", "width": 1.3},
        {"type": "raised_center", "ratio": 0.45},
        {"type": "roof_tubes", "count": 5},
        {"type": "flagpole"},
        {"type": "bushes"},
    ],
}

out_dir = os.path.dirname(os.path.abspath(__file__))
building_lib.build(SPEC, out_dir)
