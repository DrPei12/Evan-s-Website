#!/usr/bin/env python3
"""Author the original Atlas candidate hero scout from the traceable source.

The v2 vehicle deliberately uses a small set of continuous primary forms rather
than primitive kitbash. It follows the physics/visual separation principle seen
in high-quality interactive vehicle work without copying any third-party model,
topology, texture, animation, or source code.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import math
from pathlib import Path
import sys

import bpy


def parse_args() -> argparse.Namespace:
    argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    parser = argparse.ArgumentParser()
    parser.add_argument("--input", required=True)
    parser.add_argument("--blend-output", required=True)
    parser.add_argument("--glb-output", required=True)
    parser.add_argument("--manifest-output", required=True)
    parser.add_argument("--script-path", required=True)
    return parser.parse_args(argv)


def sha256(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def material(
    name: str,
    base: tuple[float, float, float, float],
    *,
    metallic: float,
    roughness: float,
    coat: float = 0.0,
    transmission: float = 0.0,
    emission: tuple[float, float, float, float] | None = None,
    emission_strength: float = 0.0,
) -> bpy.types.Material:
    result = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    result.use_nodes = True
    result.diffuse_color = base
    result.metallic = metallic
    result.roughness = roughness
    shader = result.node_tree.nodes.get("Principled BSDF")
    if shader is None:
        raise RuntimeError(f"{name} is missing Principled BSDF")
    shader.inputs["Base Color"].default_value = base
    shader.inputs["Metallic"].default_value = metallic
    shader.inputs["Roughness"].default_value = roughness
    shader.inputs["Coat Weight"].default_value = coat
    shader.inputs["Transmission Weight"].default_value = transmission
    if emission is not None:
        shader.inputs["Emission Color"].default_value = emission
        shader.inputs["Emission Strength"].default_value = emission_strength
    result["atlas_candidate_material"] = "hero-scout/v2"
    return result


def assign(obj: bpy.types.Object, source: bpy.types.Material) -> None:
    obj.data.materials.clear()
    obj.data.materials.append(source)


def parent(obj: bpy.types.Object, target: bpy.types.Object) -> bpy.types.Object:
    obj.parent = target
    return obj


def empty(
    name: str,
    location: tuple[float, float, float],
    target: bpy.types.Object,
) -> bpy.types.Object:
    obj = bpy.data.objects.new(name, None)
    obj.empty_display_type = "ARROWS"
    obj.empty_display_size = 0.36
    obj.location = location
    bpy.context.collection.objects.link(obj)
    return parent(obj, target)


def mesh_object(
    name: str,
    vertices: list[tuple[float, float, float]],
    faces: list[tuple[int, ...]],
    source: bpy.types.Material,
    target: bpy.types.Object,
    *,
    smooth: bool = True,
) -> bpy.types.Object:
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(vertices, [], faces)
    mesh.update(calc_edges=True)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    assign(obj, source)
    parent(obj, target)
    if smooth:
        for polygon in mesh.polygons:
            polygon.use_smooth = True
    return obj


def bevel(obj: bpy.types.Object, width: float, segments: int = 4) -> None:
    modifier = obj.modifiers.new("Atlas.FunctionalEdge", "BEVEL")
    modifier.width = width
    modifier.segments = segments
    modifier.limit_method = "ANGLE"
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.modifier_apply(modifier=modifier.name)
    obj.select_set(False)


def box(
    name: str,
    location: tuple[float, float, float],
    dimensions: tuple[float, float, float],
    source: bpy.types.Material,
    target: bpy.types.Object,
    *,
    rotation: tuple[float, float, float] = (0.0, 0.0, 0.0),
    edge: float = 0.06,
) -> bpy.types.Object:
    bpy.ops.mesh.primitive_cube_add(location=location, rotation=rotation)
    obj = bpy.context.object
    obj.name = name
    obj.data.name = name
    obj.dimensions = dimensions
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if edge > 0:
        bevel(obj, edge, 5)
    assign(obj, source)
    return parent(obj, target)


def prism_xz(
    name: str,
    center_y: float,
    points: list[tuple[float, float]],
    thickness: float,
    source: bpy.types.Material,
    target: bpy.types.Object,
) -> bpy.types.Object:
    vertices = [
        (x, center_y + side * thickness * 0.5, z)
        for side in (-1, 1)
        for x, z in points
    ]
    count = len(points)
    faces: list[tuple[int, ...]] = [
        tuple(reversed(range(count))),
        tuple(count + index for index in range(count)),
    ]
    for index in range(count):
        following = (index + 1) % count
        faces.append((index, following, following + count, index + count))
    obj = mesh_object(name, vertices, faces, source, target, smooth=False)
    bevel(obj, min(0.075, thickness * 0.32), 4)
    return obj


def prism_xy(
    name: str,
    points: list[tuple[float, float]],
    center_z: float,
    thickness: float,
    source: bpy.types.Material,
    target: bpy.types.Object,
) -> bpy.types.Object:
    vertices = [
        (x, y, center_z + side * thickness * 0.5)
        for side in (-1, 1)
        for x, y in points
    ]
    count = len(points)
    faces: list[tuple[int, ...]] = [
        tuple(reversed(range(count))),
        tuple(count + index for index in range(count)),
    ]
    for index in range(count):
        following = (index + 1) % count
        faces.append((index, following, following + count, index + count))
    obj = mesh_object(name, vertices, faces, source, target, smooth=False)
    bevel(obj, min(0.055, thickness * 0.4), 3)
    return obj


def cylinder(
    name: str,
    location: tuple[float, float, float],
    radius: float,
    depth: float,
    source: bpy.types.Material,
    target: bpy.types.Object,
    *,
    vertices: int = 48,
    scale: tuple[float, float, float] = (1.0, 1.0, 1.0),
) -> bpy.types.Object:
    bpy.ops.mesh.primitive_cylinder_add(
        vertices=vertices,
        radius=radius,
        depth=depth,
        end_fill_type="NGON",
        location=location,
        rotation=(0.0, math.pi / 2, 0.0),
    )
    obj = bpy.context.object
    obj.name = name
    obj.data.name = name
    obj.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    bevel(obj, min(0.08, max(0.018, depth * 0.1)), 3)
    assign(obj, source)
    for polygon in obj.data.polygons:
        polygon.use_smooth = True
    return parent(obj, target)


def torus(
    name: str,
    location: tuple[float, float, float],
    major_radius: float,
    minor_radius: float,
    source: bpy.types.Material,
    target: bpy.types.Object,
) -> bpy.types.Object:
    bpy.ops.mesh.primitive_torus_add(
        major_radius=major_radius,
        minor_radius=minor_radius,
        major_segments=56,
        minor_segments=12,
        location=location,
        rotation=(0.0, math.pi / 2, 0.0),
    )
    obj = bpy.context.object
    obj.name = name
    obj.data.name = name
    assign(obj, source)
    for polygon in obj.data.polygons:
        polygon.use_smooth = True
    return parent(obj, target)


def sphere(
    name: str,
    location: tuple[float, float, float],
    dimensions: tuple[float, float, float],
    source: bpy.types.Material,
    target: bpy.types.Object,
) -> bpy.types.Object:
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, location=location)
    obj = bpy.context.object
    obj.name = name
    obj.data.name = name
    obj.scale = dimensions
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    assign(obj, source)
    for polygon in obj.data.polygons:
        polygon.use_smooth = True
    return parent(obj, target)


def loft(
    name: str,
    profiles: list[tuple[float, float, float, float, float]],
    source: bpy.types.Material,
    target: bpy.types.Object,
    *,
    segments: int = 64,
) -> bpy.types.Object:
    vertices: list[tuple[float, float, float]] = []
    for x, center_y, center_z, radius_y, radius_z in profiles:
        for index in range(segments):
            angle = math.tau * index / segments
            vertices.append(
                (
                    x,
                    center_y + math.cos(angle) * radius_y,
                    center_z + math.sin(angle) * radius_z,
                )
            )
    faces: list[tuple[int, ...]] = []
    for ring in range(len(profiles) - 1):
        for index in range(segments):
            next_index = (index + 1) % segments
            current = ring * segments + index
            following = ring * segments + next_index
            next_ring = (ring + 1) * segments + index
            next_ring_following = (ring + 1) * segments + next_index
            faces.append((current, next_ring, next_ring_following, following))
    faces.append(tuple(reversed(range(segments))))
    last = (len(profiles) - 1) * segments
    faces.append(tuple(last + index for index in range(segments)))
    return mesh_object(name, vertices, faces, source, target)


def airfoil(
    name: str,
    side: int,
    source: bpy.types.Material,
    target: bpy.types.Object,
) -> bpy.types.Object:
    chord_sections = 13
    span_sections = 9
    vertices: list[tuple[float, float, float]] = []
    for surface in (1.0, -1.0):
        for span_index in range(span_sections):
            span = span_index / (span_sections - 1)
            y = side * (2.15 + span * 6.25)
            leading = 4.1 - span * 5.65
            trailing = -5.25 - span * 0.65
            for chord_index in range(chord_sections):
                chord = chord_index / (chord_sections - 1)
                x = leading + (trailing - leading) * chord
                camber = 0.18 * math.sin(math.pi * chord) * (1.0 - span * 0.35)
                thickness = (
                    0.12
                    + 0.38 * math.sin(math.pi * chord)
                ) * (1.0 - span * 0.48)
                z = camber + surface * thickness * 0.5
                vertices.append((x, y, z))
    faces: list[tuple[int, ...]] = []
    layer_size = chord_sections * span_sections
    for layer in range(2):
        base = layer * layer_size
        for span_index in range(span_sections - 1):
            for chord_index in range(chord_sections - 1):
                a = base + span_index * chord_sections + chord_index
                b = a + 1
                c = a + chord_sections + 1
                d = a + chord_sections
                faces.append((a, d, c, b) if layer == 0 else (a, b, c, d))
    for span_index in range(span_sections - 1):
        for chord_index in (0, chord_sections - 1):
            a = span_index * chord_sections + chord_index
            b = (span_index + 1) * chord_sections + chord_index
            faces.append((a, a + layer_size, b + layer_size, b))
    for span_index in (0, span_sections - 1):
        for chord_index in range(chord_sections - 1):
            a = span_index * chord_sections + chord_index
            b = a + 1
            faces.append((a, b, b + layer_size, a + layer_size))
    return mesh_object(name, vertices, faces, source, target)


def reset_to_traceable_root() -> bpy.types.Object:
    root = bpy.data.objects.get("Ship.Root")
    if root is None:
        raise RuntimeError("source ship is missing Ship.Root")
    for obj in list(bpy.context.scene.objects):
        if obj is root:
            continue
        bpy.data.objects.remove(obj, do_unlink=True)
    root.parent = None
    root.location = (0.0, 0.0, 0.0)
    root.rotation_euler = (0.0, 0.0, 0.0)
    root.scale = (1.0, 1.0, 1.0)
    for key in list(root.keys()):
        if key != "_RNA_UI":
            del root[key]
    return root


def author_vehicle(root: bpy.types.Object, materials: dict[str, bpy.types.Material]) -> None:
    hull_profiles = [
        (-8.7, 0.0, 0.0, 0.36, 0.36),
        (-8.2, 0.0, 0.0, 1.18, 1.02),
        (-7.25, 0.0, 0.02, 1.94, 1.55),
        (-5.7, 0.0, 0.08, 2.52, 1.88),
        (-3.5, 0.0, 0.13, 2.82, 2.04),
        (-0.8, 0.0, 0.18, 2.96, 2.10),
        (1.8, 0.0, 0.16, 2.76, 1.96),
        (4.0, 0.0, 0.08, 2.38, 1.64),
        (5.8, 0.0, 0.0, 1.72, 1.13),
        (7.15, 0.0, -0.02, 0.94, 0.62),
        (8.05, 0.0, -0.01, 0.42, 0.28),
        (8.62, 0.0, 0.0, 0.09, 0.08),
    ]
    loft("Hull", hull_profiles, materials["ceramic"], root)
    ventral_profiles = [
        (-6.8, 0.0, -1.72, 0.58, 0.16),
        (-5.4, 0.0, -2.0, 1.02, 0.34),
        (-2.8, 0.0, -2.28, 1.24, 0.42),
        (0.2, 0.0, -2.34, 1.34, 0.44),
        (3.2, 0.0, -2.1, 1.0, 0.32),
        (5.3, 0.0, -1.55, 0.35, 0.12),
    ]
    loft("Hero.VentralKeel", ventral_profiles, materials["silver"], root, segments=40)
    for index, (x, radius_y, radius_z) in enumerate(
        ((-5.7, 2.54, 1.90), (-0.8, 2.98, 2.12), (4.0, 2.40, 1.66))
    ):
        loft(
            f"Hero.HullBand.{index:02d}",
            [
                (x - 0.045, 0.0, 0.1, radius_y, radius_z),
                (x + 0.045, 0.0, 0.1, radius_y, radius_z),
            ],
            materials["apricot" if index == 1 else "silver"],
            root,
            segments=64,
        )

    loft(
        "Hero.DorsalRibbon",
        [
            (-6.0, 0.0, 1.92, 0.24, 0.10),
            (-3.5, 0.0, 2.16, 0.34, 0.12),
            (-0.5, 0.0, 2.26, 0.38, 0.13),
            (2.7, 0.0, 2.02, 0.34, 0.12),
            (5.2, 0.0, 1.38, 0.20, 0.08),
        ],
        materials["apricot"],
        root,
        segments=32,
    )

    canopy_profiles = [
        (0.4, 0.0, 1.72, 1.55, 0.20),
        (1.1, 0.0, 2.0, 1.7, 0.54),
        (2.2, 0.0, 2.32, 1.62, 0.78),
        (3.4, 0.0, 2.42, 1.42, 0.82),
        (4.5, 0.0, 2.28, 1.08, 0.67),
        (5.35, 0.0, 1.98, 0.62, 0.36),
        (5.82, 0.0, 1.78, 0.12, 0.08),
    ]
    loft("Canopy", canopy_profiles, materials["glass"], root, segments=48)
    box(
        "Hero.CanopyFrame.Center",
        (3.0, 0.0, 2.72),
        (5.0, 0.11, 0.11),
        materials["apricot"],
        root,
        rotation=(0.0, -0.1, 0.0),
        edge=0.035,
    )

    for side, label in ((1, "Left"), (-1, "Right")):
        wing_root = empty(f"Wing.{label}", (0.0, 0.0, 0.0), root)
        airfoil(f"Hero.Airfoil.{label}", side, materials["pearl"], wing_root)
        airfoil(f"Hero.WingInlay.{label}", side, materials["apricot"], wing_root).scale = (
            0.82,
            0.82,
            0.62,
        )
        sphere(
            f"Hero.Wingtip.{label}",
            (-2.0, side * 8.48, 0.02),
            (0.72, 0.34, 0.32),
            materials["emitter"],
            wing_root,
        )
        prism_xy(
            f"Hero.WingPanel.{label}",
            [
                (2.2, side * 2.7),
                (0.5, side * 3.25),
                (-2.6, side * 7.3),
                (-3.35, side * 7.05),
                (-1.2, side * 3.1),
            ],
            0.34,
            0.065,
            materials["silver"],
            wing_root,
        )

        nacelle_profiles = [
            (-8.35, side * 4.35, 0.0, 0.46, 0.36),
            (-7.85, side * 4.35, 0.0, 0.92, 0.70),
            (-6.5, side * 4.35, 0.02, 1.08, 0.78),
            (-4.2, side * 4.3, 0.08, 1.16, 0.84),
            (-1.7, side * 4.15, 0.12, 1.02, 0.72),
            (0.35, side * 3.85, 0.1, 0.68, 0.50),
            (1.25, side * 3.62, 0.06, 0.20, 0.15),
        ]
        loft(f"Hero.Nacelle.{label}", nacelle_profiles, materials["pearl"], root, segments=40)

        gimbal = empty(f"Hero.EngineGimbal.{label}", (-8.58, side * 4.45, 0.0), root)
        cylinder(
            f"Hero.NozzleRing.{label}",
            (0.0, 0.0, 0.0),
            0.78,
            0.34,
            materials["silver"],
            gimbal,
            vertices=56,
            scale=(1.0, 1.0, 0.82),
        )
        cylinder(
            f"Engine.Main.{label}",
            (-0.19, 0.0, 0.0),
            0.56,
            0.18,
            materials["nozzle"],
            gimbal,
            vertices=56,
            scale=(1.0, 1.0, 0.82),
        )
        cylinder(
            f"Hero.EngineCore.{label}",
            (-0.31, 0.0, 0.0),
            0.22,
            0.12,
            materials["emitter"],
            gimbal,
            vertices=48,
            scale=(1.0, 1.0, 0.82),
        )
        for petal_index in range(8):
            angle = math.tau * petal_index / 8
            box(
                f"Hero.NozzlePetal.{label}.{petal_index:02d}",
                (
                    -0.33,
                    math.cos(angle) * 0.42,
                    math.sin(angle) * 0.34,
                ),
                (0.16, 0.13, 0.34),
                materials["nozzle"],
                gimbal,
                rotation=(angle, 0.0, 0.0),
                edge=0.025,
            )

    reactor = empty("Hero.ReactorAssembly", (-8.55, 0.0, 0.0), root)
    cylinder("Hero.ReactorShroud", (0.02, 0.0, 0.0), 0.94, 0.40, materials["nozzle"], reactor, vertices=64)
    cylinder("Hero.ReactorCore", (-0.22, 0.0, 0.0), 0.42, 0.16, materials["emitter"], reactor, vertices=64)
    torus("Hero.ReactorGlowRing", (-0.24, 0.0, 0.0), 0.66, 0.055, materials["apricot"], reactor)
    for index in range(6):
        angle = math.tau * index / 6
        cylinder(
            f"Hero.ReactorCell.{index:02d}",
            (-0.27, math.cos(angle) * 0.76, math.sin(angle) * 0.76),
            0.085,
            0.22,
            materials["emitter"],
            reactor,
            vertices=24,
            scale=(1.0, 0.8, 0.8),
        )

    sensor = empty("Hero.Sensor.Array", (8.34, 0.0, 0.0), root)
    sphere("Hero.SensorDome", (0.0, 0.0, 0.0), (0.54, 0.72, 0.72), materials["silver"], sensor)
    for index in range(6):
        angle = math.tau * index / 6
        box(
            f"Hero.SensorIris.{index:02d}",
            (0.42, math.cos(angle) * 0.43, math.sin(angle) * 0.43),
            (0.2, 0.38, 0.075),
            materials["apricot" if index % 2 == 0 else "emitter"],
            sensor,
            rotation=(angle, 0.0, 0.0),
            edge=0.025,
        )

    for side, label in ((1, "Left"), (-1, "Right")):
        prism_xz(
            f"Hero.TailFin.{label}",
            side * 2.05,
            [
                (-6.55, 1.16),
                (-3.25, 1.32),
                (-3.85, 2.30),
                (-4.65, 2.68),
                (-5.62, 2.52),
                (-6.48, 1.92),
            ],
            0.20,
            materials["pearl"],
            root,
        )
        prism_xz(
            f"Hero.TailFinInlay.{label}",
            side * 2.05,
            [
                (-5.92, 1.45),
                (-3.78, 1.53),
                (-4.18, 2.12),
                (-4.78, 2.38),
                (-5.50, 2.22),
            ],
            0.22,
            materials["apricot"],
            root,
        )

    for index in range(11):
        x = 4.2 - index * 0.82
        side = -1 if index % 2 == 0 else 1
        width = 0.42 + math.sin(math.pi * (index + 1) / 12) * 0.24
        box(
            f"Hull.DorsalPlate.{index:02d}",
            (x, side * 0.52, 2.43 + math.sin(index * 0.35) * 0.07),
            (0.42, width, 0.06),
            materials["apricot" if index == 5 else "silver"],
            root,
            rotation=(0.0, -0.03 + index * 0.005, 0.0),
            edge=0.045,
        )

    rcs = {
        "RCS.Pitch.Down": (4.8, 0.0, -1.75),
        "RCS.Pitch.Up": (-3.4, 0.0, 2.42),
        "RCS.Roll.Left": (-1.8, 2.88, 0.1),
        "RCS.Roll.Right": (-1.8, -2.88, 0.1),
        "RCS.Yaw.Left": (5.0, 1.72, 0.0),
        "RCS.Yaw.Right": (5.0, -1.72, 0.0),
    }
    for name, location in rcs.items():
        node = sphere(name, location, (0.16, 0.16, 0.16), materials["emitter"], root)
        node.hide_render = False

    for side, label in ((1, "Left"), (-1, "Right")):
        box(
            f"Hero.BodyAccent.{label}",
            (1.0, side * 2.54, 0.18),
            (7.2, 0.09, 0.16),
            materials["apricot"],
            root,
            rotation=(0.0, 0.0, side * 0.018),
            edge=0.04,
        )


def main() -> None:
    args = parse_args()
    input_path = Path(args.input).resolve()
    blend_output = Path(args.blend_output).resolve()
    glb_output = Path(args.glb_output).resolve()
    manifest_output = Path(args.manifest_output).resolve()
    script_path = Path(args.script_path).resolve()
    for path in (input_path, script_path):
        if not path.is_file():
            raise FileNotFoundError(path)
    for path in (blend_output, glb_output, manifest_output):
        path.parent.mkdir(parents=True, exist_ok=True)

    bpy.ops.wm.open_mainfile(filepath=str(input_path))
    root = reset_to_traceable_root()
    materials = {
        "ceramic": material("Hero.Ceramic", (0.62, 0.71, 0.75, 1), metallic=0.06, roughness=0.40, coat=0.32),
        "pearl": material("Hero.Pearl", (0.78, 0.83, 0.84, 1), metallic=0.08, roughness=0.43, coat=0.28),
        "silver": material("Hero.Silver", (0.38, 0.48, 0.52, 1), metallic=0.48, roughness=0.31, coat=0.16),
        "apricot": material("Hero.Accent.Apricot", (0.96, 0.48, 0.28, 1), metallic=0.02, roughness=0.42, emission=(0.82, 0.10, 0.025, 1), emission_strength=0.045),
        "glass": material("Hero.Glass", (0.055, 0.22, 0.31, 1), metallic=0.08, roughness=0.15, coat=0.78, transmission=0.18),
        "nozzle": material("Hero.Nozzle", (0.16, 0.22, 0.24, 1), metallic=0.74, roughness=0.28),
        "emitter": material("Hero.Emissive.Cyan", (0.16, 0.55, 0.68, 1), metallic=0.02, roughness=0.28, emission=(0.06, 0.52, 0.72, 1), emission_strength=1.15),
    }
    author_vehicle(root, materials)
    root["atlas_candidate_asset"] = "hero-scout/v2"
    root["art_direction"] = "cohesive-lightweight-spaceplane"
    root["animation_strategy"] = "code-driven-visual-vehicle"
    root["source_asset"] = "atlas-scout.blend"

    bpy.ops.object.select_all(action="DESELECT")
    for obj in bpy.context.scene.objects:
        if obj.type in {"MESH", "EMPTY"}:
            obj.select_set(True)
    bpy.context.view_layer.objects.active = root
    bpy.ops.wm.save_as_mainfile(filepath=str(blend_output), check_existing=False)
    bpy.ops.export_scene.gltf(
        filepath=str(glb_output),
        export_format="GLB",
        use_selection=True,
        export_cameras=False,
        export_lights=False,
        export_animations=False,
        export_apply=True,
    )

    meshes = [obj for obj in bpy.context.scene.objects if obj.type == "MESH"]
    manifest = {
        "version": "atlas-candidate-hero-scout/v2",
        "deterministicClaim": False,
        "artDirection": "cohesive-lightweight-spaceplane",
        "palette": {"family": "porcelain-sky-apricot", "bodyLightnessFloor": 0.58},
        "primaryForms": [
            "continuous-lofted-fuselage",
            "sectioned-airfoil-wings",
            "integrated-canopy",
            "tapered-engine-nacelles",
        ],
        "motionSystems": [
            "assisted-body-response",
            "variable-sweep-wings",
            "dual-engine-gimbals",
            "sequential-dorsal-airbrakes",
            "reactor-energy-sequence",
            "sensor-iris",
            "main-and-boost-exhaust",
        ],
        "provenance": {
            "source": "Atlas-owned scout authoring source",
            "license": "original-project-asset",
            "intent": "renderer-decision-isolated original hero vehicle candidate",
            "benchmarkNote": "Interaction and visual-system principles were studied; no third-party vehicle asset or topology was copied.",
        },
        "source": {
            "path": "assets/source/atlas-candidate-hero-scout.blend",
            "sha256": sha256(blend_output),
            "bytes": blend_output.stat().st_size,
        },
        "artifact": {
            "path": "public/models/atlas-candidate-hero-scout.glb",
            "sha256": sha256(glb_output),
            "bytes": glb_output.stat().st_size,
        },
        "authoringScript": {
            "path": "scripts/author-atlas-candidate-hero-scout.py",
            "sha256": sha256(script_path),
        },
        "metrics": {
            "meshes": len(meshes),
            "materials": len({slot.name for obj in meshes for slot in obj.data.materials}),
            "vertices": sum(len(obj.data.vertices) for obj in meshes),
        },
    }
    manifest_output.write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(manifest, indent=2))


if __name__ == "__main__":
    main()
