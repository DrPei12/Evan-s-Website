from __future__ import annotations

import argparse
import hashlib
import json
import math
import re
import sys
import tempfile
import zipfile
from pathlib import Path, PurePosixPath

import bpy
from mathutils import Vector


VENDOR_ARCHIVE_SHA256 = (
    "068c8ba17bd956723fa6fedc6ddcb9020c59367ab1749e4089371520e9ebe5fc"
)
VENDOR_ARCHIVE_BYTES = 9_937_028
HERO_PROPORTIONS = (1.0, 1.0, 1.0)
VENDOR_ANTENNA_AND_BACKDROP_MESHES = (
    "Mesh002",
    "Mesh003",
    "Mesh004",
    "Mesh005",
    "Mesh006",
    "Mesh008",
    "Mesh014",
    "Mesh032",
    "Mesh037",
    "Mesh045",
    "Mesh049",
    "Mesh050",
)
VENDOR_REPLACED_SHELL_MESHES = (
    "Mesh000",
    "Mesh001",
    "Mesh019",
    "Mesh022",
    "Mesh026",
    "Mesh047",
    "Mesh048",
    "Mesh051",
    "Mesh056",
    "Mesh060",
    "Mesh061",
    "Mesh063",
    "Mesh065",
    "Mesh067",
    "Mesh068",
    "Mesh071",
    "Mesh082",
)
VENDOR_DISCARDED_MESHES = tuple(
    sorted(set(VENDOR_ANTENNA_AND_BACKDROP_MESHES + VENDOR_REPLACED_SHELL_MESHES))
)
VENDOR_RETAINED_MESHES = 88 - len(VENDOR_DISCARDED_MESHES)


def parse_args() -> argparse.Namespace:
    argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    parser = argparse.ArgumentParser()
    parser.add_argument("--benchmark-vehicle", required=True)
    parser.add_argument("--benchmark-visual-vehicle", required=True)
    parser.add_argument("--benchmark-license", required=True)
    parser.add_argument("--blend-output", required=True)
    parser.add_argument("--glb-output", required=True)
    parser.add_argument("--manifest-output", required=True)
    parser.add_argument("--review-dir")
    return parser.parse_args(argv)


def sha256(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as handle:
        for chunk in iter(lambda: handle.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def combined_dimensions(objects: list[bpy.types.Object]) -> tuple[float, float, float]:
    if not objects:
        raise RuntimeError("cannot compute dimensions for an empty object set")
    points = [
        obj.matrix_world @ Vector(corner)
        for obj in objects
        for corner in obj.bound_box
    ]
    minimum = [min(point[axis] for point in points) for axis in range(3)]
    maximum = [max(point[axis] for point in points) for axis in range(3)]
    return tuple(maximum[axis] - minimum[axis] for axis in range(3))


def require_vendor_archive(path: Path) -> None:
    if not path.is_file():
        raise FileNotFoundError(path)
    if path.stat().st_size != VENDOR_ARCHIVE_BYTES:
        raise RuntimeError(
            f"vendor archive byte mismatch: expected {VENDOR_ARCHIVE_BYTES}, "
            f"got {path.stat().st_size}"
        )
    actual = sha256(path)
    if actual != VENDOR_ARCHIVE_SHA256:
        raise RuntimeError(
            f"vendor archive SHA-256 mismatch: expected {VENDOR_ARCHIVE_SHA256}, "
            f"got {actual}"
        )


def require_benchmark_source(
    vehicle: Path,
    visual_vehicle: Path,
    license_path: Path,
) -> None:
    expected = {
        vehicle: (237_616, "912c44cd353181a27a99e0267183c871dcf8756abbc3fa9a120d3e6b400b1a5d"),
        visual_vehicle: (19_226, "5eb8e7319370adb35dc90de4b285209f9de27eaf775e685686efb629be2d6ff8"),
        license_path: (1_068, "95c0ad730893e004f9800a038104b15a3478cb545a241820e117df7cc21dcb62"),
    }
    for path, (expected_bytes, expected_sha) in expected.items():
        if not path.is_file():
            raise FileNotFoundError(path)
        if path.stat().st_size != expected_bytes or sha256(path) != expected_sha:
            raise RuntimeError(f"Bruno benchmark source identity mismatch: {path}")
    license_text = license_path.read_text(encoding="utf-8")
    source_text = visual_vehicle.read_text(encoding="utf-8")
    for required in ("MIT License", "Copyright (c) 2025 Bruno Simon"):
        if required not in license_text:
            raise RuntimeError(f"benchmark license is missing {required!r}")
    for required in ("export class VisualVehicle", "setWheels()", "setBoostAnimation()"):
        if required not in source_text:
            raise RuntimeError(f"benchmark VisualVehicle is missing {required!r}")


def extract_vendor_archive(archive: Path, output: Path) -> Path:
    with zipfile.ZipFile(archive) as source:
        for member in source.infolist():
            relative = PurePosixPath(member.filename)
            if relative.is_absolute() or ".." in relative.parts:
                raise RuntimeError(f"unsafe vendor archive member: {member.filename}")
        source.extractall(output)
    root = output / "spaceship"
    scene_path = root / "scene-v4.pbrt"
    license_path = root / "LICENSE.txt"
    if not scene_path.is_file() or not license_path.is_file():
        raise RuntimeError("vendor archive is missing its pbrt scene or license")
    license_text = license_path.read_text(encoding="utf-8")
    for required in ("4060.b Spaceship", "thecali", "CC0"):
        if required.lower() not in license_text.lower():
            raise RuntimeError(f"vendor license is missing {required!r}")
    meshes = sorted((root / "models").glob("Mesh*.ply"))
    if len(meshes) != 88:
        raise RuntimeError(f"vendor archive must contain 88 PLY meshes, got {len(meshes)}")
    return root


def pbrt_material_bindings(scene_path: Path) -> dict[str, str]:
    current: str | None = None
    bindings: dict[str, str] = {}
    for raw_line in scene_path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if line.startswith("NamedMaterial "):
            match = re.search(r'"([^"]+)"', line)
            if match:
                current = match.group(1)
        elif "string filename" in line and "models/Mesh" in line:
            match = re.search(r"models/(Mesh\d+\.ply)", line)
            if match and current is not None:
                bindings[match.group(1)] = current
    if len(bindings) != 88:
        raise RuntimeError(
            f"expected 88 material-bound PLY meshes, got {len(bindings)}"
        )
    return bindings


def set_principled_input(shader: bpy.types.ShaderNodeBsdfPrincipled, name: str, value) -> None:
    socket = shader.inputs.get(name)
    if socket is not None:
        socket.default_value = value


def material(
    name: str,
    base_color: tuple[float, float, float, float],
    *,
    metallic: float,
    roughness: float,
    coat: float = 0.0,
    transmission: float = 0.0,
    alpha: float = 1.0,
    emission: tuple[float, float, float, float] | None = None,
    emission_strength: float = 0.0,
) -> bpy.types.Material:
    result = bpy.data.materials.new(name)
    result.use_nodes = True
    result.diffuse_color = base_color
    result.metallic = metallic
    result.roughness = roughness
    surface = result.node_tree.nodes.get("Principled BSDF")
    if surface is None:
        raise RuntimeError(f"{name} has no Principled BSDF")
    set_principled_input(surface, "Base Color", base_color)
    set_principled_input(surface, "Metallic", metallic)
    set_principled_input(surface, "Roughness", roughness)
    set_principled_input(surface, "Coat Weight", coat)
    set_principled_input(surface, "Coat Roughness", max(0.08, roughness * 0.55))
    set_principled_input(surface, "Transmission Weight", transmission)
    set_principled_input(surface, "Alpha", alpha)
    if emission is not None:
        set_principled_input(surface, "Emission Color", emission)
        set_principled_input(surface, "Emission Strength", emission_strength)
    if alpha < 1:
        result.diffuse_color = (*base_color[:3], alpha)
        if hasattr(result, "surface_render_method"):
            result.surface_render_method = "DITHERED"
        elif hasattr(result, "blend_method"):
            result.blend_method = "BLEND"
        result.use_transparency_overlap = False
    result["atlas_material_role"] = "premium-hero-skiff"
    return result


def build_materials() -> dict[str, bpy.types.Material]:
    return {
        "porcelain": material(
            "Hero.Porcelain",
            (0.52, 0.57, 0.59, 1.0),
            metallic=0.10,
            roughness=0.32,
            coat=0.38,
        ),
        "pearl": material(
            "Hero.Pearl",
            (0.44, 0.49, 0.51, 1.0),
            metallic=0.06,
            roughness=0.38,
            coat=0.28,
        ),
        "titanium": material(
            "Hero.Titanium",
            (0.25, 0.32, 0.35, 1.0),
            metallic=0.88,
            roughness=0.25,
            coat=0.16,
        ),
        "fog": material(
            "Hero.FogInset",
            (0.16, 0.27, 0.32, 1.0),
            metallic=0.26,
            roughness=0.38,
            coat=0.12,
        ),
        "sky": material(
            "Hero.SkyPanel",
            (0.16, 0.38, 0.52, 1.0),
            metallic=0.08,
            roughness=0.32,
            coat=0.34,
        ),
        "apricot": material(
            "Hero.Accent.Apricot",
            (1.0, 0.61, 0.36, 1.0),
            metallic=0.04,
            roughness=0.31,
            coat=0.24,
        ),
        "glass": material(
            "Hero.Glass.Sky",
            (0.015, 0.085, 0.12, 1.0),
            metallic=0.18,
            roughness=0.11,
            coat=0.72,
            emission=(0.002, 0.012, 0.02, 1.0),
            emission_strength=0.16,
        ),
        "nozzle": material(
            "Hero.Nozzle",
            (0.08, 0.11, 0.13, 1.0),
            metallic=0.86,
            roughness=0.24,
        ),
        "cyan": material(
            "Hero.Emissive.Cyan",
            (0.15, 0.72, 0.91, 1.0),
            metallic=0.03,
            roughness=0.19,
            emission=(0.03, 0.48, 0.85, 1.0),
            emission_strength=4.5,
        ),
        "emissive_apricot": material(
            "Hero.Emissive.Apricot",
            (1.0, 0.48, 0.18, 1.0),
            metallic=0.02,
            roughness=0.22,
            emission=(1.0, 0.16, 0.025, 1.0),
            emission_strength=5.0,
        ),
    }


def create_empty(
    name: str,
    parent: bpy.types.Object | None = None,
    location: tuple[float, float, float] = (0.0, 0.0, 0.0),
) -> bpy.types.Object:
    obj = bpy.data.objects.new(name, None)
    bpy.context.scene.collection.objects.link(obj)
    obj.empty_display_type = "PLAIN_AXES"
    obj.empty_display_size = 0.18
    obj.location = location
    if parent is not None:
        obj.parent = parent
    return obj


def parent_keep_world(child: bpy.types.Object, parent: bpy.types.Object) -> None:
    world = child.matrix_world.copy()
    child.parent = parent
    child.matrix_world = world


def assign_material(obj: bpy.types.Object, value: bpy.types.Material) -> None:
    obj.data.materials.clear()
    obj.data.materials.append(value)


def imported_mesh(
    path: Path,
    material_value: bpy.types.Material,
) -> bpy.types.Object:
    before = set(bpy.context.scene.objects)
    result = bpy.ops.wm.ply_import(filepath=str(path))
    if "FINISHED" not in result:
        raise RuntimeError(f"Blender failed to import {path}")
    created = [obj for obj in bpy.context.scene.objects if obj not in before]
    if len(created) != 1 or created[0].type != "MESH":
        raise RuntimeError(f"expected one mesh from {path}, got {len(created)} objects")
    obj = created[0]
    obj.name = f"Hero.Vendor.{path.stem}"
    obj.data.name = f"Hero.Vendor.{path.stem}"
    assign_material(obj, material_value)
    for polygon in obj.data.polygons:
        polygon.use_smooth = True
    obj["vendor_mesh"] = path.name
    return obj


def import_bruno_vehicle(
    path: Path,
    materials: dict[str, bpy.types.Material],
    parent: bpy.types.Object,
) -> dict[str, bpy.types.Object]:
    before = set(bpy.context.scene.objects)
    result = bpy.ops.import_scene.gltf(filepath=str(path))
    if "FINISHED" not in result:
        raise RuntimeError(f"Blender failed to import Bruno benchmark vehicle {path}")
    created = [obj for obj in bpy.context.scene.objects if obj not in before]
    meshes = [obj for obj in created if obj.type == "MESH"]
    expected_meshes = {
        "backLights",
        "cellsCage.003",
        "cellsEnergy.003",
        "cellsCage.004",
        "cellsEnergy.004",
        "cellsCage.005",
        "cellsEnergy.005",
        "common",
        "energy.001",
        "headlights.001",
        "stopLights.001",
        "wheel.006",
        "wheelPainted",
        "wheelGuard.001",
        "wheelSuspension.002",
    }
    if not expected_meshes.issubset({obj.name for obj in meshes}):
        missing = sorted(expected_meshes - {obj.name for obj in meshes})
        raise RuntimeError(f"Bruno vehicle is missing expected meshes: {missing}")
    result_by_name: dict[str, bpy.types.Object] = {}
    remove_names = {
        "backLights",
        "blinkerLeft.001",
        "blinkerRight.001",
        "headlights.001",
        "stopLights.001",
        "wheel.006",
        "wheelPainted",
        "wheelGuard.001",
        "wheelSuspension.002",
    }
    material_map = {
        "bodyPainted.001": materials["porcelain"],
        "energy.001": materials["emissive_apricot"],
        "cellsCage.003": materials["fog"],
        "cellsCage.004": materials["fog"],
        "cellsCage.005": materials["fog"],
        "cellsEnergy.003": materials["cyan"],
        "cellsEnergy.004": materials["cyan"],
        "cellsEnergy.005": materials["cyan"],
    }
    chassis = next(
        (obj for obj in created if obj.type == "EMPTY" and obj.name == "chassis.001"),
        None,
    )
    if chassis is None:
        raise RuntimeError("Bruno vehicle is missing its chassis hierarchy")
    wheel_guard_source = next(
        (obj for obj in meshes if obj.name == "wheelGuard.001"),
        None,
    )
    if wheel_guard_source is None:
        raise RuntimeError("Bruno vehicle is missing its wheel-guard fairing topology")
    wheel_guard_data = wheel_guard_source.data.copy()

    palette_material = bpy.data.materials.get("palette")
    palette_image = bpy.data.images.get("palette")
    if palette_material is None or palette_image is None:
        raise RuntimeError("Bruno vehicle is missing its palette material")
    palette_material.name = "Hero.Derivative.Palette"
    palette_image.name = "Hero.Derivative.Palette"
    palette_pixels = list(palette_image.pixels)
    derivative_palette = (
        (0.025, 0.055, 0.070),
        (0.075, 0.150, 0.180),
        (0.180, 0.310, 0.350),
        (0.390, 0.600, 0.670),
        (0.620, 0.710, 0.730),
        (0.780, 0.825, 0.825),
        (0.900, 0.875, 0.800),
        (1.000, 0.610, 0.360),
    )
    for pixel_index in range(0, len(palette_pixels), 4):
        red, green, blue = palette_pixels[pixel_index : pixel_index + 3]
        luminance = red * 0.2126 + green * 0.7152 + blue * 0.0722
        if max(red, green, blue) < 0.015:
            mapped = derivative_palette[0]
        elif red > green * 1.45 and red > blue * 1.45:
            mapped = derivative_palette[7]
        else:
            mapped = derivative_palette[
                min(6, max(1, int(round(luminance * 6.0))))
            ]
        palette_pixels[pixel_index : pixel_index + 4] = (*mapped, 1.0)
    palette_image.pixels[:] = palette_pixels
    palette_image.pack()
    palette_surface = palette_material.node_tree.nodes.get("Principled BSDF")
    if palette_surface is not None:
        set_principled_input(palette_surface, "Metallic", 0.24)
        set_principled_input(palette_surface, "Roughness", 0.34)
        set_principled_input(palette_surface, "Coat Weight", 0.24)

    for obj in created:
        if obj.type == "MESH" and obj.name in remove_names:
            bpy.data.objects.remove(obj, do_unlink=True)
            continue
        if obj.type != "MESH":
            continue
        original_name = obj.name
        obj.name = (
            "Hero.Hull.Primary"
            if original_name == "bodyPainted.001"
            else "Hero.Hull.Detail"
            if original_name == "common"
            else f"Hero.Derivative.{original_name}"
        )
        obj.data.name = obj.name
        for polygon in obj.data.polygons:
            polygon.use_smooth = True
        value = material_map.get(original_name)
        if value is not None:
            assign_material(obj, value)
        result_by_name[original_name] = obj
    if not {"bodyPainted.001", "common", "energy.001"}.issubset(result_by_name):
        raise RuntimeError("Bruno vehicle import did not preserve its primary visual hierarchy")

    chassis.name = "Hero.Derivative.Core"
    chassis.parent = parent
    chassis.rotation_mode = "QUATERNION"
    chassis.rotation_quaternion = (1.0, 0.0, 0.0, 0.0)
    chassis.scale = (0.96, 0.85, 0.55)
    chassis.location = (0.0, 0.0, 0.0)
    chassis["source_asset"] = "Bruno Simon Folio 2025 default vehicle"
    chassis["source_license"] = "MIT"

    guard_positions = (
        ("Front.Port", 0.87177, 0.69863),
        ("Front.Starboard", 0.87177, -0.69863),
        ("Rear.Port", -0.87177, 0.69863),
        ("Rear.Starboard", -0.87177, -0.69863),
    )
    for guard_name, source_x, source_y in guard_positions:
        guard_mesh = wheel_guard_data.copy()
        guard = bpy.data.objects.new(f"Hero.PodFairing.{guard_name}", guard_mesh)
        bpy.context.scene.collection.objects.link(guard)
        guard.data.name = guard.name
        guard.parent = chassis
        guard.location = (source_x, source_y, -0.41711)
        if source_y < 0:
            guard.scale.y = -1
        for polygon in guard_mesh.polygons:
            polygon.use_smooth = True
        assign_material(guard, materials["porcelain"])
        guard["derivative_role"] = "hover-pod-fairing"


    for obj in list(bpy.data.objects):
        if obj.type == "EMPTY" and obj.name.startswith("wheelContainer"):
            bpy.data.objects.remove(obj, do_unlink=True)
    return result_by_name


def bevelled_cube(
    name: str,
    location: tuple[float, float, float],
    scale: tuple[float, float, float],
    material_value: bpy.types.Material,
    parent: bpy.types.Object,
    bevel: float,
) -> bpy.types.Object:
    bpy.ops.mesh.primitive_cube_add(location=location)
    obj = bpy.context.object
    obj.name = name
    obj.data.name = name
    obj.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    modifier = obj.modifiers.new("premium-edge-radius", "BEVEL")
    modifier.width = bevel
    modifier.segments = 5
    modifier.limit_method = "ANGLE"
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.modifier_apply(modifier=modifier.name)
    for polygon in obj.data.polygons:
        polygon.use_smooth = True
    assign_material(obj, material_value)
    parent_keep_world(obj, parent)
    return obj


def lofted_shell(
    name: str,
    sections: tuple[tuple[float, float, float, float], ...],
    material_value: bpy.types.Material,
    parent: bpy.types.Object,
    *,
    radial_segments: int = 64,
    z_offset: float = 0.0,
    cross_section_power: float = 2.0,
) -> bpy.types.Object:
    if len(sections) < 3 or radial_segments < 16:
        raise RuntimeError("a premium loft needs at least three sections and 16 radial segments")
    vertices: list[tuple[float, float, float]] = []
    faces: list[tuple[int, ...]] = []
    for x, center_y, radius_y, radius_z in sections:
        for index in range(radial_segments):
            angle = index * math.tau / radial_segments
            sin_value = math.sin(angle)
            cos_value = math.cos(angle)
            exponent = 2.0 / cross_section_power
            vertices.append(
                (
                    x,
                    center_y
                    + math.copysign(abs(sin_value) ** exponent, sin_value) * radius_y,
                    z_offset
                    + math.copysign(abs(cos_value) ** exponent, cos_value) * radius_z,
                )
            )
    for section_index in range(len(sections) - 1):
        start = section_index * radial_segments
        following = start + radial_segments
        for index in range(radial_segments):
            next_index = (index + 1) % radial_segments
            faces.append(
                (
                    start + index,
                    following + index,
                    following + next_index,
                    start + next_index,
                )
            )
    front_center = len(vertices)
    vertices.append((sections[0][0], sections[0][1], z_offset))
    rear_center = len(vertices)
    vertices.append((sections[-1][0], sections[-1][1], z_offset))
    for index in range(radial_segments):
        next_index = (index + 1) % radial_segments
        faces.append((front_center, next_index, index))
        rear_start = (len(sections) - 1) * radial_segments
        faces.append((rear_center, rear_start + index, rear_start + next_index))

    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(vertices, [], faces)
    mesh.update(calc_edges=True)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(obj)
    for polygon in mesh.polygons:
        polygon.use_smooth = True
    assign_material(obj, material_value)
    parent_keep_world(obj, parent)
    return obj


def lofted_canopy(
    name: str,
    sections: tuple[tuple[float, float, float, float], ...],
    material_value: bpy.types.Material,
    parent: bpy.types.Object,
    *,
    lateral_segments: int = 48,
) -> bpy.types.Object:
    if len(sections) < 3 or lateral_segments < 16:
        raise RuntimeError("a framed canopy needs at least three sections and 16 lateral segments")
    vertices: list[tuple[float, float, float]] = []
    faces: list[tuple[int, ...]] = []
    ring_size = lateral_segments + 1
    for x, base_y, height, half_width in sections:
        for index in range(ring_size):
            lateral = -1.0 + (index / lateral_segments) * 2.0
            arch = max(0.0, 1.0 - lateral * lateral) ** 0.58
            vertices.append((x, base_y + height * arch, lateral * half_width))
    for section_index in range(len(sections) - 1):
        start = section_index * ring_size
        following = start + ring_size
        for index in range(lateral_segments):
            faces.append(
                (
                    start + index,
                    following + index,
                    following + index + 1,
                    start + index + 1,
                )
            )
        faces.append((start, start + lateral_segments, following + lateral_segments, following))
    faces.append(tuple(reversed(range(ring_size))))
    final_start = (len(sections) - 1) * ring_size
    faces.append(tuple(final_start + index for index in range(ring_size)))

    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(vertices, [], faces)
    mesh.update(calc_edges=True)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(obj)
    for polygon in mesh.polygons:
        polygon.use_smooth = True
    assign_material(obj, material_value)
    parent_keep_world(obj, parent)
    return obj


def cylinder(
    name: str,
    location: tuple[float, float, float],
    radius: float,
    depth: float,
    material_value: bpy.types.Material,
    parent: bpy.types.Object,
    *,
    vertices: int = 64,
) -> bpy.types.Object:
    bpy.ops.mesh.primitive_cylinder_add(
        vertices=vertices,
        radius=radius,
        depth=depth,
        location=location,
        rotation=(0.0, math.pi / 2, 0.0),
    )
    obj = bpy.context.object
    obj.name = name
    obj.data.name = name
    for polygon in obj.data.polygons:
        polygon.use_smooth = True
    assign_material(obj, material_value)
    parent_keep_world(obj, parent)
    return obj


def uv_sphere(
    name: str,
    location: tuple[float, float, float],
    scale: tuple[float, float, float],
    material_value: bpy.types.Material,
    parent: bpy.types.Object,
) -> bpy.types.Object:
    bpy.ops.mesh.primitive_uv_sphere_add(
        segments=32,
        ring_count=16,
        location=location,
    )
    obj = bpy.context.object
    obj.name = name
    obj.data.name = name
    obj.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    for polygon in obj.data.polygons:
        polygon.use_smooth = True
    assign_material(obj, material_value)
    parent_keep_world(obj, parent)
    return obj


def torus(
    name: str,
    location: tuple[float, float, float],
    major_radius: float,
    minor_radius: float,
    material_value: bpy.types.Material,
    parent: bpy.types.Object,
) -> bpy.types.Object:
    bpy.ops.mesh.primitive_torus_add(
        major_radius=major_radius,
        minor_radius=minor_radius,
        major_segments=64,
        minor_segments=16,
        location=location,
        rotation=(0.0, math.pi / 2, 0.0),
    )
    obj = bpy.context.object
    obj.name = name
    obj.data.name = name
    for polygon in obj.data.polygons:
        polygon.use_smooth = True
    assign_material(obj, material_value)
    parent_keep_world(obj, parent)
    return obj


def build_derivative_vehicle(
    materials: dict[str, bpy.types.Material],
    benchmark_vehicle: Path,
) -> tuple[bpy.types.Object, dict[str, bpy.types.Object]]:
    root = create_empty("Ship.Root")
    motion = create_empty("Ship.Motion", root)
    visual = create_empty("Ship.Visual", motion)
    visual.scale = HERO_PROPORTIONS
    # Bruno's source points its headlights along +X and uses Blender Z-up.
    # Preserve that source frame. Atlas-authored additions are built under a
    # separate logical Y-up frame and rotated once after authoring.
    imported = import_bruno_vehicle(benchmark_vehicle, materials, visual)
    visual = create_empty("Hero.AtlasFrame", visual)

    lofted_canopy(
        "Hero.Canopy",
        (
            (0.18, 0.46, 0.035, 0.31),
            (0.40, 0.45, 0.085, 0.32),
            (0.62, 0.41, 0.12, 0.29),
            (0.82, 0.36, 0.095, 0.24),
            (0.98, 0.30, 0.025, 0.16),
        ),
        materials["glass"],
        visual,
        lateral_segments=64,
    )
    bevelled_cube(
        "Hero.Nose.Panel",
        (1.15, 0.34, 0.0),
        (0.24, 0.016, 0.24),
        materials["sky"],
        visual,
        0.06,
    )
    for side_name, side_position in (("Port", -0.34), ("Starboard", 0.34)):
        frame = bevelled_cube(
            f"Hero.CanopyFrame.{side_name}",
            (0.60, 0.51, side_position),
            (0.38, 0.014, 0.014),
            materials["titanium"],
            visual,
            0.010,
        )
        frame.rotation_euler[1] = 0.10
    pod_positions = (
        ("Front.Port", 0.84, -0.57),
        ("Front.Starboard", 0.84, 0.57),
        ("Rear.Port", -0.84, -0.57),
        ("Rear.Starboard", -0.84, 0.57),
    )
    for pod_name, pod_x, pod_z in pod_positions:
        pod = create_empty(f"Hero.AttitudePod.{pod_name}", visual, (pod_x, -0.23, pod_z))
        strut = bevelled_cube(
            f"Hero.PodStrut.{pod_name}",
            (pod_x, -0.06, pod_z * 0.82),
            (0.17, 0.055, 0.085),
            materials["titanium"],
            visual,
            0.025,
        )
        strut.rotation_euler[0] = 0.045 if pod_z > 0 else -0.045
        lofted_shell(
            f"Hero.AttitudePod.Shell.{pod_name}",
            (
                (pod_x - 0.25, -0.23, 0.075, 0.075),
                (pod_x - 0.16, -0.23, 0.12, 0.115),
                (pod_x + 0.04, -0.23, 0.135, 0.13),
                (pod_x + 0.20, -0.23, 0.105, 0.10),
                (pod_x + 0.27, -0.23, 0.035, 0.035),
            ),
            materials["pearl"],
            pod,
            radial_segments=48,
            z_offset=pod_z,
            cross_section_power=2.5,
        )
        bevelled_cube(
            f"Hero.AttitudePod.Inset.{pod_name}",
            (pod_x + 0.02, -0.315, pod_z),
            (0.13, 0.026, 0.075),
            materials["fog"],
            pod,
            0.025,
        )
        torus(
            f"Hero.AttitudePod.Ring.{pod_name}",
            (pod_x + 0.205, -0.23, pod_z),
            0.092,
            0.018,
            materials["emissive_apricot"],
            pod,
        )

    bevelled_cube(
        "Hero.Dorsal.Panel",
        (-0.20, 0.40, 0.0),
        (0.28, 0.016, 0.22),
        materials["pearl"],
        visual,
        0.06,
    )
    bevelled_cube(
        "Hero.ServiceBay.Dorsal",
        (-0.22, 0.43, 0.0),
        (0.18, 0.012, 0.13),
        materials["fog"],
        visual,
        0.035,
    )
    for marker_index, marker_x in enumerate((-0.38, -0.26, -0.14, -0.02)):
        bevelled_cube(
            f"Hero.ServiceBay.Marker.{marker_index + 1}",
            (marker_x, 0.451, 0.0),
            (0.028, 0.005, 0.085),
            materials["apricot"] if marker_index == 0 else materials["pearl"],
            visual,
            0.008,
        )
    for side_name, side_position in (("Port", -0.54), ("Starboard", 0.54)):
        bevelled_cube(
            f"Hero.SidePanel.{side_name}",
            (0.18, 0.02, side_position),
            (0.23, 0.075, 0.014),
            materials["sky"],
            visual,
            0.05,
        )

    sensor = create_empty("Hero.Sensor", visual, (1.48, 0.02, 0.0))
    cylinder(
        "Hero.Sensor.Lens",
        (1.55, 0.02, 0.0),
        0.09,
        0.10,
        materials["cyan"],
        sensor,
        vertices=48,
    )

    gimbal = create_empty("Hero.EngineGimbal.Center", visual, (-1.06, 0.02, 0.0))
    cluster = create_empty("Hero.Propulsion.Cluster", gimbal)
    create_empty("Hero.BoostAnchor", cluster, (-0.50, 0.0, 0.0))
    nozzle_locations = {
        "Hero.Nozzle.Top": (-0.34, 0.26, 0.0),
        "Hero.Nozzle.Bottom": (-0.34, -0.26, 0.0),
        "Hero.Nozzle.Port": (-0.34, 0.0, -0.28),
        "Hero.Nozzle.Starboard": (-0.34, 0.0, 0.28),
    }
    for group_name, location in nozzle_locations.items():
        create_empty(group_name, cluster, location)

    cylinder(
        "Hero.MainEngine.Shroud",
        (-1.27, 0.02, 0.0),
        0.31,
        0.48,
        materials["titanium"],
        cluster,
    )
    torus(
        "Hero.MainEngine.Collar.Front",
        (-1.10, 0.02, 0.0),
        0.305,
        0.045,
        materials["pearl"],
        cluster,
    )
    torus(
        "Hero.MainEngine.Collar.Rear",
        (-1.43, 0.02, 0.0),
        0.265,
        0.035,
        materials["apricot"],
        cluster,
    )
    cylinder(
        "Hero.MainEngine.Throat",
        (-1.49, 0.02, 0.0),
        0.22,
        0.18,
        materials["nozzle"],
        cluster,
    )
    torus(
        "Hero.MainEngine.EmissiveRing",
        (-1.57, 0.02, 0.0),
        0.19,
        0.028,
        materials["emissive_apricot"],
        cluster,
    )
    for engine_name, y, z in (
        ("Top", 0.28, 0.0),
        ("Bottom", -0.24, 0.0),
        ("Port", 0.02, -0.29),
        ("Starboard", 0.02, 0.29),
    ):
        cylinder(
            f"Hero.ManeuverEngine.{engine_name}",
            (-1.38, y, z),
            0.095,
            0.24,
            materials["nozzle"],
            cluster,
            vertices=48,
        )

    airbrake_top = bevelled_cube(
        "Hero.Airbrake.Top",
        (-0.52, 0.37, -0.20),
        (0.18, 0.014, 0.10),
        materials["apricot"],
        visual,
        0.055,
    )
    airbrake_top.rotation_euler[2] = 0.04
    airbrake_bottom = bevelled_cube(
        "Hero.Airbrake.Bottom",
        (-0.52, 0.37, 0.20),
        (0.18, 0.014, 0.10),
        materials["pearl"],
        visual,
        0.055,
    )
    airbrake_bottom.rotation_euler[2] = -0.04

    for side_name, side_position in (
        ("Port", -0.57),
        ("Starboard", 0.57),
    ):
        bevelled_cube(
            f"Hero.SignalBand.{side_name}",
            (-0.20, 0.02, side_position),
            (0.30, 0.012, 0.010),
            materials["emissive_apricot"],
            visual,
            0.008,
        )

    torus(
        "Hero.ReactorGlowRing",
        (-1.33, 0.02, 0.0),
        0.205,
        0.028,
        materials["cyan"],
        visual,
    )
    uv_sphere(
        "Hero.ReactorCore",
        (-1.34, 0.02, 0.0),
        (0.15, 0.15, 0.15),
        materials["cyan"],
        visual,
    )
    uv_sphere(
        "Hero.NavLight.Port",
        (-0.58, 0.02, -0.69),
        (0.035, 0.035, 0.035),
        materials["cyan"],
        visual,
    )
    uv_sphere(
        "Hero.NavLight.Starboard",
        (-0.58, 0.02, 0.69),
        (0.035, 0.035, 0.035),
        materials["emissive_apricot"],
        visual,
    )
    uv_sphere(
        "Hero.RCS.Left",
        (0.22, 0.05, -0.79),
        (0.048, 0.035, 0.035),
        materials["cyan"],
        visual,
    )
    uv_sphere(
        "Hero.RCS.Right",
        (0.22, 0.05, 0.79),
        (0.048, 0.035, 0.035),
        materials["cyan"],
        visual,
    )

    visual.rotation_mode = "XYZ"
    visual.rotation_euler = (math.pi / 2, 0.0, 0.0)

    root["atlas_candidate_asset"] = "hero-scout/v7"
    root["art_direction"] = "premium-light-retrofuturist-research-skiff"
    root["animation_strategy"] = "code-driven-visual-vehicle"
    root["source_asset"] = "Bruno Simon Folio 2025 default vehicle"
    root["source_license"] = "MIT"
    root["atlas_derivative"] = (
        "licensed mother geometry, spacecraft silhouette conversion, Atlas palette, "
        "flight rig hierarchy, and real-time PBR rebuild"
    )
    return root, imported


def look_at(camera: bpy.types.Object, target: tuple[float, float, float]) -> None:
    direction = Vector(target) - camera.location
    camera.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()


def render_review(output_dir: Path, root: bpy.types.Object) -> None:
    output_dir.mkdir(parents=True, exist_ok=True)
    scene = bpy.context.scene
    scene.render.engine = "BLENDER_EEVEE_NEXT"
    scene.render.resolution_x = 1280
    scene.render.resolution_y = 960
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.film_transparent = False
    scene.render.image_settings.color_mode = "RGBA"
    scene.view_settings.look = "AgX - Medium High Contrast"
    world = bpy.data.worlds.new("Atlas Review World")
    world.use_nodes = True
    world.node_tree.nodes["Background"].inputs["Color"].default_value = (
        0.002,
        0.006,
        0.012,
        1.0,
    )
    world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.075
    scene.world = world

    camera_data = bpy.data.cameras.new("Atlas Review Camera")
    camera = bpy.data.objects.new("Atlas Review Camera", camera_data)
    scene.collection.objects.link(camera)
    camera.data.lens = 66
    scene.camera = camera

    def area(name: str, location, energy: float, color, size: float) -> None:
        data = bpy.data.lights.new(name, "AREA")
        data.energy = energy
        data.color = color
        data.shape = "DISK"
        data.size = size
        obj = bpy.data.objects.new(name, data)
        obj.location = location
        scene.collection.objects.link(obj)
        look_at(obj, (0.0, 0.0, 0.08))

    area("Atlas Key", (-3.5, 4.6, 4.2), 850.0, (0.82, 0.93, 1.0), 4.2)
    area("Atlas Rim", (3.6, 2.8, -4.2), 1150.0, (0.25, 0.64, 1.0), 3.0)
    area("Atlas Warm Accent", (2.4, -0.5, 3.6), 620.0, (1.0, 0.35, 0.14), 2.8)

    views = {
        "hero-front-three-quarter": (4.8, -3.2, 2.8),
        "hero-rear-three-quarter": (-4.7, 3.0, 2.8),
        "hero-top-three-quarter": (1.7, 3.2, 5.5),
        "hero-port-profile": (0.0, -6.4, 1.0),
    }
    root.rotation_euler = (0.0, 0.0, 0.0)
    for name, position in views.items():
        camera.location = position
        look_at(camera, (0.0, 0.0, 0.08))
        scene.render.filepath = str(output_dir / f"{name}.png")
        bpy.ops.render.render(write_still=True)

    camera.data.lens = 88
    camera.location = (2.5, -3.0, 1.8)
    look_at(camera, (0.45, 0.0, 0.10))
    scene.render.filepath = str(output_dir / "hero-material-close.png")
    bpy.ops.render.render(write_still=True)


def main() -> None:
    args = parse_args()
    benchmark_vehicle = Path(args.benchmark_vehicle).resolve()
    benchmark_visual_vehicle = Path(args.benchmark_visual_vehicle).resolve()
    benchmark_license = Path(args.benchmark_license).resolve()
    blend_output = Path(args.blend_output).resolve()
    glb_output = Path(args.glb_output).resolve()
    manifest_output = Path(args.manifest_output).resolve()
    script_path = Path(__file__).resolve()
    review_dir = Path(args.review_dir).resolve() if args.review_dir else None
    require_benchmark_source(
        benchmark_vehicle,
        benchmark_visual_vehicle,
        benchmark_license,
    )
    for output in (blend_output, glb_output, manifest_output):
        output.parent.mkdir(parents=True, exist_ok=True)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version = 0
    materials = build_materials()
    root, _ = build_derivative_vehicle(materials, benchmark_vehicle)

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
        export_extras=True,
    )

    meshes = [obj for obj in bpy.context.scene.objects if obj.type == "MESH"]
    hull_dimensions = combined_dimensions([
        bpy.data.objects["Hero.Hull.Primary"],
        bpy.data.objects["Hero.Hull.Detail"],
    ])
    overall_dimensions = combined_dimensions(meshes)
    manifest = {
            "version": "atlas-candidate-hero-scout/v7",
            "deterministicClaim": False,
            "artDirection": "premium-light-retrofuturist-research-skiff",
            "palette": {
                "family": "porcelain-fog-sky-apricot",
                "bodyLightnessFloor": 0.70,
            },
            "proportions": {
                "length": HERO_PROPORTIONS[0],
                "height": HERO_PROPORTIONS[1],
                "width": HERO_PROPORTIONS[2],
            },
            "coordinateFrame": {
                "forward": "+X",
                "up": "+Y",
                "exhaust": "-X",
                "sourceTransform": "Bruno +X/+Z -> Atlas +X/+Y",
            },
            "designMetrics": {
                "hullLength": round(hull_dimensions[0], 6),
                "hullHeight": round(hull_dimensions[2], 6),
                "hullWidth": round(hull_dimensions[1], 6),
                "lengthToHeight": round(
                    hull_dimensions[0] / hull_dimensions[2],
                    6,
                ),
                "overallLength": round(overall_dimensions[0], 6),
                "overallHeight": round(overall_dimensions[2], 6),
                "overallWidth": round(overall_dimensions[1], 6),
            },
            "primaryForms": [
                "compact-layered-research-hull",
                "short-wide-directional-silhouette",
                "framed-integrated-glass-cockpit",
                "four-corner-attitude-engine-pods",
                "layered-service-panels",
                "single-large-boost-engine",
                "mechanical-service-detail",
            ],
            "motionSystems": [
                "assisted-body-response",
                "propulsion-cluster-gimbal",
                "sequential-dorsal-airbrakes",
                "reactor-energy-sequence",
                "sensor-focus",
                "main-and-boost-exhaust",
                "attitude-thrusters",
            ],
            "provenance": {
                "source": "Folio 2025 default vehicle by Bruno Simon",
                "license": "MIT",
                "intent": "renderer-decision-isolated attributed spacecraft derivative",
                "derivativeNote": "Bruno's MIT vehicle geometry and palette topology are retained as a licensed mother asset. Atlas removes automotive systems and adds a spacecraft silhouette, flight rig, propulsion pods, research modules, materials, and animation behavior. Bruno's runtime code is retained only as an auditable reference and is not imported at runtime.",
            },
            "derivativeSource": {
                "role": "licensed-mother-asset",
                "name": "Folio 2025 default vehicle",
                "author": "Bruno Simon",
                "license": "MIT",
                "sourceUrl": "https://github.com/brunosimon/folio-2025",
                "attributionRequired": True,
                "retainedGeometry": [
                    "bodyPainted.001",
                    "common",
                    "energy.001",
                    "cellsCage.003",
                    "cellsCage.004",
                    "cellsCage.005",
                    "cellsEnergy.003",
                    "cellsEnergy.004",
                    "cellsEnergy.005",
                    "wheelGuard.001",
                ],
                "removedVehicleSystems": [
                    "wheels",
                    "road-wheel-tires",
                    "suspension",
                    "automotive-headlights",
                    "automotive-stop-lights",
                    "automotive-blinkers",
                ],
                "files": {
                    "vehicle": {
                        "path": "assets/source/vendor/bruno-folio-2025/default.glb",
                        "sha256": sha256(benchmark_vehicle),
                        "bytes": benchmark_vehicle.stat().st_size,
                    },
                    "visualVehicle": {
                        "path": "assets/source/vendor/bruno-folio-2025/VisualVehicle.js",
                        "sha256": sha256(benchmark_visual_vehicle),
                        "bytes": benchmark_visual_vehicle.stat().st_size,
                    },
                    "license": {
                        "path": "assets/source/vendor/bruno-folio-2025/LICENSE.md",
                        "sha256": sha256(benchmark_license),
                        "bytes": benchmark_license.stat().st_size,
                    },
                },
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
                "path": "scripts/build-atlas-premium-hero-skiff.py",
                "sha256": sha256(script_path),
            },
            "metrics": {
                "meshes": len(meshes),
                "materials": len(
                    {slot.name for obj in meshes for slot in obj.data.materials}
                ),
                "vertices": sum(len(obj.data.vertices) for obj in meshes),
            },
        }
    manifest_output.write_text(
        json.dumps(manifest, indent=2) + "\n", encoding="utf-8"
    )
    if review_dir is not None:
        render_review(review_dir, root)
    print(json.dumps(manifest, indent=2))


if __name__ == "__main__":
    main()
