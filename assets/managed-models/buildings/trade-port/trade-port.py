"""Build the four 4 × 3 trade port models. Pass the lpm scripts directory after --."""
from pathlib import Path
import sys

import bpy

sys.path.insert(0, sys.argv[sys.argv.index("--") + 1])
import lpm

PALETTE = lpm.Palette([
    ("soil", "#AA825C", 0, 0.9),
    ("concrete", "#AAA8A2", 0, 0.85),
    ("asphalt", "#555A62", 0, 0.9),
    ("cream", "#EBDEC4", 0, 0.8),
    ("navy", "#23485D", 0, 0.6),
    ("teal", "#387782", 0, 0.62),
    ("red", "#AE523E", 0, 0.65),
    ("yellow", "#F8B54D", 0, 0.62),
    ("glass", "#92CFD5", 0, 0.28),
])
HERE = Path(__file__).resolve().parent


def block(parts, name, size, at, color):
    parts.append(lpm.box(name, size, at=at, color=PALETTE[color]))


def marked_site(parts):
    block(parts, "Cleared ground", (4, 3, 0.03), (0, 0, 0), "soil")
    for x in (-1.8, -0.9, 0, 0.9, 1.8):
        block(parts, "Survey stake", (0.055, 0.055, 0.23), (x, -1.35, 0.025), "yellow")
        block(parts, "Quay set-out line", (0.34, 0.034, 0.014), (x, -0.79, 0.025), "cream")
    for y in (0.05, 0.9):
        for x in (-1.78, 1.78):
            block(parts, "Site barrier", (0.045, 0.58, 0.19), (x, y, 0.03), "yellow")


def quay(parts):
    block(parts, "Quay slab", (4, 2.89, 0.09), (0, 0.055, 0), "concrete")
    block(parts, "Freight yard", (3.84, 2.53, 0.018), (0, 0.16, 0.085), "asphalt")
    block(parts, "Quay edge", (4, 0.12, 0.12), (0, -1.44, 0), "cream")
    for x in (-1.70, -0.88, 0, 0.88, 1.70):
        block(parts, "Mooring bollard", (0.1, 0.09, 0.14), (x, -1.3, 0.09), "navy")
        block(parts, "Painted line", (0.56, 0.035, 0.008), (x, -1.1, 0.098), "yellow")


def warehouses(parts):
    for x, color in [(-1.17, "teal"), (1.17, "red")]:
        block(parts, "Warehouse walls", (1.32, 0.93, 0.57), (x, 0.66, 0.095), "cream")
        block(parts, "Warehouse roof", (1.42, 1.02, 0.14), (x, 0.66, 0.65), color)
        block(parts, "Raised roof monitor", (1.1, 0.34, 0.11), (x, 0.66, 0.78), "navy")
        block(parts, "Clerestory", (1.02, 0.018, 0.062), (x, 0.83, 0.797), "glass")
        for dx in (-0.31, 0.31):
            for y in (0.19, 1.13):
                block(parts, "Loading door", (0.36, 0.026, 0.39), (x + dx, y, 0.106), "navy")
                block(parts, "Door lintel", (0.39, 0.032, 0.044), (x + dx, y, 0.49), color)


def loading_equipment(parts):
    for x in (-1.38, 1.38):
        for dx in (-0.26, 0.26):
            block(parts, "Crane leg", (0.08, 0.105, 1.18), (x + dx, -0.63, 0.1), "yellow")
            block(parts, "Crane footing", (0.17, 0.22, 0.09), (x + dx, -0.63, 0.1), "navy")
        block(parts, "Crane bridge", (0.64, 0.13, 0.15), (x, -0.63, 1.22), "yellow")
        block(parts, "Crane boom", (0.115, 1.04, 0.105), (x, -0.88, 1.34), "yellow")
        block(parts, "Operator cab", (0.19, 0.22, 0.18), (x + 0.11, -0.69, 1.07), "teal")
        block(parts, "Cab window", (0.16, 0.035, 0.097), (x + 0.11, -0.80, 1.12), "glass")
        block(parts, "Hoist cable", (0.024, 0.024, 0.36), (x, -1.31, 1.02), "navy")
        block(parts, "Spreader", (0.27, 0.08, 0.04), (x, -1.31, 0.99), "red")
    for x, y, color in [(-0.42, -0.36, "red"), (0.05, -0.36, "teal"), (0.5, -0.36, "yellow"), (0.5, 0.13, "red")]:
        block(parts, "Freight container", (0.34, 0.6, 0.22), (x, y, 0.099), color)
        for dy in (-0.19, -0.06, 0.06, 0.19):
            block(parts, "Container rib", (0.35, 0.022, 0.216), (x, y + dy, 0.101), color)


for suffix, builders in [
    ("-site", [marked_site]),
    ("-quay", [quay]),
    ("-warehouses", [quay, warehouses]),
    ("", [quay, warehouses, loading_equipment]),
]:
    lpm.reset()
    parts = []
    for builder in builders:
        builder(parts)
    name = "trade-port" + suffix
    model = lpm.finish(name, parts, PALETTE, budget=1200)
    output = HERE.parent / name
    output.mkdir(exist_ok=True)
    stem = output / name
    bpy.ops.file.pack_all()
    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.wm.save_as_mainfile(filepath=str(stem.with_suffix(".blend")))
    model.select_set(True)
    bpy.ops.export_scene.gltf(filepath=str(stem.with_suffix(".glb")), export_format="GLB", use_selection=True)
