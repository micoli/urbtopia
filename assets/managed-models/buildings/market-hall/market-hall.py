"""Build the four 3 × 2 Market hall models for Urbtopia. Pass the lpm scripts directory after --."""
from math import atan2, degrees, hypot
from pathlib import Path
import sys

import bpy

sys.path.insert(0, sys.argv[sys.argv.index("--") + 1])
import lpm

PALETTE = lpm.Palette([
    ("soil", "#AB7851", 0, 0.95),
    ("sand", "#D6AF78", 0, 0.95),
    ("concrete", "#B1ABB0", 0, 0.85),
    ("cream", "#F1DCC3", 0, 0.8),
    ("wood", "#805032", 0, 0.8),
    ("iron", "#384C50", 0, 0.55),
    ("copper", "#40796D", 0, 0.6),
    ("roof_light", "#5A9385", 0, 0.6),
    ("glass", "#9DD7D4", 0, 0.35),
    ("yellow", "#FBC457", 0, 0.8),
    ("red", "#B94A43", 0, 0.8),
    ("green", "#83A84C", 0, 0.8),
])

HERE = Path(__file__).resolve().parent
EAVE = 0.77
RIDGE = 1.23


def block(parts, name, size, at, color):
    parts.append(lpm.box(name, size, at=at, color=PALETTE[color]))


def sloped_beam(parts, name, x, start, end, width, thickness, color):
    dy, dz = end[0] - start[0], end[1] - start[1]
    beam = lpm.box(name, (width, hypot(dy, dz), thickness), at=(0, 0, -thickness / 2), color=PALETTE[color])
    lpm.rotate(beam, degrees(atan2(dz, dy)), "X")
    lpm.move(beam, x, (start[0] + end[0]) / 2, (start[1] + end[1]) / 2)
    parts.append(beam)


def marked_site(parts):
    block(parts, "Cleared ground", (3, 2, 0.025), (0, 0, 0), "soil")
    block(parts, "Excavation", (2.64, 1.61, 0.013), (0, 0, 0.021), "sand")
    for side in (-1, 1):
        for x in (-1.4, -0.92, 0.92, 1.4):
            block(parts, "Stake", (0.045, 0.045, 0.23), (x, side * 0.89, 0.022), "wood")
        for x in (-1.16, 1.16):
            block(parts, "Barrier", (0.48, 0.034, 0.06), (x, side * 0.89, 0.145), "yellow")
        block(parts, "Side rail", (0.034, 1.77, 0.045), (side * 1.4, 0, 0.135), "yellow")
    for x in (-0.42, 0.42):
        block(parts, "Set-out line", (0.018, 1.48, 0.008), (x, 0, 0.033), "cream")


def foundations(parts):
    block(parts, "Apron", (3, 2, 0.04), (0, 0, 0), "sand")
    block(parts, "Foundation slab", (2.82, 1.8, 0.078), (0, 0, 0.035), "concrete")
    for x in (-1.29, -0.43, 0.43, 1.29):
        for side in (-1, 1):
            block(parts, "Pier footing", (0.215, 0.22, 0.1), (x, side * 0.77, 0.105), "cream")


def frame(parts):
    for x in (-1.29, -0.43, 0.43, 1.29):
        for side in (-1, 1):
            block(parts, "Column", (0.082, 0.09, 0.61), (x, side * 0.77, 0.18), "iron")
            sloped_beam(parts, "Rafter", x, (side * 0.85, EAVE), (0, RIDGE), 0.07, 0.055, "iron")
            sloped_beam(parts, "Truss brace", x, (side * 0.48, EAVE), (0, RIDGE - 0.04), 0.045, 0.042, "iron")
        block(parts, "Tie beam", (0.067, 1.57, 0.056), (x, 0, EAVE - 0.028), "iron")
    for y, z in [(-0.74, 0.843), (-0.36, 1.05), (0, 1.206), (0.36, 1.05), (0.74, 0.843)]:
        block(parts, "Longitudinal purlin", (2.73, 0.036, 0.043), (0, y, z - 0.025), "wood")


def covered_hall(parts):
    for side in (-1, 1):
        for x, width, color in [(-1.03, 0.81, "copper"), (-0.52, 0.21, "glass"), (0, 0.83, "roof_light"), (0.52, 0.21, "glass"), (1.03, 0.81, "copper")]:
            sloped_beam(parts, "Roof panel", x, (side * 0.98, EAVE - 0.035), (0, RIDGE + 0.035), width, 0.041, color)
        block(parts, "Fascia", (2.96, 0.052, 0.075), (0, side * 0.975, EAVE - 0.085), "iron")
        for x in (-1.02, -0.61, -0.20, 0.20, 0.61, 1.02):
            index = round((x + 1.02) / 0.41)
            color = ("red", "yellow", "green")[index % 3]
            block(parts, "Market stall", (0.34, 0.29, 0.18), (x, side * 0.53, 0.112), "wood")
            block(parts, "Countertop", (0.37, 0.32, 0.038), (x, side * 0.53, 0.286), "cream")
            block(parts, "Counter display", (0.15, 0.13, 0.055), (x, side * 0.58, 0.322), color)
            block(parts, "Awning", (0.36, 0.31, 0.041), (x, side * 0.75, 0.525), color)
            block(parts, "Awning stripe", (0.075, 0.316, 0.017), (x, side * 0.75, 0.558), "cream")
    block(parts, "Ridge cap", (2.94, 0.081, 0.055), (0, 0, RIDGE + 0.015), "iron")
    for x in (-1.36, 1.36):
        block(parts, "Gable sign", (0.064, 0.47, 0.16), (x, 0, 0.84), "cream")
        block(parts, "Sign inset", (0.07, 0.30, 0.055), (x, 0, 0.895), "red")


for suffix, builders in [
    ("-site", [marked_site]),
    ("-foundations", [foundations]),
    ("-frame", [foundations, frame]),
    ("", [foundations, frame, covered_hall]),
]:
    lpm.reset()
    parts = []
    for builder in builders:
        builder(parts)
    name = "market-hall" + suffix
    model = lpm.finish(name, parts, PALETTE, budget=1800)
    output = HERE.parent / name
    output.mkdir(exist_ok=True)
    stem = output / name
    bpy.ops.file.pack_all()
    bpy.ops.wm.save_as_mainfile(filepath=str(stem.with_suffix(".blend")))
    bpy.context.view_layer.objects.active = model
    bpy.ops.export_scene.gltf(filepath=str(stem.with_suffix(".glb")), export_format="GLB", use_selection=True)
