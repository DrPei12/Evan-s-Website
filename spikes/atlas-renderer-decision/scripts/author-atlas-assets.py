from __future__ import annotations

import json
import math
import sys
from pathlib import Path

import bpy
import numpy as np
from mathutils import Vector


def arguments() -> list[str]:
    return sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []


def output_root() -> Path:
    values = arguments()
    if "--output-root" not in values:
        raise RuntimeError("author-atlas-assets.py requires --output-root")
    return Path(values[values.index("--output-root") + 1]).resolve()


ROOT = output_root()
ROOT.mkdir(parents=True, exist_ok=True)


def clear_scene() -> None:
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)
    for collection in list(bpy.data.collections):
        bpy.data.collections.remove(collection)
    for material in list(bpy.data.materials):
        bpy.data.materials.remove(material)
    for image in list(bpy.data.images):
        bpy.data.images.remove(image)


def collection(name: str) -> bpy.types.Collection:
    value = bpy.data.collections.new(name)
    bpy.context.scene.collection.children.link(value)
    return value


def move_to_collection(
    obj: bpy.types.Object,
    target: bpy.types.Collection,
) -> None:
    for source in list(obj.users_collection):
        source.objects.unlink(obj)
    target.objects.link(obj)


def finish_mesh(
    obj: bpy.types.Object,
    target: bpy.types.Collection,
    material: bpy.types.Material | None = None,
    bevel: float = 0.0,
    smooth: bool = True,
    unwrap: bool = True,
) -> bpy.types.Object:
    move_to_collection(obj, target)
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel > 0:
        modifier = obj.modifiers.new("Atlas.Bevel", "BEVEL")
        modifier.width = bevel
        modifier.segments = 3
        modifier.limit_method = "ANGLE"
        bpy.ops.object.modifier_apply(modifier=modifier.name)
    if smooth:
        for polygon in obj.data.polygons:
            polygon.use_smooth = True
    if unwrap:
        bpy.ops.object.mode_set(mode="EDIT")
        bpy.ops.mesh.select_all(action="SELECT")
        bpy.ops.uv.smart_project(
            angle_limit=math.radians(66),
            island_margin=0.02,
            area_weight=0.25,
        )
        bpy.ops.object.mode_set(mode="OBJECT")
    if material is not None:
        obj.data.materials.append(material)
    obj.select_set(False)
    return obj


def empty(
    name: str,
    target: bpy.types.Collection,
    location=(0.0, 0.0, 0.0),
    display_size=1.0,
) -> bpy.types.Object:
    obj = bpy.data.objects.new(name, None)
    obj.location = location
    obj.empty_display_type = "ARROWS"
    obj.empty_display_size = display_size
    target.objects.link(obj)
    return obj


def box(
    name: str,
    target: bpy.types.Collection,
    location,
    scale,
    material=None,
    rotation=(0.0, 0.0, 0.0),
    bevel=0.12,
) -> bpy.types.Object:
    bpy.ops.mesh.primitive_cube_add(location=location, rotation=rotation)
    obj = bpy.context.object
    obj.name = name
    obj.scale = scale
    return finish_mesh(obj, target, material, bevel=bevel, smooth=False)


def cylinder(
    name: str,
    target: bpy.types.Collection,
    location,
    radius,
    depth,
    material=None,
    rotation=(0.0, 0.0, 0.0),
    vertices=48,
    bevel=0.12,
) -> bpy.types.Object:
    bpy.ops.mesh.primitive_cylinder_add(
        vertices=vertices,
        radius=radius,
        depth=depth,
        location=location,
        rotation=rotation,
    )
    obj = bpy.context.object
    obj.name = name
    return finish_mesh(obj, target, material, bevel=bevel)


def torus(
    name: str,
    target: bpy.types.Collection,
    location,
    major_radius,
    minor_radius,
    material=None,
    rotation=(0.0, 0.0, 0.0),
    major_segments=96,
    minor_segments=16,
) -> bpy.types.Object:
    bpy.ops.mesh.primitive_torus_add(
        major_radius=major_radius,
        minor_radius=minor_radius,
        major_segments=major_segments,
        minor_segments=minor_segments,
        location=location,
        rotation=rotation,
    )
    obj = bpy.context.object
    obj.name = name
    return finish_mesh(obj, target, material, bevel=0.0)


def sphere(
    name: str,
    target: bpy.types.Collection,
    location,
    scale,
    material=None,
    segments=48,
    rings=24,
) -> bpy.types.Object:
    bpy.ops.mesh.primitive_uv_sphere_add(
        segments=segments,
        ring_count=rings,
        location=location,
    )
    obj = bpy.context.object
    obj.name = name
    obj.scale = scale
    return finish_mesh(obj, target, material, bevel=0.0)


def loft(
    name: str,
    target: bpy.types.Collection,
    sections,
    material=None,
    radial_segments=12,
    bevel=0.08,
) -> bpy.types.Object:
    vertices: list[tuple[float, float, float]] = []
    faces: list[tuple[int, ...]] = []
    for x, width, height, y_offset, z_offset in sections:
        for index in range(radial_segments):
            angle = 2 * math.pi * index / radial_segments
            shaping = 1.0 - 0.1 * math.cos(angle * 4)
            vertices.append(
                (
                    x,
                    y_offset + math.cos(angle) * width * shaping,
                    z_offset + math.sin(angle) * height,
                )
            )
    for ring in range(len(sections) - 1):
        start = ring * radial_segments
        following = (ring + 1) * radial_segments
        for index in range(radial_segments):
            next_index = (index + 1) % radial_segments
            faces.append(
                (
                    start + index,
                    start + next_index,
                    following + next_index,
                    following + index,
                )
            )
    faces.append(tuple(reversed(range(radial_segments))))
    last = (len(sections) - 1) * radial_segments
    faces.append(tuple(last + index for index in range(radial_segments)))
    mesh = bpy.data.meshes.new(f"{name}.Mesh")
    mesh.from_pydata(vertices, [], faces)
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    target.objects.link(obj)
    return finish_mesh(obj, target, material, bevel=bevel)


def wedge(
    name: str,
    target: bpy.types.Collection,
    points,
    material=None,
    bevel=0.08,
) -> bpy.types.Object:
    vertices = [tuple(point) for point in points]
    faces = [
        (0, 1, 2, 3),
        (4, 7, 6, 5),
        (0, 4, 5, 1),
        (1, 5, 6, 2),
        (2, 6, 7, 3),
        (3, 7, 4, 0),
    ]
    mesh = bpy.data.meshes.new(f"{name}.Mesh")
    mesh.from_pydata(vertices, [], faces)
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    target.objects.link(obj)
    return finish_mesh(obj, target, material, bevel=bevel, smooth=False)


def beam_between(
    name: str,
    target: bpy.types.Collection,
    start,
    end,
    radius,
    material=None,
    vertices=20,
) -> bpy.types.Object:
    start_vector = Vector(start)
    end_vector = Vector(end)
    direction = end_vector - start_vector
    midpoint = (start_vector + end_vector) / 2
    obj = cylinder(
        name,
        target,
        midpoint,
        radius,
        direction.length,
        material,
        vertices=vertices,
        bevel=radius * 0.2,
    )
    obj.rotation_mode = "QUATERNION"
    obj.rotation_quaternion = Vector((0.0, 0.0, 1.0)).rotation_difference(
        direction.normalized()
    )
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=False)
    obj.select_set(False)
    return obj


def save_rgba(path: Path, pixels: np.ndarray) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    height, width, channels = pixels.shape
    if channels != 4:
        raise RuntimeError(f"{path.name} must have four channels")
    image = bpy.data.images.new(path.stem, width=width, height=height, alpha=True)
    image.pixels.foreach_set(
        np.flipud(np.clip(pixels, 0.0, 1.0))
        .astype(np.float32)
        .reshape(-1)
    )
    image.filepath_raw = str(path)
    image.file_format = "PNG"
    image.save()
    bpy.data.images.remove(image)


def texture_layers(
    size: int,
    family: str,
    detail: int,
) -> dict[str, np.ndarray]:
    yy, xx = np.mgrid[0:size, 0:size].astype(np.float32)
    u = xx / size
    v = yy / size
    if family == "ship":
        base_color = np.array([0.025, 0.055, 0.075], dtype=np.float32)
        accent_color = np.array([0.58, 0.18, 0.055], dtype=np.float32)
        grid_scale = 16
    else:
        base_color = np.array([0.055, 0.072, 0.082], dtype=np.float32)
        accent_color = np.array([0.48, 0.28, 0.09], dtype=np.float32)
        grid_scale = 12 + detail * 8
    panel_x = np.minimum((xx % (size / grid_scale)), size / grid_scale - (xx % (size / grid_scale)))
    panel_y = np.minimum((yy % (size / grid_scale)), size / grid_scale - (yy % (size / grid_scale)))
    seams = (np.minimum(panel_x, panel_y) < max(1.0, detail * 0.55 + 0.8)).astype(np.float32)
    diagonal = (
        np.sin((u * 19.0 + v * 7.0) * math.pi) > 0.94 - detail * 0.02
    ).astype(np.float32)
    broad_panels = (
        0.5
        + 0.5 * np.sin((u * 5.0 + np.floor(v * 9.0) * 0.73) * math.pi)
    )
    accent = (
        (np.abs(v - 0.5) < 0.018 + detail * 0.002)
        | ((np.abs(u - 0.18) < 0.012) & (v > 0.1) & (v < 0.9))
    ).astype(np.float32)
    base = np.zeros((size, size, 4), dtype=np.float32)
    base[:, :, :3] = (
        base_color[None, None, :]
        * (0.72 + 0.28 * broad_panels[:, :, None])
        * (1.0 - seams[:, :, None] * 0.55)
    )
    base[:, :, :3] += accent[:, :, None] * accent_color[None, None, :]
    base[:, :, :3] += diagonal[:, :, None] * 0.035
    base[:, :, 3] = 1.0

    height = (
        0.48
        + broad_panels * 0.12
        - seams * (0.18 + detail * 0.02)
        + diagonal * 0.04
    )
    gradient_y, gradient_x = np.gradient(height)
    normal_vector = np.dstack(
        (
            -gradient_x * (9.0 + detail * 3.0),
            -gradient_y * (9.0 + detail * 3.0),
            np.ones_like(height),
        )
    )
    normal_vector /= np.linalg.norm(normal_vector, axis=2, keepdims=True)
    normal = np.zeros((size, size, 4), dtype=np.float32)
    normal[:, :, :3] = normal_vector * 0.5 + 0.5
    normal[:, :, 3] = 1.0

    orm = np.zeros((size, size, 4), dtype=np.float32)
    orm[:, :, 0] = 0.88 - seams * 0.15
    orm[:, :, 1] = 0.24 + broad_panels * 0.26 + seams * 0.25
    orm[:, :, 2] = 0.76 - accent * 0.28
    orm[:, :, 3] = 1.0

    emissive = np.zeros((size, size, 4), dtype=np.float32)
    pulse = 0.65 + 0.35 * np.sin((u * 31.0 - v * 13.0) * math.pi)
    if family == "ship":
        emissive[:, :, 0] = accent * 0.95
        emissive[:, :, 1] = accent * (0.22 + pulse * 0.18)
        emissive[:, :, 2] = accent * 0.04
    else:
        signal = (
            (np.abs((u * grid_scale) % 1.0 - 0.5) < 0.045)
            & (np.abs((v * 4.0) % 1.0 - 0.5) < 0.14)
        ).astype(np.float32)
        emissive[:, :, 0] = signal * 0.06
        emissive[:, :, 1] = signal * (0.55 + pulse * 0.22)
        emissive[:, :, 2] = signal * 0.9
        emissive[:, :, :3] += accent[:, :, None] * np.array(
            [0.95, 0.26, 0.04],
            dtype=np.float32,
        )
    emissive[:, :, 3] = 1.0
    return {
        "basecolor": base,
        "normal": normal,
        "orm": orm,
        "emissive": emissive,
    }


def write_texture_set(
    prefix: str,
    size: int,
    family: str,
    detail: int,
    base_name: str | None = None,
) -> dict[str, Path]:
    values = texture_layers(size, family, detail)
    paths: dict[str, Path] = {}
    for layer, pixels in values.items():
        filename = (
            base_name
            if layer == "basecolor" and base_name is not None
            else f"{prefix}-{layer}.png"
        )
        path = ROOT / filename
        save_rgba(path, pixels)
        paths[layer] = path
    return paths


def image_node(
    nodes: bpy.types.Nodes,
    path: Path,
    name: str,
    non_color: bool,
) -> bpy.types.Node:
    node = nodes.new("ShaderNodeTexImage")
    node.name = name
    node.label = name
    node.image = bpy.data.images.load(str(path), check_existing=True)
    if non_color:
        node.image.colorspace_settings.name = "Non-Color"
    return node


def make_external_image_paths_portable(source_root: Path) -> None:
    for image in bpy.data.images:
        if image.source != "FILE":
            continue
        filename = Path(image.filepath.replace("\\", "/")).name
        source = source_root / filename
        if not source.is_file():
            raise RuntimeError(
                f"Cannot save portable Blender source: image {image.name!r} "
                f"is missing beside the .blend file at {source}"
            )
        image.filepath = f"//{filename}"


def socket(node: bpy.types.Node, *names: str):
    for name in names:
        if name in node.inputs:
            return node.inputs[name]
    raise RuntimeError(f"None of the sockets {names} exist on {node.name}")


def pbr_material(
    name: str,
    textures: dict[str, Path],
    emission_strength: float,
) -> bpy.types.Material:
    material = bpy.data.materials.new(name)
    material.use_nodes = True
    nodes = material.node_tree.nodes
    links = material.node_tree.links
    nodes.clear()
    output = nodes.new("ShaderNodeOutputMaterial")
    shader = nodes.new("ShaderNodeBsdfPrincipled")
    base = image_node(nodes, textures["basecolor"], "PBR.BaseColor", False)
    normal = image_node(nodes, textures["normal"], "PBR.Normal", True)
    orm = image_node(nodes, textures["orm"], "PBR.ORM", True)
    emissive = image_node(nodes, textures["emissive"], "PBR.Emissive", False)
    split = nodes.new("ShaderNodeSeparateColor")
    normal_map = nodes.new("ShaderNodeNormalMap")
    links.new(base.outputs["Color"], socket(shader, "Base Color"))
    links.new(normal.outputs["Color"], normal_map.inputs["Color"])
    links.new(normal_map.outputs["Normal"], socket(shader, "Normal"))
    links.new(orm.outputs["Color"], split.inputs["Color"])
    links.new(split.outputs["Green"], socket(shader, "Roughness"))
    links.new(split.outputs["Blue"], socket(shader, "Metallic"))
    links.new(
        emissive.outputs["Color"],
        socket(shader, "Emission Color", "Emission"),
    )
    socket(shader, "Emission Strength").default_value = emission_strength
    links.new(shader.outputs["BSDF"], output.inputs["Surface"])
    material["atlas_pbr_layers"] = json.dumps(
        ["baseColor", "normal", "roughness", "metalness", "emissive"]
    )
    return material


def simple_material(
    name: str,
    color,
    metallic=0.0,
    roughness=0.5,
    emission=None,
    emission_strength=0.0,
) -> bpy.types.Material:
    material = bpy.data.materials.new(name)
    material.use_nodes = True
    shader = material.node_tree.nodes.get("Principled BSDF")
    socket(shader, "Base Color").default_value = (*color, 1.0)
    socket(shader, "Metallic").default_value = metallic
    socket(shader, "Roughness").default_value = roughness
    if emission is not None:
        socket(shader, "Emission Color", "Emission").default_value = (
            *emission,
            1.0,
        )
        socket(shader, "Emission Strength").default_value = emission_strength
    return material


def parent_all(
    objects: list[bpy.types.Object],
    root: bpy.types.Object,
) -> None:
    for obj in objects:
        if obj != root and obj.parent is None:
            obj.parent = root


def build_ship() -> None:
    clear_scene()
    visual = collection("Ship.Visual")
    anchors = collection("Ship.Anchors")
    collision = collection("Ship.Collision")
    root = empty("Ship.Root", visual, display_size=1.5)
    textures = write_texture_set(
        "atlas-scout",
        1024,
        "ship",
        3,
    )
    hull_material = pbr_material("Scout.Hull.PBR", textures, 1.8)
    armor_material = simple_material(
        "Scout.Armor",
        (0.055, 0.075, 0.09),
        metallic=0.9,
        roughness=0.22,
    )
    canopy_material = simple_material(
        "Scout.Canopy",
        (0.015, 0.07, 0.1),
        metallic=0.35,
        roughness=0.08,
        emission=(0.01, 0.12, 0.18),
        emission_strength=0.45,
    )
    engine_material = simple_material(
        "Scout.Engine.Emissive",
        (0.05, 0.08, 0.1),
        metallic=0.8,
        roughness=0.18,
        emission=(0.02, 0.42, 1.0),
        emission_strength=7.5,
    )
    rcs_material = simple_material(
        "Scout.RCS.Emissive",
        (0.08, 0.09, 0.1),
        metallic=0.75,
        roughness=0.2,
        emission=(1.0, 0.15, 0.02),
        emission_strength=4.0,
    )

    objects: list[bpy.types.Object] = []
    hull = loft(
        "Hull",
        visual,
        [
            (-8.4, 1.35, 1.15, 0.0, 0.0),
            (-6.4, 2.75, 1.55, 0.0, 0.0),
            (-2.2, 3.45, 1.9, 0.0, 0.05),
            (2.3, 3.1, 1.75, 0.0, 0.12),
            (6.3, 1.55, 0.92, 0.0, 0.08),
            (9.4, 0.2, 0.18, 0.0, 0.0),
        ],
        hull_material,
        radial_segments=14,
        bevel=0.1,
    )
    objects.append(hull)
    canopy = sphere(
        "Canopy",
        visual,
        (2.2, 0.0, 1.65),
        (2.45, 1.85, 0.72),
        canopy_material,
    )
    canopy.rotation_euler[1] = math.radians(-8)
    objects.append(canopy)

    for side, sign in (("Left", 1), ("Right", -1)):
        wing = wedge(
            f"Wing.{side}",
            visual,
            [
                (-4.8, sign * 2.2, 0.25),
                (2.8, sign * 2.35, 0.28),
                (0.6, sign * 7.4, -0.05),
                (-3.8, sign * 6.0, -0.18),
                (-4.8, sign * 2.2, -0.35),
                (2.8, sign * 2.35, -0.3),
                (0.6, sign * 7.4, -0.42),
                (-3.8, sign * 6.0, -0.52),
            ],
            hull_material,
            bevel=0.12,
        )
        objects.append(wing)
        nacelle = loft(
            f"Nacelle.{side}",
            visual,
            [
                (-7.9, 1.05, 1.05, sign * 4.35, 0.0),
                (-5.7, 1.4, 1.3, sign * 4.35, 0.0),
                (0.8, 1.25, 1.1, sign * 4.35, 0.05),
                (3.8, 0.52, 0.5, sign * 4.35, 0.05),
            ],
            armor_material,
            radial_segments=12,
            bevel=0.1,
        )
        objects.append(nacelle)
        engine = cylinder(
            f"Engine.Main.{side}",
            visual,
            (-8.05, sign * 4.35, 0.0),
            0.92,
            0.48,
            engine_material,
            rotation=(0.0, math.radians(90), 0.0),
            vertices=48,
            bevel=0.06,
        )
        objects.append(engine)
        for index in range(5):
            x_position = -4.8 + index * 1.55
            plate = box(
                f"Armor.{side}.{index:02d}",
                visual,
                (x_position, sign * 3.0, 1.05 - abs(index - 2) * 0.09),
                (0.62, 0.72, 0.12),
                armor_material,
                rotation=(0.0, math.radians(-6 + index * 2), 0.0),
                bevel=0.08,
            )
            objects.append(plate)

    spine = loft(
        "Hull.VentralSpine",
        visual,
        [
            (-6.3, 0.55, 0.35, 0.0, -1.35),
            (-1.0, 0.8, 0.55, 0.0, -1.72),
            (4.6, 0.38, 0.22, 0.0, -1.08),
        ],
        armor_material,
        radial_segments=10,
        bevel=0.08,
    )
    objects.append(spine)
    for index in range(11):
        x_position = -5.3 + index * 0.95
        plate = box(
            f"Hull.DorsalPlate.{index:02d}",
            visual,
            (x_position, 0.0, 1.73 + 0.18 * math.sin(index * 0.55)),
            (0.38, 1.05 + 0.08 * (index % 3), 0.08),
            armor_material,
            rotation=(0.0, math.radians(-5 + index * 0.8), 0.0),
            bevel=0.05,
        )
        objects.append(plate)

    rcs_specs = [
        ("RCS.Pitch.Up", (-1.5, 0.0, 2.0), (0.0, 0.0, 0.0)),
        ("RCS.Pitch.Down", (-1.5, 0.0, -1.95), (math.pi, 0.0, 0.0)),
        ("RCS.Yaw.Left", (0.3, 3.28, 0.0), (math.pi / 2, 0.0, 0.0)),
        ("RCS.Yaw.Right", (0.3, -3.28, 0.0), (-math.pi / 2, 0.0, 0.0)),
        ("RCS.Roll.Left", (-5.4, 2.4, 1.2), (math.pi / 2, 0.0, 0.0)),
        ("RCS.Roll.Right", (-5.4, -2.4, 1.2), (-math.pi / 2, 0.0, 0.0)),
    ]
    for name, location, rotation in rcs_specs:
        nozzle = cylinder(
            name,
            visual,
            location,
            0.19,
            0.32,
            rcs_material,
            rotation=rotation,
            vertices=24,
            bevel=0.035,
        )
        objects.append(nozzle)

    collision_hull = loft(
        "Collision.Hull",
        collision,
        [
            (-8.0, 1.1, 1.0, 0.0, 0.0),
            (-5.5, 2.7, 1.5, 0.0, 0.0),
            (1.8, 3.2, 1.75, 0.0, 0.0),
            (6.2, 1.4, 0.85, 0.0, 0.0),
            (9.0, 0.2, 0.18, 0.0, 0.0),
        ],
        None,
        radial_segments=8,
        bevel=0.0,
    )
    collision_hull["atlas_non_render"] = True
    objects.append(collision_hull)
    chase = empty("Camera.ChaseAnchor", anchors, (-12.5, 0.0, 4.2), 0.7)
    look = empty("Camera.LookAnchor", anchors, (2.8, 0.0, 0.7), 0.7)
    objects.extend([chase, look])
    parent_all(objects, root)
    root["atlas_asset"] = "atlas-scout"
    root["atlas_forward_axis"] = "+X"
    root["atlas_units"] = "meters"
    bpy.context.scene.unit_settings.system = "METRIC"
    bpy.context.scene.unit_settings.scale_length = 1.0
    make_external_image_paths_portable(ROOT)
    bpy.ops.wm.save_as_mainfile(filepath=str(ROOT / "atlas-scout.blend"))


def mark_page(obj: bpy.types.Object, page: str) -> bpy.types.Object:
    obj["atlas_page"] = page
    return obj


def build_relic() -> None:
    clear_scene()
    coarse = collection("Relic.Coarse")
    geometry_1 = collection("Relic.Geometry1")
    geometry_2 = collection("Relic.Geometry2")
    anchors = collection("Relic.Anchors")
    collider = collection("Relic.Collider")
    root = empty("Station.Root", coarse, display_size=6.0)
    fine_textures = write_texture_set(
        "navigation-relic-fine-pbr",
        2048,
        "relic",
        3,
        base_name="navigation-relic-material-fine.png",
    )
    write_texture_set(
        "navigation-relic-coarse-pbr",
        512,
        "relic",
        1,
        base_name="navigation-relic-material-coarse.png",
    )
    write_texture_set(
        "navigation-relic-medium-pbr",
        1024,
        "relic",
        2,
        base_name="navigation-relic-material-medium.png",
    )
    structural = pbr_material("Relic.Structural.PBR", fine_textures, 2.2)
    dark_metal = simple_material(
        "Relic.DarkMetal",
        (0.018, 0.027, 0.035),
        metallic=0.92,
        roughness=0.2,
    )
    bronze = simple_material(
        "Relic.Bronze",
        (0.18, 0.09, 0.025),
        metallic=0.86,
        roughness=0.24,
    )
    signal = simple_material(
        "Relic.Signal",
        (0.01, 0.045, 0.065),
        metallic=0.55,
        roughness=0.18,
        emission=(0.01, 0.52, 0.9),
        emission_strength=8.0,
    )
    docking_signal = simple_material(
        "Relic.DockingSignal",
        (0.09, 0.02, 0.005),
        metallic=0.45,
        roughness=0.2,
        emission=(1.0, 0.1, 0.01),
        emission_strength=11.0,
    )

    visual_objects: list[bpy.types.Object] = []
    hub = mark_page(
        cylinder(
            "Station.Hub",
            coarse,
            (0.0, 0.0, 0.0),
            17.5,
            32.0,
            structural,
            vertices=64,
            bevel=1.2,
        ),
        "coarse",
    )
    visual_objects.append(hub)
    outer = mark_page(
        torus(
            "Station.Ring.Outer",
            coarse,
            (0.0, 0.0, 0.0),
            78.0,
            5.2,
            structural,
            rotation=(math.radians(8), math.radians(-11), math.radians(5)),
            major_segments=128,
            minor_segments=20,
        ),
        "coarse",
    )
    inner = mark_page(
        torus(
            "Station.Ring.Inner",
            coarse,
            (0.0, 0.0, 0.0),
            46.0,
            3.4,
            bronze,
            rotation=(math.radians(62), math.radians(8), math.radians(-18)),
            major_segments=112,
            minor_segments=18,
        ),
        "coarse",
    )
    visual_objects.extend([outer, inner])
    docking_bay = mark_page(
        loft(
            "Station.DockingBay",
            coarse,
            [
                (53.0, 13.0, 9.0, 0.0, 0.0),
                (70.0, 10.5, 7.5, 0.0, 0.0),
                (90.0, 7.0, 5.5, 0.0, 0.0),
                (102.0, 9.2, 7.0, 0.0, 0.0),
            ],
            dark_metal,
            radial_segments=12,
            bevel=0.65,
        ),
        "coarse",
    )
    visual_objects.append(docking_bay)
    lights_root = empty("Station.DockingLights", coarse, (0.0, 0.0, 0.0), 2.0)
    lights_root["atlas_page"] = "coarse"
    visual_objects.append(lights_root)
    for index in range(16):
        angle = 2 * math.pi * index / 16
        start = (math.cos(angle) * 18.0, math.sin(angle) * 18.0, 0.0)
        end = (math.cos(angle) * 72.0, math.sin(angle) * 72.0, 0.0)
        spoke = mark_page(
            beam_between(
                f"Station.Spoke.{index:02d}",
                coarse,
                start,
                end,
                1.05 if index % 2 == 0 else 0.72,
                dark_metal if index % 2 else structural,
                vertices=24,
            ),
            "coarse",
        )
        visual_objects.append(spoke)
        if index % 2 == 0:
            beacon = mark_page(
                sphere(
                    f"Station.Beacon.{index:02d}",
                    coarse,
                    end,
                    (1.1, 1.1, 1.1),
                    signal if index % 4 else docking_signal,
                    segments=24,
                    rings=12,
                ),
                "coarse",
            )
            beacon.parent = lights_root
            visual_objects.append(beacon)

    for index in range(12):
        x_position = 62.0 + index * 3.15
        for sign in (-1, 1):
            light = mark_page(
                box(
                    f"Docking.Light.{index:02d}.{sign:+d}",
                    coarse,
                    (x_position, sign * (5.0 + index * 0.1), -4.4),
                    (0.58, 0.24, 0.18),
                    docking_signal if index % 3 == 0 else signal,
                    bevel=0.08,
                ),
                "coarse",
            )
            light.parent = lights_root
            visual_objects.append(light)

    for index in range(24):
        angle = 2 * math.pi * index / 24
        radius = 78.0
        position = (
            math.cos(angle) * radius,
            math.sin(angle) * radius,
            0.0,
        )
        panel = mark_page(
            box(
                f"Ring.ArmorPanel.{index:02d}",
                geometry_1,
                position,
                (5.8, 1.9, 0.55),
                bronze if index % 3 == 0 else dark_metal,
                rotation=(0.0, 0.0, angle + math.pi / 2),
                bevel=0.24,
            ),
            "geometry-1",
        )
        visual_objects.append(panel)
    for index in range(8):
        angle = 2 * math.pi * index / 8 + math.pi / 8
        inner_position = (
            math.cos(angle) * 21.0,
            math.sin(angle) * 21.0,
            (-1) ** index * 4.5,
        )
        outer_position = (
            math.cos(angle) * 68.0,
            math.sin(angle) * 68.0,
            (-1) ** index * 7.5,
        )
        truss = mark_page(
            beam_between(
                f"Station.PrimaryTruss.{index:02d}",
                geometry_1,
                inner_position,
                outer_position,
                0.72,
                bronze,
                vertices=18,
            ),
            "geometry-1",
        )
        visual_objects.append(truss)
        fin = mark_page(
            wedge(
                f"Station.RadiatorFin.{index:02d}",
                geometry_1,
                [
                    (outer_position[0] - 5, outer_position[1] - 5, -1.2),
                    (outer_position[0] + 5, outer_position[1] - 5, -1.2),
                    (outer_position[0] + 10, outer_position[1] + 9, -1.2),
                    (outer_position[0] - 10, outer_position[1] + 9, -1.2),
                    (outer_position[0] - 5, outer_position[1] - 5, 1.2),
                    (outer_position[0] + 5, outer_position[1] - 5, 1.2),
                    (outer_position[0] + 10, outer_position[1] + 9, 1.2),
                    (outer_position[0] - 10, outer_position[1] + 9, 1.2),
                ],
                structural,
                bevel=0.18,
            ),
            "geometry-1",
        )
        fin.rotation_euler[2] = angle
        visual_objects.append(fin)

    for index in range(36):
        angle = 2 * math.pi * index / 36
        radius = 47.0 + (index % 3 - 1) * 3.0
        position = (
            math.cos(angle) * radius,
            math.sin(angle) * radius,
            math.sin(index * 1.9) * 5.5,
        )
        module = mark_page(
            box(
                f"Station.ServiceModule.{index:02d}",
                geometry_2,
                position,
                (1.6, 0.72, 0.55),
                structural if index % 4 else bronze,
                rotation=(0.0, math.radians(index % 5 * 6), angle),
                bevel=0.18,
            ),
            "geometry-2",
        )
        visual_objects.append(module)
    for index in range(18):
        angle = 2 * math.pi * index / 18
        base = (
            math.cos(angle) * 14.0,
            math.sin(angle) * 14.0,
            16.0 if index % 2 == 0 else -16.0,
        )
        tip = (
            math.cos(angle) * 22.0,
            math.sin(angle) * 22.0,
            26.0 if index % 2 == 0 else -26.0,
        )
        antenna = mark_page(
            beam_between(
                f"Station.Antenna.{index:02d}",
                geometry_2,
                base,
                tip,
                0.24,
                dark_metal,
                vertices=14,
            ),
            "geometry-2",
        )
        visual_objects.append(antenna)
        tip_light = mark_page(
            sphere(
                f"Station.AntennaLight.{index:02d}",
                geometry_2,
                tip,
                (0.48, 0.48, 0.48),
                signal if index % 3 else docking_signal,
                segments=18,
                rings=9,
            ),
            "geometry-2",
        )
        visual_objects.append(tip_light)
    for index in range(10):
        y_position = -7.0 + index * 1.55
        rail = mark_page(
            beam_between(
                f"Docking.Rail.{index:02d}",
                geometry_2,
                (58.0, y_position, -5.0),
                (100.0, y_position * 0.72, -5.0),
                0.18,
                bronze if index % 2 else structural,
                vertices=12,
            ),
            "geometry-2",
        )
        visual_objects.append(rail)

    safety = empty("Safety.Approach", anchors, (125.0, 0.0, 0.0), 8.0)
    safety["radiusMeters"] = 42.0
    navigation = empty("Navigation.Docking", anchors, (118.0, 0.0, 0.0), 4.0)
    navigation["forwardAxis"] = "-X"
    visual_objects.extend([safety, navigation])
    parent_all(visual_objects, root)
    root["atlas_asset"] = "navigation-relic"
    root["atlas_units"] = "meters"
    root["atlas_page_order"] = ["coarse", "geometry-1", "geometry-2"]

    collider_hub = cylinder(
        "Collider.Station.Hub",
        collider,
        (0.0, 0.0, 0.0),
        18.5,
        34.0,
        None,
        vertices=16,
        bevel=0.0,
    )
    collider_outer = torus(
        "Collider.Station.Ring.Outer",
        collider,
        (0.0, 0.0, 0.0),
        78.0,
        6.2,
        None,
        rotation=(math.radians(8), math.radians(-11), math.radians(5)),
        major_segments=48,
        minor_segments=8,
    )
    collider_inner = torus(
        "Collider.Station.Ring.Inner",
        collider,
        (0.0, 0.0, 0.0),
        46.0,
        4.3,
        None,
        rotation=(math.radians(62), math.radians(8), math.radians(-18)),
        major_segments=40,
        minor_segments=8,
    )
    collider_bay = loft(
        "Collider.Station.DockingBay",
        collider,
        [
            (51.0, 14.0, 10.0, 0.0, 0.0),
            (90.0, 8.2, 6.4, 0.0, 0.0),
            (104.0, 10.0, 8.0, 0.0, 0.0),
        ],
        None,
        radial_segments=8,
        bevel=0.0,
    )
    collider_safety = cylinder(
        "Collider.Safety.Approach",
        collider,
        (124.0, 0.0, 0.0),
        43.0,
        72.0,
        None,
        rotation=(0.0, math.radians(90), 0.0),
        vertices=16,
        bevel=0.0,
    )
    collider_navigation = box(
        "Collider.Navigation.Docking",
        collider,
        (112.0, 0.0, 0.0),
        (5.0, 8.0, 7.0),
        None,
        bevel=0.0,
    )
    for item in (
        collider_hub,
        collider_outer,
        collider_inner,
        collider_bay,
        collider_safety,
        collider_navigation,
    ):
        item["atlas_collider"] = True
        item["atlas_non_render"] = True
        item.data.materials.clear()
    bpy.context.scene.unit_settings.system = "METRIC"
    bpy.context.scene.unit_settings.scale_length = 1.0
    make_external_image_paths_portable(ROOT)
    bpy.ops.wm.save_as_mainfile(filepath=str(ROOT / "navigation-relic.blend"))


build_ship()
build_relic()
print(
    {
        "ship": str(ROOT / "atlas-scout.blend"),
        "relic": str(ROOT / "navigation-relic.blend"),
    }
)
