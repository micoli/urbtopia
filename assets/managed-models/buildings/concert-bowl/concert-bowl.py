import math
import sys
from pathlib import Path

import bpy

OUTPUT = Path(sys.argv[sys.argv.index("--") + 1]) if "--" in sys.argv else Path(__file__).parent
COLORS = {
    "concrete": (0.48, 0.48, 0.43, 1),
    "shell": (0.87, 0.88, 0.84, 1),
    "rib": (0.71, 0.75, 0.76, 1),
    "stage": (0.043, 0.052, 0.067, 1),
    "seats": (0.07, 0.14, 0.25, 1),
    "soil": (0.34, 0.25, 0.16, 1),
}


def box(name, center, size, material):
    bpy.ops.mesh.primitive_cube_add(size=1, location=center)
    obj = bpy.context.object
    obj.name = name
    obj.dimensions = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    obj.data.materials.append(bpy.data.materials[material])


def ribbon(name, curve, lower, upper, material, segments=22):
    vertices = []
    for index in range(segments + 1):
        fraction = index / segments
        vertices.extend([curve(fraction, lower), curve(fraction, upper)])
    faces = [(i, i + 2, i + 3, i + 1) for i in range(0, 2 * segments, 2)]
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(vertices, [], faces)
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    mesh.materials.append(bpy.data.materials[material])
    solid = obj.modifiers.new("Thickness", "SOLIDIFY")
    solid.thickness = 0.023
    solid.offset = -1
    return obj


def arch(name, y, radius, height, width, material):
    def curve(fraction, inset):
        angle = math.pi * fraction
        return ((radius - inset) * math.cos(angle), y, 0.20 + (height - inset) * math.sin(angle))

    ribbon(name, curve, 0, width, material)


def seating_band(name, radius, depth, start, sweep, bottom, top, material):
    vertices = []
    segments = 8
    for index in range(segments + 1):
        angle = start + sweep * index / segments
        for distance, height in ((radius, top), (radius + depth, top), (radius + depth, bottom), (radius, bottom)):
            vertices.append((distance * math.sin(angle), 0.36 - distance * math.cos(angle), height))
    faces = [(3, 2, 1, 0), tuple(4 * segments + i for i in range(4))]
    for index in range(segments):
        for side in range(4):
            left = 4 * index + side
            right = 4 * index + (side + 1) % 4
            faces.append((left, right, right + 4, left + 4))
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(vertices, [], faces)
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    mesh.materials.append(bpy.data.materials[material])


def seating():
    for row in range(13):
        radius = 0.54 + row * 0.100
        top = 0.11 + row * 0.025 + (row // 5) * 0.035
        seating_band("Seating terrace", radius, 0.10, -0.80, 1.60, 0.09, top, "concrete")
        if row in (4, 9):
            continue
        for section in range(5):
            start = -0.80 + section * 0.32 + 0.025
            seating_band("Blue bench", radius + 0.031, 0.055, start, 0.27, top, top + 0.020, "seats")


def build(model, phase):
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)
    box("Foundation slab", (0, 0, 0.045), (3, 3, 0.09), "soil" if phase == 0 else "concrete")
    if phase >= 1:
        box("Stage", (0, 0.77, 0.14), (2.12, 1.08, 0.12), "stage")
        for side in (-1, 1):
            box("Wing foundation", (side * 1.24, 0.72, 0.15), (0.36, 0.67, 0.14), "concrete")
    if phase >= 2:
        for index in range(7):
            arch("Acoustic shell", 0.39 + index * 0.125, 1.08 - index * 0.124, 1.25 - index * 0.127, 0.13, "shell" if index == 0 else "rib")
        for index in range(6):
            def curve(fraction, depth):
                angle = math.pi * fraction
                radius = 0.99 - depth * 0.124
                height = 1.17 - depth * 0.127
                return (radius * math.cos(angle), 0.39 + depth * 0.125, 0.20 + height * math.sin(angle))

            ribbon("Shell vault", curve, index, index + 1, "shell")
        box("Stage backdrop", (0, 1.24, 0.44), (0.67, 0.10, 0.54), "stage")
        for side in (-1, 1):
            box("Stage wing", (side * 1.24, 0.72, 0.33), (0.39, 0.66, 0.40), "shell")
            box("Wing display", (side * 1.24, 0.379, 0.39), (0.28, 0.035, 0.19), "stage")
    if phase == 3:
        seating()
    folder = OUTPUT.parent / model if OUTPUT.name == "concert-bowl" else OUTPUT
    bpy.ops.wm.save_as_mainfile(filepath=str(folder / f"{model}.blend"))
    bpy.ops.export_scene.gltf(filepath=str(folder / f"{model}.glb"), export_format="GLB")


for name, color in COLORS.items():
    material = bpy.data.materials.new(name)
    material.diffuse_color = color
    material.use_nodes = True
    material.node_tree.nodes.get("Principled BSDF").inputs["Base Color"].default_value = color

for model, phase in (("concert-bowl-site", 0), ("concert-bowl-foundations", 1), ("concert-bowl-shell", 2), ("concert-bowl", 3)):
    build(model, phase)
