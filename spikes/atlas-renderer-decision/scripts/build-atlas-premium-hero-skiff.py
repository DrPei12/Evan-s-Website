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
VENDOR_RETAINED_MESHES = 76
VENDOR_DISCARDED_MESHES = (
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


def parse_args() -> argparse.Namespace:
    argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    parser = argparse.ArgumentParser()
    parser.add_argument("--vendor-archive", required=True)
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
            (0.62, 0.75, 0.82, 1.0),
            metallic=0.14,
            roughness=0.31,
            coat=0.32,
        ),
        "pearl": material(
            "Hero.Pearl",
            (0.78, 0.82, 0.80, 1.0),
            metallic=0.06,
            roughness=0.34,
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
        "apricot": material(
            "Hero.Accent.Apricot",
            (1.0, 0.61, 0.36, 1.0),
            metallic=0.04,
            roughness=0.31,
            coat=0.24,
        ),
        "glass": material(
            "Hero.Glass.Sky",
            (0.06, 0.28, 0.44, 1.0),
            metallic=0.06,
            roughness=0.18,
            coat=0.66,
            transmission=0.12,
            alpha=0.76,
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


def import_vendor_vehicle(
    source_root: Path,
    materials: dict[str, bpy.types.Material],
) -> tuple[bpy.types.Object, dict[str, bpy.types.Object]]:
    bindings = pbrt_material_bindings(source_root / "scene-v4.pbrt")
    source_material_map = {
        "RoughAluminium": materials["porcelain"],
        "RoughSteel": materials["titanium"],
        "DarkPlastic": materials["fog"],
        "DarkRubber": materials["nozzle"],
        "Glass": materials["glass"],
        "Leather": materials["pearl"],
        "PinkLeather": materials["apricot"],
        "RedLeather": materials["apricot"],
        "BrightPinkLeather": materials["emissive_apricot"],
        "Black": materials["nozzle"],
        "Backdrop": materials["fog"],
    }
    root = create_empty("Ship.Root")
    motion = create_empty("Ship.Motion", root)
    visual = create_empty("Ship.Visual", motion)
    # The CC0 source points its bubble cockpit along -X and its exhaust bells
    # along +X. Preserve that authored frame so all Atlas propulsion anchors
    # share the real +X exhaust side; the runtime adapter maps -X to flight -Z.
    imported: dict[str, bpy.types.Object] = {}
    for ply_path in sorted((source_root / "models").glob("Mesh*.ply")):
        if ply_path.stem in VENDOR_DISCARDED_MESHES:
            continue
        source_material = bindings[ply_path.name]
        value = source_material_map.get(source_material)
        if value is None:
            raise RuntimeError(f"no Atlas material mapping for {source_material}")
        if ply_path.name == "Mesh043.ply":
            value = materials["emissive_apricot"]
        elif ply_path.name == "Mesh029.ply":
            value = materials["cyan"]
        obj = imported_mesh(ply_path, value)
        parent_keep_world(obj, visual)
        imported[ply_path.stem] = obj

    imported["Mesh001"].name = "Hero.Canopy"
    imported["Mesh001"].data.name = "Hero.Canopy"
    imported["Mesh056"].name = "Hero.Hull.Detail"
    imported["Mesh019"].name = "Hero.Sensor"

    gimbal = create_empty("Hero.EngineGimbal.Center", visual, (0.58, 0.733, 0.0))
    cluster = create_empty("Hero.Propulsion.Cluster", gimbal)
    create_empty("Hero.BoostAnchor", cluster, (0.64, 0.0, 0.0))
    nozzle_locations = {
        "Hero.Nozzle.Top": (0.37, 0.382, 0.0),
        "Hero.Nozzle.Bottom": (0.37, -0.383, 0.0),
        "Hero.Nozzle.Port": (0.37, 0.0, -0.36),
        "Hero.Nozzle.Starboard": (0.37, 0.0, 0.36),
    }
    for group_name, location in nozzle_locations.items():
        create_empty(group_name, cluster, location)

    airbrake_top = bevelled_cube(
        "Hero.Airbrake.Top",
        (0.12, 1.29, 0.0),
        (0.22, 0.02, 0.18),
        materials["apricot"],
        visual,
        0.055,
    )
    airbrake_top.rotation_euler[2] = 0.04
    airbrake_bottom = bevelled_cube(
        "Hero.Airbrake.Bottom",
        (0.12, 0.16, 0.0),
        (0.22, 0.02, 0.18),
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
            (0.12, 0.82, side_position),
            (0.12, 0.012, 0.010),
            materials["emissive_apricot"],
            visual,
            0.008,
        )

    torus(
        "Hero.ReactorGlowRing",
        (0.69, 0.733, 0.0),
        0.205,
        0.028,
        materials["cyan"],
        visual,
    )
    uv_sphere(
        "Hero.ReactorCore",
        (0.70, 0.733, 0.0),
        (0.15, 0.15, 0.15),
        materials["cyan"],
        visual,
    )
    uv_sphere(
        "Hero.NavLight.Port",
        (-0.42, 0.82, -0.50),
        (0.035, 0.035, 0.035),
        materials["cyan"],
        visual,
    )
    uv_sphere(
        "Hero.NavLight.Starboard",
        (-0.42, 0.82, 0.50),
        (0.035, 0.035, 0.035),
        materials["emissive_apricot"],
        visual,
    )
    uv_sphere(
        "Hero.RCS.Left",
        (0.18, 0.95, -0.70),
        (0.048, 0.035, 0.035),
        materials["cyan"],
        visual,
    )
    uv_sphere(
        "Hero.RCS.Right",
        (0.18, 0.95, 0.70),
        (0.048, 0.035, 0.035),
        materials["cyan"],
        visual,
    )

    root["atlas_candidate_asset"] = "hero-scout/v3"
    root["art_direction"] = "premium-light-retrofuturist-research-skiff"
    root["animation_strategy"] = "code-driven-visual-vehicle"
    root["source_asset"] = "4060.b Spaceship by thecali"
    root["source_license"] = "CC0-1.0"
    root["atlas_derivative"] = "palette, rig hierarchy, and real-time PBR rebuild"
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
    camera.data.lens = 58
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
        look_at(obj, (0.0, 0.7, 0.0))

    area("Atlas Key", (-3.5, 4.6, 4.2), 850.0, (0.82, 0.93, 1.0), 4.2)
    area("Atlas Rim", (3.6, 2.8, -4.2), 1150.0, (0.25, 0.64, 1.0), 3.0)
    area("Atlas Warm Accent", (2.4, -0.5, 3.6), 620.0, (1.0, 0.35, 0.14), 2.8)

    views = {
        "hero-front-three-quarter": (-4.0, 2.7, 3.7),
        "hero-rear-three-quarter": (4.0, 2.6, 3.5),
        "hero-top-three-quarter": (-1.3, 4.8, 3.5),
        "hero-port-profile": (-0.4, 1.9, -5.2),
    }
    root.rotation_euler = (0.0, 0.0, 0.0)
    for name, position in views.items():
        camera.location = position
        look_at(camera, (0.0, 0.72, 0.0))
        scene.render.filepath = str(output_dir / f"{name}.png")
        bpy.ops.render.render(write_still=True)

    camera.data.lens = 82
    camera.location = (-1.5, 1.65, 2.3)
    look_at(camera, (-0.15, 0.77, 0.0))
    scene.render.filepath = str(output_dir / "hero-material-close.png")
    bpy.ops.render.render(write_still=True)


def main() -> None:
    args = parse_args()
    archive = Path(args.vendor_archive).resolve()
    blend_output = Path(args.blend_output).resolve()
    glb_output = Path(args.glb_output).resolve()
    manifest_output = Path(args.manifest_output).resolve()
    script_path = Path(__file__).resolve()
    review_dir = Path(args.review_dir).resolve() if args.review_dir else None
    require_vendor_archive(archive)
    for output in (blend_output, glb_output, manifest_output):
        output.parent.mkdir(parents=True, exist_ok=True)

    with tempfile.TemporaryDirectory(prefix="atlas-hero-skiff-") as temporary:
        source_root = extract_vendor_archive(archive, Path(temporary))
        bpy.ops.wm.read_factory_settings(use_empty=True)
        materials = build_materials()
        root, _ = import_vendor_vehicle(source_root, materials)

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
        manifest = {
            "version": "atlas-candidate-hero-scout/v3",
            "deterministicClaim": False,
            "artDirection": "premium-light-retrofuturist-research-skiff",
            "palette": {
                "family": "porcelain-fog-sky-apricot",
                "bodyLightnessFloor": 0.62,
            },
            "primaryForms": [
                "professionally-authored-retrofuturist-hull",
                "continuous-bubble-canopy",
                "radial-propulsion-cluster",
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
                "source": "4060.b Spaceship by thecali, PBR conversion by Benedikt Bitterli",
                "license": "CC0-1.0",
                "intent": "renderer-decision-isolated premium hero vehicle derivative",
                "benchmarkNote": "Bruno Simon's public architecture was used as an interaction and asset-pipeline quality benchmark; no Bruno vehicle asset, texture, topology, or code was copied.",
            },
            "vendorSource": {
                "name": "4060.b Spaceship",
                "author": "thecali",
                "license": "CC0-1.0",
                "sourceUrl": "https://blendswap.com/blend/13489",
                "conversionUrl": "https://benedikt-bitterli.me/resources/pbrt-v4/spaceship.zip",
                "archive": {
                    "path": "assets/source/vendor/4060b-spaceship/spaceship-pbrt-v4.zip",
                    "sha256": sha256(archive),
                    "bytes": archive.stat().st_size,
                },
                "retainedMeshes": VENDOR_RETAINED_MESHES,
                "discardedMeshes": list(VENDOR_DISCARDED_MESHES),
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
