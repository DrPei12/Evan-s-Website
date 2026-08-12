#!/usr/bin/env python3
"""Author the renderer-spike hero scout from the traceable Atlas scout source.

This is a production-intent candidate asset, but it is not part of the approved
Space asset evidence set. Blender files are not claimed whole-file deterministic.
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


def principled(
    name: str,
    base: tuple[float, float, float, float],
    *,
    metallic: float,
    roughness: float,
    emission: tuple[float, float, float, float] | None = None,
    emission_strength: float = 0.0,
    transmission: float = 0.0,
    coat: float = 0.0,
) -> bpy.types.Material:
    material = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    material.use_nodes = True
    material.diffuse_color = base
    material.metallic = metallic
    material.roughness = roughness
    nodes = material.node_tree.nodes
    shader = nodes.get("Principled BSDF")
    if shader is None:
        raise RuntimeError(f"{name} has no Principled BSDF")
    shader.inputs["Base Color"].default_value = base
    shader.inputs["Metallic"].default_value = metallic
    shader.inputs["Roughness"].default_value = roughness
    shader.inputs["Coat Weight"].default_value = coat
    shader.inputs["Transmission Weight"].default_value = transmission
    if emission is not None:
        shader.inputs["Emission Color"].default_value = emission
        shader.inputs["Emission Strength"].default_value = emission_strength
    material["atlas_candidate_material"] = "hero-scout/v1"
    return material


def assign_material(obj: bpy.types.Object, material: bpy.types.Material) -> None:
    if obj.type != "MESH":
        raise TypeError(f"cannot assign material to {obj.name} ({obj.type})")
    obj.data.materials.clear()
    obj.data.materials.append(material)


def set_parent(obj: bpy.types.Object, parent: bpy.types.Object) -> bpy.types.Object:
    obj.parent = parent
    return obj


def empty(
    name: str,
    location: tuple[float, float, float],
    parent: bpy.types.Object,
) -> bpy.types.Object:
    obj = bpy.data.objects.new(name, None)
    obj.empty_display_type = "ARROWS"
    obj.empty_display_size = 0.45
    obj.location = location
    bpy.context.collection.objects.link(obj)
    return set_parent(obj, parent)


def reparent_preserving_world(obj: bpy.types.Object, parent: bpy.types.Object) -> None:
    matrix_world = obj.matrix_world.copy()
    obj.parent = parent
    obj.matrix_world = matrix_world


def apply_bevel(obj: bpy.types.Object, width: float, segments: int = 4) -> None:
    modifier = obj.modifiers.new("Hero.EdgeSoftening", "BEVEL")
    modifier.width = width
    modifier.segments = segments
    modifier.limit_method = "ANGLE"
    modifier.harden_normals = True
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.modifier_apply(modifier=modifier.name)
    obj.select_set(False)


def smooth(obj: bpy.types.Object) -> None:
    if obj.type != "MESH":
        return
    for polygon in obj.data.polygons:
        polygon.use_smooth = True


def soften_source_geometry() -> int:
    softened = 0
    for obj in list(bpy.context.scene.objects):
        if obj.type != "MESH" or obj.name == "Collision.Hull":
            continue
        dimensions = [dimension for dimension in obj.dimensions if dimension > 1e-4]
        if not dimensions:
            continue
        width = min(0.14, max(0.025, min(dimensions) * 0.12))
        apply_bevel(obj, width, 5)
        smooth(obj)
        softened += 1
    return softened


def box(
    name: str,
    location: tuple[float, float, float],
    dimensions: tuple[float, float, float],
    material: bpy.types.Material,
    parent: bpy.types.Object,
    *,
    rotation: tuple[float, float, float] = (0.0, 0.0, 0.0),
    bevel: float = 0.09,
) -> bpy.types.Object:
    bpy.ops.mesh.primitive_cube_add(location=location, rotation=rotation)
    obj = bpy.context.object
    obj.name = name
    obj.dimensions = dimensions
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel > 0:
        apply_bevel(obj, bevel, 5)
    assign_material(obj, material)
    return set_parent(obj, parent)


def cylinder(
    name: str,
    location: tuple[float, float, float],
    radius: float,
    depth: float,
    material: bpy.types.Material,
    parent: bpy.types.Object,
    *,
    vertices: int = 48,
    rotation: tuple[float, float, float] = (0.0, math.pi / 2, 0.0),
    scale: tuple[float, float, float] = (1.0, 1.0, 1.0),
    bevel: float = 0.04,
) -> bpy.types.Object:
    bpy.ops.mesh.primitive_cylinder_add(
        vertices=vertices,
        radius=radius,
        depth=depth,
        end_fill_type="NGON",
        location=location,
        rotation=rotation,
    )
    obj = bpy.context.object
    obj.name = name
    obj.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel > 0:
        apply_bevel(obj, bevel, 2)
    assign_material(obj, material)
    smooth(obj)
    return set_parent(obj, parent)


def sphere(
    name: str,
    location: tuple[float, float, float],
    scale: tuple[float, float, float],
    material: bpy.types.Material,
    parent: bpy.types.Object,
) -> bpy.types.Object:
    bpy.ops.mesh.primitive_uv_sphere_add(
        segments=64,
        ring_count=32,
        location=location,
    )
    obj = bpy.context.object
    obj.name = name
    obj.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    assign_material(obj, material)
    smooth(obj)
    return set_parent(obj, parent)


def torus(
    name: str,
    location: tuple[float, float, float],
    major_radius: float,
    minor_radius: float,
    material: bpy.types.Material,
    parent: bpy.types.Object,
    *,
    rotation: tuple[float, float, float] = (0.0, math.pi / 2, 0.0),
) -> bpy.types.Object:
    bpy.ops.mesh.primitive_torus_add(
        major_radius=major_radius,
        minor_radius=minor_radius,
        major_segments=64,
        minor_segments=12,
        location=location,
        rotation=rotation,
    )
    obj = bpy.context.object
    obj.name = name
    assign_material(obj, material)
    smooth(obj)
    return set_parent(obj, parent)


def wing_wedge(
    name: str,
    side: float,
    material: bpy.types.Material,
    parent: bpy.types.Object,
    *,
    inset: float = 0.0,
    z: float = 0.0,
    thickness: float = 0.22,
) -> bpy.types.Object:
    outline = [
        (3.1 - inset, side * (1.45 + inset)),
        (1.0 - inset, side * (5.8 - inset)),
        (-3.0 + inset, side * (8.45 - inset)),
        (-5.65 + inset, side * (7.15 - inset)),
        (-6.35 + inset, side * (4.0 + inset)),
        (-3.9 + inset, side * (1.7 + inset)),
    ]
    half = thickness / 2
    vertices = [(x, y, z - half) for x, y in outline]
    vertices += [(x, y, z + half) for x, y in outline]
    count = len(outline)
    faces = [tuple(range(count)), tuple(reversed(range(count, count * 2)))]
    for index in range(count):
        nxt = (index + 1) % count
        faces.append((index, nxt, count + nxt, count + index))
    mesh = bpy.data.meshes.new(f"{name}.Mesh")
    mesh.from_pydata(vertices, [], faces)
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    apply_bevel(obj, min(0.14, thickness * 0.56), 5)
    assign_material(obj, material)
    return set_parent(obj, parent)


def text_mark(
    name: str,
    body: str,
    location: tuple[float, float, float],
    scale_value: float,
    material: bpy.types.Material,
    parent: bpy.types.Object,
    *,
    rotation_z: float = 0.0,
) -> bpy.types.Object:
    bpy.ops.object.text_add(location=location, rotation=(0.0, 0.0, rotation_z))
    obj = bpy.context.object
    obj.name = name
    obj.data.body = body
    obj.data.align_x = "CENTER"
    obj.data.align_y = "CENTER"
    obj.data.size = scale_value
    obj.data.extrude = 0.012
    obj.data.bevel_depth = 0.004
    obj.data.materials.append(material)
    bpy.ops.object.convert(target="MESH")
    return set_parent(obj, parent)


def add_hero_geometry(root: bpy.types.Object, materials: dict[str, bpy.types.Material]) -> None:
    left_wing = bpy.data.objects["Wing.Left"]
    right_wing = bpy.data.objects["Wing.Right"]
    wing_wedge("Hero.WingBlade.Left", 1, materials["ceramic"], left_wing)
    wing_wedge("Hero.WingBlade.Right", -1, materials["ceramic"], right_wing)
    wing_wedge(
        "Hero.WingInset.Left",
        1,
        materials["carbon"],
        left_wing,
        inset=0.48,
        z=0.13,
        thickness=0.09,
    )
    wing_wedge(
        "Hero.WingInset.Right",
        -1,
        materials["carbon"],
        right_wing,
        inset=0.48,
        z=0.13,
        thickness=0.09,
    )
    for side, label, wing in [(1, "Left", left_wing), (-1, "Right", right_wing)]:
        box(
            f"Hero.WingSpar.{label}",
            (-1.5, side * 4.7, 0.2),
            (7.1, 0.18, 0.08),
            materials["orange"],
            wing,
            rotation=(0.0, 0.0, side * -0.12),
            bevel=0.025,
        )
        cylinder(
            f"Hero.Wingtip.{label}",
            (-3.25, side * 8.15, 0.25),
            0.34,
            1.6,
            materials["graphite"],
            wing,
            rotation=(math.pi / 2, 0.0, 0.0),
            scale=(1.0, 0.55, 1.0),
        )
        cylinder(
            f"Hero.WingtipLight.{label}",
            (-3.25, side * 8.46, 0.25),
            0.15,
            0.18,
            materials["warm" if side > 0 else "cyan"],
            wing,
            rotation=(math.pi / 2, 0.0, 0.0),
            bevel=0.02,
        )
        text_mark(
            f"Hero.Mark.ATLAS.{label}",
            "ATLAS",
            (-1.2, side * 4.2, 0.275),
            0.52,
            materials["ceramic"],
            wing,
            rotation_z=math.pi if side < 0 else 0.0,
        )
        text_mark(
            f"Hero.Mark.07.{label}",
            "07",
            (-3.3, side * 5.4, 0.275),
            0.38,
            materials["orange"],
            wing,
            rotation_z=math.pi if side < 0 else 0.0,
        )

    for side, label in [(1, "Left"), (-1, "Right")]:
        y = side * 4.35
        gimbal = empty(f"Hero.EngineGimbal.{label}", (-8.72, y, 0.0), root)
        gimbal_parts: list[bpy.types.Object] = []
        cylinder(
            f"Hero.NacelleFairing.{label}",
            (-3.4, y, 0.0),
            1.38,
            9.2,
            materials["graphite"],
            root,
            vertices=64,
            scale=(1.0, 1.0, 0.84),
            bevel=0.08,
        )
        for index, x in enumerate((-6.6, -4.2, -1.8, 0.4)):
            torus(
                f"Hero.NacelleBand.{label}.{index:02d}",
                (x, y, 0.0),
                1.22,
                0.09,
                materials["orange" if index in (0, 3) else "ceramic"],
                root,
            )
        gimbal_parts.append(torus(
            f"Hero.NozzleRing.{label}",
            (-8.78, y, 0.0),
            1.02,
            0.19,
            materials["nozzle"],
            root,
        ))
        gimbal_parts.append(torus(
            f"Hero.NozzleGlowRing.{label}",
            (-8.91, y, 0.0),
            0.72,
            0.055,
            materials["cyan"],
            root,
        ))
        gimbal_parts.append(cylinder(
            f"Hero.EngineCore.{label}",
            (-8.94, y, 0.0),
            0.56,
            0.22,
            materials["cyan"],
            root,
            vertices=64,
            bevel=0.025,
        ))
        torus(
            f"Hero.IntakeRing.{label}",
            (1.1, y, 0.0),
            1.01,
            0.11,
            materials["ceramic"],
            root,
        )
        for vane in range(8):
            angle = vane * math.tau / 8
            gimbal_parts.append(box(
                f"Hero.NozzleVane.{label}.{vane:02d}",
                (-8.97, y + math.cos(angle) * 0.78, math.sin(angle) * 0.78),
                (0.18, 0.48, 0.13),
                materials["nozzle"],
                root,
                rotation=(angle, 0.0, 0.0),
                bevel=0.025,
            ))
        for part in gimbal_parts:
            reparent_preserving_world(part, gimbal)

    cylinder(
        "Hero.RearBulkhead",
        (-7.68, 0.0, 0.0),
        2.08,
        0.54,
        materials["nozzle"],
        root,
        vertices=72,
        scale=(1.0, 1.0, 0.92),
        bevel=0.065,
    )
    torus(
        "Hero.RearArmorRing",
        (-8.02, 0.0, 0.0),
        1.72,
        0.17,
        materials["ceramic"],
        root,
    )
    cylinder(
        "Hero.ReactorCore",
        (-8.18, 0.0, 0.0),
        1.04,
        0.3,
        materials["warm"],
        root,
        vertices=64,
        bevel=0.025,
    )
    torus(
        "Hero.ReactorGlowRing",
        (-8.38, 0.0, 0.0),
        1.18,
        0.11,
        materials["warm"],
        root,
    )
    sphere(
        "Hero.ReactorDome",
        (-8.53, 0.0, 0.0),
        (0.42, 0.92, 0.92),
        materials["cyan"],
        root,
    )
    for vane in range(12):
        angle = vane * math.tau / 12
        box(
            f"Hero.RearVane.{vane:02d}",
            (-8.16, math.cos(angle) * 1.48, math.sin(angle) * 1.48),
            (0.24, 0.54, 0.12),
            materials["orange" if vane % 3 == 0 else "graphite"],
            root,
            rotation=(angle, 0.0, 0.0),
            bevel=0.025,
        )
    for side, label in [(1, "Left"), (-1, "Right")]:
        box(
            f"Hero.EngineYoke.{label}",
            (-6.18, side * 2.92, 0.0),
            (2.7, 1.2, 0.72),
            materials["ceramic"],
            root,
            rotation=(0.0, side * 0.035, side * 0.08),
            bevel=0.13,
        )
    box(
        "Hero.Stabilizer.Dorsal",
        (-3.5, 0.0, 2.75),
        (4.2, 0.28, 1.25),
        materials["carbon"],
        root,
        rotation=(0.0, 0.13, 0.0),
        bevel=0.12,
    )
    box(
        "Hero.Stabilizer.Signal",
        (-3.45, 0.0, 3.36),
        (3.15, 0.31, 0.08),
        materials["orange"],
        root,
        rotation=(0.0, 0.13, 0.0),
        bevel=0.025,
    )

    for side, label in [(1, "Left"), (-1, "Right")]:
        for index, x in enumerate((4.7, 2.9, 1.1, -0.7, -2.5, -4.3)):
            box(
                f"Hero.SidePanel.{label}.{index:02d}",
                (x, side * (2.86 + (0.08 if index % 2 else 0.0)), 0.25),
                (1.18, 0.13, 1.08),
                materials["ceramic" if index % 3 else "carbon"],
                root,
                rotation=(0.0, 0.0, side * 0.03),
                bevel=0.09,
            )
            box(
                f"Hero.SideVent.{label}.{index:02d}",
                (x - 0.28, side * 2.97, 0.28),
                (0.42, 0.08, 0.56),
                materials["orange" if index in (1, 4) else "graphite"],
                root,
                bevel=0.025,
            )

    for index, x in enumerate((5.0, 3.7, 2.4, 1.1, -0.2, -1.5, -2.8, -4.1)):
        box(
            f"Hero.DorsalRib.{index:02d}",
            (x, 0.0, 2.03 + math.sin(index * 0.55) * 0.12),
            (0.72, 1.7, 0.18),
            materials["carbon" if index % 2 else "ceramic"],
            root,
            bevel=0.05,
        )

    for index, x in enumerate((4.45, 2.7, 0.95, -0.8, -2.55, -4.3)):
        width = 2.6 + (1.0 - abs(index - 2.5) / 3.0) * 0.75
        box(
            f"Hero.HullPlate.Dorsal.{index:02d}",
            (x, 0.0, 1.68 + math.sin(index * 0.65) * 0.1),
            (1.24, width, 0.16),
            materials["ceramic"],
            root,
            rotation=(0.0, -0.025 + index * 0.009, 0.0),
            bevel=0.11,
        )
        if index in (1, 4):
            box(
                f"Hero.HullPlate.Signal.{index:02d}",
                (x, 0.0, 1.79),
                (0.68, width * 0.56, 0.045),
                materials["orange"],
                root,
                bevel=0.018,
            )

    for side, label in [(1, "Left"), (-1, "Right")]:
        box(
            f"Hero.HullBelt.{label}",
            (-0.5, side * 2.62, -0.18),
            (10.2, 0.18, 0.34),
            materials["orange"],
            root,
            rotation=(0.0, 0.0, side * 0.015),
            bevel=0.04,
        )
        for index, x in enumerate((4.8, 2.5, 0.2, -2.1, -4.4)):
            cylinder(
                f"Hero.ServiceLight.{label}.{index:02d}",
                (x, side * 2.78, 0.82),
                0.08,
                0.06,
                materials["cyan" if index % 2 == 0 else "warm"],
                root,
                vertices=20,
                rotation=(math.pi / 2, 0.0, 0.0),
                bevel=0.01,
            )

    box(
        "Hero.CanopyFrame.Center",
        (2.3, 0.0, 2.34),
        (4.7, 0.12, 0.12),
        materials["ceramic"],
        root,
        rotation=(0.0, -0.14, 0.0),
        bevel=0.035,
    )
    for side, label in [(1, "Left"), (-1, "Right")]:
        box(
            f"Hero.CanopyFrame.{label}",
            (2.2, side * 1.47, 1.93),
            (4.15, 0.1, 0.11),
            materials["orange"],
            root,
            rotation=(0.0, -0.14, side * 0.04),
            bevel=0.025,
        )

    torus(
        "Hero.Sensor.Array",
        (7.72, 0.0, 0.0),
        0.72,
        0.12,
        materials["ceramic"],
        root,
    )
    cylinder(
        "Hero.Sensor.Core",
        (7.82, 0.0, 0.0),
        0.47,
        0.18,
        materials["warm"],
        root,
        vertices=48,
    )
    for index, angle in enumerate((0.0, math.pi / 2, math.pi, math.pi * 1.5)):
        box(
            f"Hero.SensorFin.{index:02d}",
            (7.3, math.cos(angle) * 0.72, math.sin(angle) * 0.72),
            (1.0, 0.13, 0.34),
            materials["graphite"],
            root,
            rotation=(angle, 0.0, 0.0),
            bevel=0.025,
        )

    for index, x in enumerate((3.3, 0.6, -2.1, -4.8)):
        box(
            f"Hero.VentralSkid.{index:02d}",
            (x, 0.0, -2.05),
            (1.5, 1.0, 0.22),
            materials["graphite"],
            root,
            bevel=0.08,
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
    root = bpy.data.objects.get("Ship.Root")
    if root is None:
        raise RuntimeError("source ship is missing Ship.Root")

    materials = {
        "ceramic": principled(
            "Hero.Ceramic", (0.78, 0.84, 0.86, 1), metallic=0.16, roughness=0.34, coat=0.52
        ),
        "graphite": principled(
            "Hero.Graphite", (0.56, 0.64, 0.68, 1), metallic=0.34, roughness=0.38, coat=0.3
        ),
        "carbon": principled(
            "Hero.Carbon", (0.62, 0.69, 0.71, 1), metallic=0.18, roughness=0.5
        ),
        "orange": principled(
            "Hero.Accent.Orange",
            (0.96, 0.43, 0.3, 1),
            metallic=0.08,
            roughness=0.38,
            emission=(1.0, 0.2, 0.1, 1),
            emission_strength=0.1,
        ),
        "glass": principled(
            "Hero.Glass",
            (0.54, 0.73, 0.8, 1),
            metallic=0.04,
            roughness=0.16,
            transmission=0.5,
            coat=0.85,
        ),
        "nozzle": principled(
            "Hero.Nozzle",
            (0.42, 0.48, 0.5, 1),
            metallic=0.76,
            roughness=0.25,
            emission=(0.01, 0.12, 0.18, 1),
            emission_strength=0.12,
        ),
        "cyan": principled(
            "Hero.Emissive.Cyan",
            (0.34, 0.72, 0.82, 1),
            metallic=0.08,
            roughness=0.25,
            emission=(0.18, 0.78, 1.0, 1),
            emission_strength=4.4,
        ),
        "warm": principled(
            "Hero.Emissive.Warm",
            (0.94, 0.38, 0.24, 1),
            metallic=0.06,
            roughness=0.3,
            emission=(1.0, 0.28, 0.16, 1),
            emission_strength=3.8,
        ),
    }

    softened_meshes = soften_source_geometry()

    remap = {
        "Hull": "carbon",
        "Canopy": "glass",
        "Wing.Left": "graphite",
        "Wing.Right": "graphite",
        "Nacelle.Left": "carbon",
        "Nacelle.Right": "carbon",
        "Engine.Main.Left": "nozzle",
        "Engine.Main.Right": "nozzle",
        "Hull.VentralSpine": "graphite",
    }
    for name, material_key in remap.items():
        assign_material(bpy.data.objects[name], materials[material_key])
    for obj in bpy.context.scene.objects:
        if obj.name.startswith("Armor.") or obj.name.startswith("Hull.DorsalPlate."):
            assign_material(obj, materials["carbon"])
        elif obj.name.startswith("RCS."):
            assign_material(obj, materials["nozzle"])

    add_hero_geometry(root, materials)
    root["atlas_candidate_asset"] = "hero-scout/v1"
    root["art_direction"] = "soft-minimal-pastel-spacecraft"
    root["animation_strategy"] = "code-driven-visual-vehicle"
    root["source_asset"] = "atlas-scout.blend"

    for obj in bpy.context.scene.objects:
        obj.select_set(obj.type in {"MESH", "EMPTY"} and obj.name != "Collision.Hull")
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

    mesh_objects = [obj for obj in bpy.context.scene.objects if obj.type == "MESH" and obj.name != "Collision.Hull"]
    vertex_count = sum(len(obj.data.vertices) for obj in mesh_objects)
    manifest = {
        "version": "atlas-candidate-hero-scout/v1",
        "deterministicClaim": False,
        "artDirection": "soft-minimal-pastel-spacecraft",
        "palette": {
            "family": "ivory-mist-coral",
            "bodyLightnessFloor": 0.55,
        },
        "provenance": {
            "source": "Atlas-owned scout authoring source",
            "license": "original-project-asset",
            "intent": "renderer-decision-isolated hero vehicle candidate",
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
            "meshes": len(mesh_objects),
            "materials": len({slot.name for obj in mesh_objects for slot in obj.data.materials}),
            "vertices": vertex_count,
            "softenedMeshes": softened_meshes,
        },
    }
    manifest_output.write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(manifest, indent=2))


if __name__ == "__main__":
    main()
