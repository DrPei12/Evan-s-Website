"""Regenerate the feathered observation mask from the unchanged local JPL maps."""
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt, gaussian_filter, uniform_filter

root = Path(__file__).resolve().parent
keys = ['mimas', 'enceladus', 'dione', 'rhea', 'io', 'triton']
width, height = 256, 128
atlas = Image.new('L', (3 * (width + 2), 2 * (height + 2)))
for slot, key in enumerate(keys):
    rgb = np.asarray(Image.open(root / 'maps' / (key + '.webp')).convert('RGB'), dtype=float)
    # Repeat longitude before filtering so both sides of the date line agree.
    rgb = np.pad(rgb, ((0, 0), (96, 96), (0, 0)), mode='wrap')
    if key in ('io', 'triton'):
        distance = distance_transform_edt(rgb.max(axis=2) > 20)
        weight = np.clip((distance - 3) / (62 if key == 'triton' else 24), 0, 1)
    else:
        gray = rgb.mean(axis=2)
        local = uniform_filter(gray, 21)
        deviation = np.sqrt(np.maximum(0, uniform_filter(gray**2, 21) - local**2))
        weight = gaussian_filter(np.clip((deviation - 1.25) / 3.25, 0, 1), 6)
    weight = weight[:, 96:-96]
    tile = Image.fromarray(np.uint8(255 * weight)).resize((width, height), Image.Resampling.LANCZOS)
    # One texel of padding prevents filtering into a different moon.
    padded = np.pad(np.asarray(tile), ((0, 0), (1, 1)), mode='wrap')
    padded = np.pad(padded, ((1, 1), (0, 0)), mode='edge')
    atlas.paste(Image.fromarray(padded), ((slot % 3) * (width + 2), (slot // 3) * (height + 2)))
atlas.save(root / 'moon-coverage.png', optimize=True)
