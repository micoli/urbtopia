from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[4]
sys.path.insert(0, str(ROOT / ".claude/skills/create-building-model/scripts"))
import building_lib  # noqa: E402

OUT = Path(__file__).resolve().parent
SPEC = {"id": "football-stadium-foundations", "style": "urbtopia", "footprint": (12, 9), "phase": "foundations"}
building_lib.build_football_stadium(SPEC, str(OUT))
