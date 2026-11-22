"""Regenerate optional same-source early-render WebP variants (Pillow)."""
from pathlib import Path
from PIL import Image
root=Path(__file__).parent
output=root/'previews'
output.mkdir(exist_ok=True)
# Existing original maps are downscaled, never replaced with unrelated visual sources.
widths={f'maps/{asset.name}':192 for asset in (root/'maps').glob('*.webp')}
widths.update({f'atlas/{asset.name}':272 for asset in (root/'atlas').glob('heic*.webp')})
widths.update({
    'maps/earth_daymap.webp':384, 'maps/earth_clouds.webp':384,
    'maps/earth_nightmap.webp':384, 'maps/galaxy.webp':256,
    'atlas/field.webp':320, 'maps/sun.webp':256, 'maps/moon.webp':256,
    'maps/saturn_ring_alpha.webp':256,
})
for src,width in widths.items():
    path=root/src
    with Image.open(path) as img:
        im=img.resize((min(img.width,width),round(img.height*min(img.width,width)/img.width)),Image.Resampling.LANCZOS)
        im.save(output/path.name,quality=68,method=6)
