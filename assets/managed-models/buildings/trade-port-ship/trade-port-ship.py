"""Build the container ship moored in front of a trade port crane, centred on its own origin, bow towards +x."""
from pathlib import Path
import sys

import bpy

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parents[3] / "tools" / "blender"))
import lpm

PALETTE = lpm.Palette([
    ("concrete", "#AAA8A2", 0, 0.85),
    ("cream", "#EBDEC4", 0, 0.8),
    ("navy", "#23485D", 0, 0.6),
    ("teal", "#387782", 0, 0.62),
    ("red", "#AE523E", 0, 0.65),
    ("yellow", "#F8B54D", 0, 0.62),
    ("glass", "#92CFD5", 0, 0.28),
])
DECK = 0.14
CONTAINER_HEIGHT = 0.085


def block(parts, name, size, at, color):
    parts.append(lpm.box(name, size, at=at, color=PALETTE[color]))


def hull(parts):
    block(parts, "Hull", (1.2, 0.44, DECK), (-0.15, 0, 0), "navy")
    block(parts, "Bow", (0.3, 0.3, DECK), (0.6, 0, 0), "navy")
    block(parts, "Waterline stripe", (1.2, 0.446, 0.03), (-0.15, 0, 0), "red")
    block(parts, "Deck", (1.2, 0.4, 0.01), (-0.15, 0, DECK), "concrete")


def superstructure(parts):
    block(parts, "Deckhouse", (0.22, 0.38, 0.2), (-0.58, 0, DECK), "cream")
    block(parts, "Bridge", (0.16, 0.4, 0.08), (-0.58, 0, 0.34), "cream")
    block(parts, "Bridge windows", (0.012, 0.34, 0.04), (-0.495, 0, 0.36), "glass")
    block(parts, "Funnel", (0.08, 0.1, 0.1), (-0.64, 0, 0.42), "red")


def containers(parts):
    colors = ["red", "teal", "yellow", "cream", "teal", "red"]
    index = 0
    for x in (-0.33, -0.03, 0.27):
        for y in (-0.1, 0.1):
            for level in (0, 1):
                color = colors[(index + level) % len(colors)]
                block(parts, "Container", (0.27, 0.18, CONTAINER_HEIGHT), (x, y, DECK + 0.01 + level * CONTAINER_HEIGHT), color)
            index += 1


lpm.reset()
parts = []
for builder in (hull, superstructure, containers):
    builder(parts)
model = lpm.finish("trade-port-ship", parts, PALETTE, budget=1200)
stem = HERE / "trade-port-ship"
bpy.ops.file.pack_all()
bpy.context.preferences.filepaths.save_version = 0
bpy.ops.wm.save_as_mainfile(filepath=str(stem.with_suffix(".blend")))
model.select_set(True)
bpy.ops.export_scene.gltf(filepath=str(stem.with_suffix(".glb")), export_format="GLB", use_selection=True)
