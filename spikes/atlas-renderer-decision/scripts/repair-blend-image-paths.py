from __future__ import annotations

from pathlib import Path

import bpy


if not bpy.data.filepath:
    raise RuntimeError("repair-blend-image-paths.py requires a saved .blend input")

source_path = Path(bpy.data.filepath).resolve()
source_root = source_path.parent
repaired: list[dict[str, str]] = []

for image in bpy.data.images:
    if image.source != "FILE":
        continue
    previous = image.filepath
    filename = Path(previous.replace("\\", "/")).name
    source = source_root / filename
    if not source.is_file():
        raise RuntimeError(
            f"Cannot repair {image.name!r}: expected source image at {source}"
        )
    image.filepath = str(source)
    image.reload()
    if any(dimension <= 0 for dimension in image.size):
        raise RuntimeError(f"Blender could not load source image {source}")
    image.filepath = f"//{filename}"
    repaired.append(
        {"image": image.name, "previous": previous, "portable": image.filepath}
    )

bpy.context.preferences.filepaths.save_version = 0
bpy.ops.wm.save_as_mainfile(filepath=str(source_path))
print({"source": str(source_path), "repaired": repaired})
