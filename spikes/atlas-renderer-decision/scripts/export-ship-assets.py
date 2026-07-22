from __future__ import annotations

import sys
from pathlib import Path

import bpy


def arguments() -> list[str]:
    return sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []


values = arguments()
if "--output" not in values:
    raise RuntimeError("export-ship-assets.py requires --output")
output = Path(values[values.index("--output") + 1]).resolve()
output.parent.mkdir(parents=True, exist_ok=True)

bpy.ops.object.select_all(action="DESELECT")
root = bpy.data.objects.get("Ship.Root")
if root is None:
    raise RuntimeError("Ship.Root is missing from atlas-scout.blend")
for obj in [root, *root.children_recursive]:
    obj.select_set(True)

bpy.context.view_layer.objects.active = root
bpy.ops.export_scene.gltf(
    filepath=str(output),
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
print({"output": str(output), "bytes": output.stat().st_size})
