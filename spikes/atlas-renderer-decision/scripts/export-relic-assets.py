from __future__ import annotations

import sys
from pathlib import Path

import bpy


def arguments() -> list[str]:
    return sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []


def value(flag: str) -> Path:
    values = arguments()
    if flag not in values:
        raise RuntimeError(f"export-relic-assets.py requires {flag}")
    return Path(values[values.index(flag) + 1]).resolve()


final_mesh = value("--final-mesh")
pages = value("--pages")
collider = value("--collider")
final_mesh.parent.mkdir(parents=True, exist_ok=True)
pages.mkdir(parents=True, exist_ok=True)
collider.parent.mkdir(parents=True, exist_ok=True)


def rebase_external_images() -> None:
    if not bpy.data.filepath:
        raise RuntimeError("Cannot rebase images without a saved Blender source")
    source_root = Path(bpy.data.filepath).resolve().parent
    for image in bpy.data.images:
        if image.source != "FILE":
            continue
        filename = Path(image.filepath.replace("\\", "/")).name
        source = source_root / filename
        if not source.is_file():
            raise RuntimeError(
                f"Cannot export {image.name!r}: expected source image at {source}. "
                "Re-provision or rebuild the Atlas source asset."
            )
        image.filepath = str(source)
        image.reload()
        if any(dimension <= 0 for dimension in image.size):
            raise RuntimeError(f"Blender could not load source image {source}")
        image.filepath = f"//{filename}"


def export_selected(path: Path) -> None:
    bpy.ops.export_scene.gltf(
        filepath=str(path),
        export_format="GLB",
        use_selection=True,
        export_yup=True,
        export_apply=True,
        export_texcoords=True,
        export_normals=True,
        export_materials="EXPORT",
        export_image_format="AUTO",
        export_copyright="Atlas project-owned original asset",
    )


def select_where(predicate, include_anchors: bool = False) -> None:
    bpy.ops.object.select_all(action="DESELECT")
    for obj in bpy.data.objects:
        selected = predicate(obj)
        if include_anchors and obj.name in {
            "Station.Root",
            "Safety.Approach",
            "Navigation.Docking",
        }:
            selected = True
        obj.select_set(selected)
    active = next((obj for obj in bpy.context.selected_objects), None)
    if active is None:
        raise RuntimeError("export selection is empty")
    bpy.context.view_layer.objects.active = active


rebase_external_images()


select_where(
    lambda obj: obj.get("atlas_page") in {
        "coarse",
        "geometry-1",
        "geometry-2",
    },
    include_anchors=True,
)
export_selected(final_mesh)

for page_name, filename in (
    ("coarse", "coarse.glb"),
    ("geometry-1", "geometry-1.glb"),
    ("geometry-2", "geometry-2.glb"),
):
    select_where(
        lambda obj, expected=page_name: obj.get("atlas_page") == expected,
        include_anchors=True,
    )
    export_selected(pages / filename)

collider_objects = [
    obj for obj in bpy.data.objects if obj.get("atlas_collider") is True
]
original_names = {obj: obj.name for obj in collider_objects}
renames = {
    "Collider.Station.Hub": "Station.Hub",
    "Collider.Station.Ring.Outer": "Station.Ring.Outer",
    "Collider.Station.Ring.Inner": "Station.Ring.Inner",
    "Collider.Station.DockingBay": "Station.DockingBay",
    "Collider.Safety.Approach": "Safety.Approach",
    "Collider.Navigation.Docking": "Navigation.Docking",
}
visual_conflicts = {
    name: bpy.data.objects.get(name)
    for name in renames.values()
    if bpy.data.objects.get(name) is not None
}
try:
    for name, obj in visual_conflicts.items():
        obj.name = f"Visual.Source.{name}"
    for obj in collider_objects:
        obj.name = renames.get(obj.name, obj.name)
        obj.data.materials.clear()
    select_where(lambda obj: obj in collider_objects)
    export_selected(collider)
finally:
    for obj, name in original_names.items():
        obj.name = name
    for name, obj in visual_conflicts.items():
        obj.name = name

print(
    {
        "final": str(final_mesh),
        "pages": str(pages),
        "collider": str(collider),
    }
)
