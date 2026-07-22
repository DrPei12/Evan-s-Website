from __future__ import annotations

import math
import sys
from pathlib import Path

import bpy
from mathutils import Vector


def arguments() -> list[str]:
    return sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []


def value(flag: str) -> Path:
    values = arguments()
    if flag not in values:
        raise RuntimeError(f"render-asset-review.py requires {flag}")
    return Path(values[values.index(flag) + 1]).resolve()


SHIP = value("--ship")
RELIC = value("--relic")
COARSE = value("--coarse")
GEOMETRY_1 = value("--geometry-1")
GEOMETRY_2 = value("--geometry-2")
COLLIDER = value("--collider")
SOURCE = value("--source")
OUTPUT = value("--output")
OUTPUT.mkdir(parents=True, exist_ok=True)


def clear_scene() -> None:
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)
    for data_collection in (
        bpy.data.meshes,
        bpy.data.curves,
        bpy.data.materials,
        bpy.data.cameras,
        bpy.data.lights,
        bpy.data.images,
    ):
        for value in list(data_collection):
            data_collection.remove(value)


def configure_scene() -> None:
    scene = bpy.context.scene
    scene.render.engine = "BLENDER_EEVEE_NEXT"
    scene.render.resolution_x = 768
    scene.render.resolution_y = 768
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGBA"
    scene.render.film_transparent = False
    scene.render.image_settings.color_depth = "8"
    scene.world.color = (0.0, 0.0, 0.0)
    scene.world.use_nodes = True
    world_background = scene.world.node_tree.nodes.get("Background")
    world_background.inputs["Color"].default_value = (0.0, 0.0, 0.0, 1.0)
    world_background.inputs["Strength"].default_value = 0.0
    scene.view_settings.look = "AgX - Medium High Contrast"
    scene.view_settings.exposure = 0.85
    scene.use_nodes = True
    nodes = scene.node_tree.nodes
    links = scene.node_tree.links
    nodes.clear()
    render_layers = nodes.new("CompositorNodeRLayers")
    glare = nodes.new("CompositorNodeGlare")
    glare.glare_type = "FOG_GLOW"
    glare.quality = "HIGH"
    glare.threshold = 1.05
    glare.size = 6
    composite = nodes.new("CompositorNodeComposite")
    links.new(render_layers.outputs["Image"], glare.inputs["Image"])
    links.new(glare.outputs["Image"], composite.inputs["Image"])


def import_glbs(paths: list[Path]) -> list[bpy.types.Object]:
    imported: list[bpy.types.Object] = []
    for path in paths:
        before = set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=str(path), import_pack_images=True)
        imported.extend(obj for obj in bpy.data.objects if obj not in before)
    for obj in imported:
        if obj.name.startswith("Collision."):
            obj.hide_render = True
    return imported


def mesh_bounds(
    objects: list[bpy.types.Object],
) -> tuple[Vector, float]:
    points: list[Vector] = []
    for obj in objects:
        if obj.type != "MESH" or obj.hide_render:
            continue
        points.extend(obj.matrix_world @ Vector(corner) for corner in obj.bound_box)
    if not points:
        raise RuntimeError("review scene contains no visible mesh bounds")
    minimum = Vector(
        (
            min(point.x for point in points),
            min(point.y for point in points),
            min(point.z for point in points),
        )
    )
    maximum = Vector(
        (
            max(point.x for point in points),
            max(point.y for point in points),
            max(point.z for point in points),
        )
    )
    center = (minimum + maximum) / 2
    radius = max((point - center).length for point in points)
    return center, radius


def look_at(obj: bpy.types.Object, target: Vector) -> None:
    obj.rotation_euler = (target - obj.location).to_track_quat("-Z", "Y").to_euler()


def camera_for(
    center: Vector,
    radius: float,
    angle_degrees: float,
    distance_multiplier: float,
    elevation: float,
) -> bpy.types.Object:
    angle = math.radians(angle_degrees)
    camera_data = bpy.data.cameras.new("Review.Camera")
    camera_data.lens = 58
    camera_data.sensor_width = 36
    camera_data.dof.use_dof = False
    camera = bpy.data.objects.new("Review.Camera", camera_data)
    bpy.context.scene.collection.objects.link(camera)
    camera.location = center + Vector(
        (
            math.cos(angle) * radius * distance_multiplier,
            math.sin(angle) * radius * distance_multiplier,
            radius * elevation,
        )
    )
    look_at(camera, center)
    bpy.context.scene.camera = camera
    return camera


def add_area_light(
    name: str,
    center: Vector,
    location: Vector,
    energy: float,
    size: float,
    color,
) -> None:
    data = bpy.data.lights.new(name, "AREA")
    data.energy = energy
    data.shape = "DISK"
    data.size = size
    data.color = color
    obj = bpy.data.objects.new(name, data)
    obj.location = location
    look_at(obj, center)
    bpy.context.scene.collection.objects.link(obj)


def light_scene(center: Vector, radius: float) -> None:
    base_energy = max(12000.0, radius * radius * 420.0)
    add_area_light(
        "Review.Key",
        center,
        center + Vector((radius * 2.8, -radius * 3.4, radius * 3.2)),
        base_energy,
        radius * 1.45,
        (1.0, 0.78, 0.58),
    )
    add_area_light(
        "Review.Fill",
        center,
        center + Vector((-radius * 2.2, radius * 2.8, radius * 0.8)),
        base_energy * 0.62,
        radius * 1.7,
        (0.12, 0.42, 1.0),
    )
    add_area_light(
        "Review.Rim",
        center,
        center + Vector((-radius * 1.3, -radius * 2.7, radius * 2.8)),
        base_energy * 0.92,
        radius * 1.1,
        (0.2, 0.75, 1.0),
    )


def render(path: Path) -> None:
    bpy.context.scene.render.filepath = str(path)
    bpy.ops.render.render(write_still=True)


def load_configuration(paths: list[Path]):
    clear_scene()
    configure_scene()
    objects = import_glbs(paths)
    center, radius = mesh_bounds(objects)
    light_scene(center, radius)
    return objects, center, radius


def render_turntable(
    source: Path,
    prefix: str,
    distance: float,
    elevation: float,
) -> None:
    _, center, radius = load_configuration([source])
    camera = None
    for angle in range(0, 360, 45):
        if camera is not None:
            bpy.data.objects.remove(camera, do_unlink=True)
        camera = camera_for(center, radius, angle, distance, elevation)
        render(OUTPUT / f"{prefix}-{angle:03d}.png")


def render_fixed(
    sources: list[Path],
    filename: str,
    angle: float,
    distance: float,
    elevation: float,
    focus: Vector | None = None,
) -> None:
    _, center, radius = load_configuration(sources)
    if focus is not None:
        center = focus
    camera_for(center, radius, angle, distance, elevation)
    render(OUTPUT / filename)


def swap_relic_textures(level: str) -> None:
    replacements = {
        "base": SOURCE / f"navigation-relic-material-{level}.png",
        "normal": SOURCE / f"navigation-relic-{level}-pbr-normal.png",
        "orm": SOURCE / f"navigation-relic-{level}-pbr-orm.png",
        "emissive": SOURCE / f"navigation-relic-{level}-pbr-emissive.png",
    }
    loaded = {
        key: bpy.data.images.load(str(path), check_existing=True)
        for key, path in replacements.items()
    }
    for material in bpy.data.materials:
        if not material.use_nodes:
            continue
        for node in material.node_tree.nodes:
            if node.type != "TEX_IMAGE" or node.image is None:
                continue
            name = node.image.name.lower()
            if "normal" in name:
                node.image = loaded["normal"]
            elif "orm" in name:
                node.image = loaded["orm"]
            elif "emissive" in name:
                node.image = loaded["emissive"]
            elif "material-fine" in name or "basecolor" in name:
                node.image = loaded["base"]


def render_material_level(level: str) -> None:
    _, center, radius = load_configuration([RELIC])
    swap_relic_textures(level)
    focus = center + Vector((radius * 0.46, 0.0, 0.0))
    camera_for(focus, radius, 325.0, 1.3, 0.28)
    render(OUTPUT / f"station-material-{level}.png")


def overlay_collider() -> None:
    objects, center, radius = load_configuration([RELIC])
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(COLLIDER), import_pack_images=True)
    collider_objects = [
        obj for obj in bpy.data.objects if obj not in before and obj.type == "MESH"
    ]
    material = bpy.data.materials.new("Review.ColliderOverlay")
    material.use_nodes = True
    shader = material.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Base Color"].default_value = (0.8, 0.0, 0.22, 1.0)
    shader.inputs["Metallic"].default_value = 0.2
    shader.inputs["Roughness"].default_value = 0.18
    shader.inputs["Emission Color"].default_value = (1.0, 0.0, 0.16, 1.0)
    shader.inputs["Emission Strength"].default_value = 4.0
    for obj in collider_objects:
        obj.data.materials.clear()
        obj.data.materials.append(material)
        modifier = obj.modifiers.new("Review.Wireframe", "WIREFRAME")
        modifier.thickness = max(0.18, radius * 0.0035)
        modifier.use_replace = True
    camera_for(center, radius, 320.0, 2.1, 0.6)
    render(OUTPUT / "station-collider-overlay.png")


render_turntable(SHIP, "ship-turntable", 2.25, 0.42)
render_fixed(
    [SHIP],
    "ship-material-close.png",
    325.0,
    1.42,
    0.34,
    Vector((1.8, 0.0, 0.45)),
)
render_turntable(RELIC, "station-turntable", 2.35, 0.72)
render_fixed([RELIC], "station-silhouette.png", 205.0, 4.1, 0.24)
render_fixed(
    [RELIC],
    "station-macro-detail.png",
    325.0,
    1.42,
    0.38,
    Vector((35.0, 0.0, 0.0)),
)
render_fixed(
    [RELIC],
    "station-close-detail.png",
    345.0,
    1.04,
    0.16,
    Vector((78.0, 0.0, -2.0)),
)
render_fixed([RELIC], "station-true-black-edge.png", 145.0, 2.65, 0.85)
render_fixed([COARSE], "station-coarse-only.png", 320.0, 2.25, 0.62)
render_fixed(
    [COARSE, GEOMETRY_1],
    "station-coarse-geometry-1.png",
    320.0,
    2.25,
    0.62,
)
render_fixed(
    [COARSE, GEOMETRY_1, GEOMETRY_2],
    "station-fully-refined-pages.png",
    320.0,
    2.25,
    0.62,
)
render_fixed(
    [RELIC],
    "station-final-reference.png",
    320.0,
    2.25,
    0.62,
)
for material_level in ("coarse", "medium", "fine"):
    render_material_level(material_level)
overlay_collider()
print({"output": str(OUTPUT), "pngs": len(list(OUTPUT.glob("*.png")))})
