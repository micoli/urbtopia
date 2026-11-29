import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
from model_lib import export_all, lpm  # noqa: E402
from venue_lib import block, disc  # noqa: E402

P = lpm.Palette([
    ("steel", "#c3c9d4", 0.5, 0.4), ("steel_dark", "#8a92a3", 0.5, 0.4), ("iron", "#4a4f5e", 0.4, 0.5), ("black", "#22242c", 0.0, 0.7),
    ("brass", "#d4a83a", 0.6, 0.35), ("copper", "#c97a3c", 0.6, 0.35), ("red", "#e04848", 0.0, 0.7), ("green", "#5aae4a", 0.0, 0.7),
    ("yellow", "#f4c430", 0.0, 0.7), ("white", "#f6f2ea", 0.0, 0.9), ("paper", "#ece3c8", 0.0, 0.9), ("glass", "#cfeefa", 0.0, 0.2),
    ("tube_blue", "#8fc4e8", 0.0, 0.2), ("tube_blue_dark", "#4f86b8", 0.2, 0.4), ("wood", "#a9774a", 0.0, 0.8), ("wood_dark", "#7c5232", 0.0, 0.8),
    ("leather", "#3c5a4a", 0.0, 0.8), ("kraft", "#c9a26b", 0.0, 0.9), ("ink", "#2a3f8f", 0.0, 0.6),
])

# Height of the axis of a pneumatic tube, and of the axis of the Drive: the Desk takes the Arrival tube in and gives the Return tube out at TUBE_Z.
TUBE_Z = 0.78
DRIVE_Z = 0.34
TUBE_RADIUS = 0.055


def sideways(ob, x=0.0, y=0.0, z=0.0):
    """Lay a part built upright along Z down along +x, then move it."""
    lpm.rotate(ob, 90, axis="Y")
    lpm.move(ob, x, y, z)
    return ob


def lengthwise(ob, x=0.0, y=0.0, z=0.0):
    """Lay a part built upright along Z down along +y, then move it."""
    lpm.rotate(ob, -90, axis="X")
    lpm.move(ob, x, y, z)
    return ob


def tube_run(name, x0, x1, tube, ring, y=0.0):
    """A pneumatic tube along x from x0 to x1 at TUBE_Z: a glass pipe with two collars."""
    low, high = min(x0, x1), max(x0, x1)
    return [sideways(disc(f"{name}_pipe", TUBE_RADIUS, high - low, (0, 0, 0), P[tube], 10), x=low, y=y, z=TUBE_Z),
            sideways(disc(f"{name}_collar_a", TUBE_RADIUS + 0.012, 0.03, (0, 0, 0), P[ring], 10), x=low, y=y, z=TUBE_Z),
            sideways(disc(f"{name}_collar_b", TUBE_RADIUS + 0.012, 0.03, (0, 0, 0), P[ring], 10), x=high - 0.03, y=y, z=TUBE_Z)]


def desk(rng):
    """Desk that a Tax agent works at, on a Line along x: the Files come in from the left through an Arrival tube (blue glass, steel collars) into an inbox, and leave
    to the right through a Return tube (brass) from an outbox. The agent sits at the front (-y), on the side of the drawers, and the press and the Drive are on the opposite side, at the back.
    A wooden desk with two drawer pedestals; the shaft stub at the back, on the side of the press, brings the Drive in through a gearbox and a column to the press (the pulley and the press head are the moving parts)."""
    parts = [block("pedestal_l", -0.36, -0.12, -0.3, 0.3, 0.0, 0.4, P["wood_dark"]), block("pedestal_r", 0.12, 0.36, -0.3, 0.3, 0.0, 0.4, P["wood_dark"]),
             block("modesty", -0.12, 0.12, 0.26, 0.3, 0.1, 0.4, P["wood_dark"]),
             block("top", -0.4, 0.4, -0.34, 0.34, 0.4, 0.44, P["wood"]),
             block("blotter", -0.3, 0.3, -0.12, 0.1, 0.44, 0.45, P["leather"])]
    for k, z in enumerate((0.07, 0.2, 0.32)):
        parts += [block(f"drawer_l{k}", -0.34, -0.14, -0.305, -0.3, z, z + 0.1, P["wood"]), block(f"handle_l{k}", -0.27, -0.21, -0.32, -0.305, z + 0.04, z + 0.06, P["brass"]),
                  block(f"drawer_r{k}", 0.14, 0.34, -0.305, -0.3, z, z + 0.1, P["wood"]), block(f"handle_r{k}", 0.21, 0.27, -0.32, -0.305, z + 0.04, z + 0.06, P["brass"])]
    parts += [block("inbox_body", -0.4, -0.2, -0.09, 0.09, 0.44, 0.62, P["steel"]), block("inbox_front", -0.4, -0.2, -0.095, -0.09, 0.44, 0.62, P["steel_dark"]),
              block("inbox_funnel", -0.4, -0.2, -0.09, 0.09, 0.62, 0.68, P["steel_dark"]), block("inbox_mouth", -0.44, -0.36, -0.065, 0.065, 0.68, TUBE_Z + 0.06, P["steel"]),
              block("inbox_plate", -0.36, -0.24, -0.096, -0.095, 0.5, 0.58, P["brass"])]
    parts += tube_run("in", -0.5, -0.4, "tube_blue", "tube_blue_dark")
    parts += [block("outbox_body", 0.2, 0.4, -0.09, 0.09, 0.44, 0.6, P["steel"]), block("outbox_slot", 0.2, 0.205, -0.06, 0.06, 0.5, 0.56, P["black"]),
              block("outbox_mouth", 0.36, 0.44, -0.05, 0.05, 0.6, TUBE_Z + 0.05, P["steel"])]
    parts += tube_run("out", 0.4, 0.5, "brass", "copper")
    parts += [block("press_base", -0.12, 0.12, 0.14, 0.32, 0.44, 0.5, P["iron"]), block("press_pad", -0.08, 0.08, 0.18, 0.28, 0.5, 0.515, P["ink"]),
              block("press_post_l", -0.12, -0.09, 0.28, 0.32, 0.5, 0.82, P["iron"]), block("press_post_r", 0.09, 0.12, 0.28, 0.32, 0.5, 0.82, P["iron"]),
              block("press_beam", -0.12, 0.12, 0.16, 0.32, 0.82, 0.88, P["iron"]), block("press_cap", -0.11, 0.11, 0.17, 0.31, 0.88, 0.91, P["steel_dark"])]
    parts += [block("file_stack", -0.26, -0.12, -0.28, -0.14, 0.45, 0.5, P["paper"]), block("file_stack_top", -0.25, -0.13, -0.27, -0.15, 0.5, 0.52, P["white"]),
              block("lamp_base", 0.26, 0.34, 0.2, 0.28, 0.44, 0.46, P["brass"]), block("lamp_stem", 0.29, 0.31, 0.23, 0.25, 0.46, 0.66, P["brass"]),
              block("lamp_shade", 0.23, 0.37, 0.17, 0.31, 0.66, 0.72, P["green"])]
    parts += [block("gearbox", -0.08, 0.08, 0.34, 0.4, 0.24, 0.4, P["iron"]), block("gear_post", -0.02, 0.02, 0.36, 0.4, 0.0, 0.24, P["iron"]),
              block("drive_column", -0.02, 0.02, 0.33, 0.37, 0.4, 0.5, P["steel_dark"]),
              lengthwise(disc("stub", 0.04, 0.12, (0, 0, 0), P["steel"], 6), x=0.0, y=0.4, z=DRIVE_Z)]
    pulley = [lengthwise(disc("pulley", 0.1, 0.04, (0, 0, 0), P["brass"], 10), x=0.0, y=0.46, z=DRIVE_Z),
              lengthwise(disc("pulley_hub", 0.05, 0.08, (0, 0, 0), P["steel_dark"], 8), x=0.0, y=0.44, z=DRIVE_Z),
              block("pulley_spoke", -0.09, 0.09, 0.46, 0.5, DRIVE_Z - 0.015, DRIVE_Z + 0.015, P["black"])]
    head = [block("press_rod", -0.03, 0.03, 0.22, 0.25, 0.7, 0.82, P["steel"]), block("press_head", -0.07, 0.07, 0.17, 0.29, 0.6, 0.7, P["steel_dark"]),
            block("press_stamp", -0.05, 0.05, 0.19, 0.27, 0.585, 0.6, P["red"]), block("press_knob", -0.03, 0.03, 0.22, 0.26, 0.82, 0.86, P["red"])]
    return parts, {"spin-y": (pulley, (0.0, 0.48, DRIVE_Z)), "slide-up": (head, (0, 0, 0))}


def tube_run_y(name, y0, y1, tube, ring, x=0.0):
    """A pneumatic tube along y from y0 to y1 at TUBE_Z: a glass pipe with two collars."""
    low, high = min(y0, y1), max(y0, y1)
    return [lengthwise(disc(f"{name}_pipe", TUBE_RADIUS, high - low, (0, 0, 0), P[tube], 10), x=x, y=low, z=TUBE_Z),
            lengthwise(disc(f"{name}_collar_a", TUBE_RADIUS + 0.012, 0.03, (0, 0, 0), P[ring], 10), x=x, y=low, z=TUBE_Z),
            lengthwise(disc(f"{name}_collar_b", TUBE_RADIUS + 0.012, 0.03, (0, 0, 0), P[ring], 10), x=x, y=high - 0.03, z=TUBE_Z)]


def intake_desk(rng):
    """Intake desk standing against the back wall of the room, on the tile along it (its back on the back edge of the tile, y 0.5, its face toward -y): a launcher that takes
    the Files from an in-tray and shoots them in capsules into the Arrival tube, with a rack of capsules beside it. The tube leaves the front of the launcher at TUBE_Z and runs
    to the front edge of the tile, where the first Arrival tube begins. The shaft stub that brings the Drive in sticks out of the right side of the launcher, in plain sight."""
    parts = [block("launcher_plinth", -0.2, 0.38, 0.06, 0.5, 0.0, 0.06, P["iron"]), block("launcher_body", -0.16, 0.34, 0.1, 0.46, 0.06, 0.92, P["steel"]),
             block("launcher_band_low", -0.17, 0.35, 0.09, 0.47, 0.06, 0.12, P["steel_dark"]), block("launcher_band", -0.17, 0.35, 0.09, 0.47, 0.42, 0.46, P["steel_dark"]),
             block("launcher_top", -0.17, 0.35, 0.09, 0.47, 0.92, 0.96, P["steel_dark"]), block("launcher_plate", -0.1, 0.28, 0.095, 0.1, 0.2, 0.36, P["brass"]),
             block("launcher_dial", 0.0, 0.16, 0.09, 0.095, 0.74, 0.88, P["white"]), block("launcher_needle", 0.07, 0.09, 0.085, 0.09, 0.76, 0.86, P["red"]),
             block("mouth", 0.05, 0.15, -0.0, 0.1, TUBE_Z - 0.07, TUBE_Z + 0.07, P["steel_dark"]),
             block("tray_floor", -0.14, 0.04, 0.14, 0.4, 0.96, 0.98, P["steel_dark"]), block("tray_back", -0.14, 0.04, 0.4, 0.42, 0.96, 1.04, P["steel"]),
             block("tray_l", -0.14, -0.12, 0.14, 0.4, 0.96, 1.04, P["steel"]), block("tray_r", 0.02, 0.04, 0.14, 0.4, 0.96, 1.04, P["steel"]),
             block("tray_files", -0.11, 0.01, 0.18, 0.36, 0.98, 1.02, P["paper"]), block("tray_files_top", -0.1, 0.0, 0.19, 0.35, 1.02, 1.03, P["white"])]
    parts += [block("rack_shelf", -0.4, -0.22, 0.28, 0.48, 0.44, 0.48, P["iron"])]
    for k, (x, y) in enumerate(((-0.38, 0.3), (-0.24, 0.3), (-0.38, 0.46), (-0.24, 0.46))):
        parts.append(block(f"rack_leg{k}", x - 0.015, x + 0.015, y - 0.015, y + 0.015, 0.0, 0.44, P["iron"]))
    for k, y in enumerate((0.33, 0.43)):
        parts += [block(f"capsule{k}", -0.37, -0.25, y - 0.035, y + 0.035, 0.48, 0.56, P["tube_blue_dark"]), block(f"capsule_cap{k}", -0.37, -0.25, y - 0.035, y + 0.035, 0.56, 0.58, P["brass"])]
    parts += tube_run_y("out", -0.5, 0.0, "tube_blue", "tube_blue_dark", x=0.1)
    parts += [block("gearbox", 0.34, 0.4, 0.14, 0.3, 0.26, 0.42, P["iron"]),
              sideways(disc("stub", 0.04, 0.12, (0, 0, 0), P["steel"], 6), x=0.34, y=0.22, z=DRIVE_Z)]
    pulley = [sideways(disc("pulley", 0.1, 0.04, (0, 0, 0), P["brass"], 10), x=0.4, y=0.22, z=DRIVE_Z),
              sideways(disc("pulley_hub", 0.05, 0.08, (0, 0, 0), P["steel_dark"], 8), x=0.38, y=0.22, z=DRIVE_Z),
              block("pulley_spoke", 0.4, 0.44, 0.13, 0.31, DRIVE_Z - 0.015, DRIVE_Z + 0.015, P["black"])]
    plunger = [block("plunger_rod", 0.2, 0.26, 0.26, 0.32, 0.96, 1.08, P["steel_dark"]), block("plunger_plate", 0.15, 0.31, 0.2, 0.38, 1.08, 1.12, P["steel"]),
               block("plunger_knob", 0.2, 0.26, 0.26, 0.32, 1.12, 1.18, P["red"])]
    return parts, {"spin-x": (pulley, (0.4, 0.22, DRIVE_Z)), "slide-up": (plunger, (0, 0, 0))}


def archive(rng):
    """Archive standing against the back wall of the room, on the tile along it (its back on the back edge of the tile, y 0.5, its face toward -y): the Return tube comes in
    from the room at TUBE_Z and ends in a catch bin on a shelf, in front of a tall bank of filing drawers where the Files are kept. A green lamp on top lights when the Line is
    Linked. It needs no Drive."""
    parts = [block("plinth", -0.42, 0.42, 0.12, 0.5, 0.0, 0.05, P["iron"]), block("cabinet", -0.4, 0.4, 0.14, 0.5, 0.05, 0.95, P["steel_dark"]),
             block("cabinet_top", -0.42, 0.42, 0.12, 0.5, 0.95, 0.99, P["steel"])]
    for column, x in enumerate((-0.27, 0.0, 0.27)):
        for row in range(4):
            z = 0.09 + row * 0.215
            parts += [block(f"drawer{column}{row}", x - 0.12, x + 0.12, 0.125, 0.14, z, z + 0.19, P["steel"]), block(f"handle{column}{row}", x - 0.05, x + 0.05, 0.11, 0.125, z + 0.04, z + 0.06, P["iron"]),
                      block(f"label{column}{row}", x - 0.045, x + 0.045, 0.118, 0.125, z + 0.12, z + 0.17, P["brass"])]
    parts += [block("shelf", -0.18, 0.18, -0.04, 0.14, 0.52, 0.56, P["iron"]),
              block("bin", -0.14, 0.14, -0.02, 0.14, 0.56, 0.86, P["steel"]), block("bin_band", -0.15, 0.15, -0.03, 0.14, 0.56, 0.6, P["steel_dark"]),
              block("bin_window", -0.1, 0.1, -0.025, -0.02, 0.64, 0.8, P["glass"]), block("bin_files", -0.09, 0.09, -0.02, 0.0, 0.58, 0.7, P["paper"]),
              block("bin_top", -0.15, 0.15, -0.03, 0.14, 0.86, 0.9, P["steel_dark"]),
              block("mouth", -0.065, 0.065, -0.07, -0.02, TUBE_Z - 0.07, TUBE_Z + 0.07, P["steel_dark"])]
    parts += tube_run_y("in", -0.5, -0.07, "brass", "copper")
    parts += [block("box_a", -0.36, -0.12, 0.2, 0.44, 0.99, 1.1, P["paper"]), block("box_a_lid", -0.37, -0.11, 0.19, 0.45, 1.1, 1.13, P["kraft"]),
              block("box_b", 0.1, 0.34, 0.24, 0.44, 0.99, 1.07, P["kraft"]), block("box_b_lid", 0.09, 0.35, 0.23, 0.45, 1.07, 1.1, P["paper"]),
              block("lamp_stem", 0.3, 0.34, 0.14, 0.18, 0.99, 1.03, P["steel_dark"]), block("lamp", 0.29, 0.35, 0.13, 0.19, 1.03, 1.1, P["green"])]
    return parts


def tube_arrow(name, x, y, turn=0):
    """A flat yellow arrow on top of a tube that points toward -y (turn 0), toward +x (turn 90), toward -x (turn -90) or toward +y (turn 180)."""
    z = TUBE_Z + TUBE_RADIUS
    head = lpm.prism(f"{name}_head", 3, 0.06, 0.004, at=(0, 0, z), color=P["yellow"])
    lpm.rotate(head, 30 + turn, axis="Z")
    lpm.move(head, x, y, 0)
    tail_x, tail_y = {0: (0.015, 0.045), 180: (0.015, 0.045), 90: (0.045, 0.015), -90: (0.045, 0.015)}[turn]
    shift_x = {90: -0.06, -90: 0.06}.get(turn, 0.0)
    shift_y = {0: 0.06, 180: -0.06}.get(turn, 0.0)
    return [head, block(f"{name}_tail", x + shift_x - tail_x, x + shift_x + tail_x, y + shift_y - tail_y, y + shift_y + tail_y, z, z + 0.004, P["yellow"])]


def tube_pipe(name, x0, y0, x1, y1, tube, ring):
    """A pipe from one point to another along x or along y, with a collar at each end."""
    if y0 == y1:
        low, high = min(x0, x1), max(x0, x1)
        return [sideways(disc(f"{name}_pipe", TUBE_RADIUS, high - low, (0, 0, 0), P[tube], 10), x=low, y=y0, z=TUBE_Z),
                sideways(disc(f"{name}_collar_a", TUBE_RADIUS + 0.012, 0.03, (0, 0, 0), P[ring], 10), x=low, y=y0, z=TUBE_Z),
                sideways(disc(f"{name}_collar_b", TUBE_RADIUS + 0.012, 0.03, (0, 0, 0), P[ring], 10), x=high - 0.03, y=y0, z=TUBE_Z)]
    return tube_run_y(name, y0, y1, tube, ring, x=x0)


def tube_joint(name, ring):
    """The knuckle where pipes meet: a dark cube with a collar band."""
    r = TUBE_RADIUS + 0.025
    return [block(f"{name}_joint", -r, r, -r, r, TUBE_Z - r, TUBE_Z + r, P["steel_dark"]), block(f"{name}_joint_band", -r - 0.008, r + 0.008, -r - 0.008, r + 0.008, TUBE_Z - 0.012, TUBE_Z + 0.012, P[ring])]


def tube_model(shape, tube, ring):
    """A piece of pneumatic tube on its tile, at TUBE_Z. The Files travel from the back (+y) toward the front (-y) in a straight tube, turn to +x (left) or -x (right)
    in an elbow, join from both sides into the front in a tee, split from the back into both sides in a split, and go on to the front and to both sides in a cross."""
    def build(rng):
        if shape == "straight":
            return tube_pipe("p", 0, -0.5, 0, 0.5, tube, ring) + [block("band", -TUBE_RADIUS - 0.008, TUBE_RADIUS + 0.008, -0.015, 0.015, TUBE_Z - TUBE_RADIUS - 0.008, TUBE_Z + TUBE_RADIUS + 0.008, P[ring])] + tube_arrow("arrow", 0.0, 0.0)
        if shape in ("elbow-left", "elbow-right"):
            side = 1 if shape == "elbow-left" else -1
            return (tube_pipe("in", 0, 0.0, 0, 0.5, tube, ring) + tube_pipe("out", 0.0, 0.0, 0.5 * side, 0.0, tube, ring) + tube_joint("j", ring)
                    + tube_arrow("arrow_in", 0.0, 0.3) + tube_arrow("arrow_out", 0.3 * side, 0.0, 90 * side))
        if shape == "tee":
            return (tube_pipe("l", -0.5, 0.0, 0.0, 0.0, tube, ring) + tube_pipe("r", 0.0, 0.0, 0.5, 0.0, tube, ring) + tube_pipe("out", 0, -0.5, 0, 0.0, tube, ring) + tube_joint("j", ring)
                    + tube_arrow("arrow_l", -0.3, 0.0, 90) + tube_arrow("arrow_r", 0.3, 0.0, -90) + tube_arrow("arrow_out", 0.0, -0.3))
        if shape == "split":
            return (tube_pipe("l", -0.5, 0.0, 0.0, 0.0, tube, ring) + tube_pipe("r", 0.0, 0.0, 0.5, 0.0, tube, ring) + tube_pipe("in", 0, 0.0, 0, 0.5, tube, ring) + tube_joint("j", ring)
                    + [block("blade", -0.012, 0.012, -0.05, 0.0, TUBE_Z + 0.02, TUBE_Z + 0.07, P["yellow"])]
                    + tube_arrow("arrow_l", -0.3, 0.0, -90) + tube_arrow("arrow_r", 0.3, 0.0, 90) + tube_arrow("arrow_in", 0.0, 0.3))
        return (tube_pipe("l", -0.5, 0.0, 0.0, 0.0, tube, ring) + tube_pipe("r", 0.0, 0.0, 0.5, 0.0, tube, ring) + tube_pipe("in", 0, 0.0, 0, 0.5, tube, ring)
                + tube_pipe("out", 0, -0.5, 0, 0.0, tube, ring) + tube_joint("j", ring)
                + tube_arrow("arrow_l", -0.3, 0.0, -90) + tube_arrow("arrow_r", 0.3, 0.0, 90) + tube_arrow("arrow_front", 0.0, -0.3) + tube_arrow("arrow_in", 0.0, 0.3))
    return build


TUBE_SHAPES = ("straight", "elbow-left", "elbow-right", "tee", "split", "cross")
TUBES = {f"{kind}-tube-{shape}": tube_model(shape, tube, ring) for kind, tube, ring in (("arrival", "tube_blue", "tube_blue_dark"), ("return", "brass", "copper")) for shape in TUBE_SHAPES}


if __name__ == "__main__":
    models = {
        "desk": desk,
        "intake-desk": intake_desk,
        "archive": archive,
        **TUBES,
    }
    export_all(models, P, 1500, HERE, center=False, ground=False)
