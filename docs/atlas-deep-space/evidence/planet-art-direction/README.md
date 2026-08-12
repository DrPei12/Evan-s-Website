# AI Research planet art-direction evidence

Status: candidate-only; human visual approval is pending.

This folder records the visual direction and provenance for the isolated
renderer candidate. It does not approve a production renderer or close Atlas
Asset Readiness.

## User references

The two user-supplied orbital photographs were used as composition and lighting
references only: a readable full globe in black space, a thin atmospheric limb,
a visible day/night transition, and a vehicle or station used as scale context.
They were not copied into the runtime or used as image-editing inputs.

## Original image-generation work

`ai-research-orbital-keyframe-v1.png` is an original art-direction keyframe
generated with OpenAI image generation on 2026-08-12. SHA-256:
`8d49183aab4f5c3d14c723d714dd2e86d5033ba8b41c89a6ce68c73e2d72143c`.

Final keyframe prompt:

> Create an original cinematic art-direction keyframe for a web-based deep-space
> exploration experience. Show an immense Earth-like but fictional AI Research
> planet from high orbit, filling most of the frame with believable oceans,
> continents, layered cloud systems, a soft blue atmospheric rim, and a clear
> day-night terminator. Include only a tiny distant research craft as scale,
> never the main subject. Deep true-black space, restrained sparse stars,
> physically plausible sunlight, premium science-fiction realism, elegant calm
> composition, no text, no UI, no logos, no borders. Avoid neon fantasy colors,
> oversized spacecraft, flat game-map shading, obvious repetition, or a painted
> concept-art look. 16:9 landscape.

An original 2:1 image-generated cloud plate and surface plate were both tested
in the runtime, then rejected as final runtime maps: the 1774x887 surface stayed
soft in near orbit and the generated cloud mask produced visibly repeated,
hard-edged storms at full-globe scale. The generated keyframe above remains the
art-direction evidence; rejected texture experiments are not shipped.

## High-resolution surface source

The high-resolution macro surface base is derived from NASA Earth Observatory,
Blue Marble: Next Generation with Topography and Bathymetry, August global
image, 21600x10800 (2 km/pixel):

- source page: https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/base-topography-bathymetry/
- direct source: https://assets.science.nasa.gov/content/dam/science/esd/eo/images/bmng/bmng-topography-bathymetry/august/world.topo.bathy.200408.3x21600x10800.jpg
- required credit: NASA Earth Observatory
- use statement: NASA describes the Blue Marble NG collection as free and open
  to use; NASA Earth imagery is reusable unless a separate copyright notice is
  shown. No NASA logo or endorsement is used.

The runtime surface candidate is a restrained color-graded derivative of that
NASA source. This is intentional for this review: the user supplied orbital
Earth photography as the quality target, and real-browser inspection rejected
an earlier attempt to enlarge a 1774x887 generated plate because the near-orbit
terrain remained visibly soft. The pinned source is 21600x10800, 27216225
bytes, SHA-256
`05d984f723776f3d44fc473cc3d9eb67a48c425e82a56d7133e3761b2e231e86`.
The 8192x4096 runtime WebP is 4190350 bytes, SHA-256
`03c6470c94aad7ca9cf10494dc25597ccecce2c7db345ff6815ca46d77e9a6f7`.
It is rebuilt by `build-candidate-planet-textures.mjs`; the exact derivative is
bound by the candidate asset-manifest test.

The cloud candidate uses NASA's separate Blue Marble Clouds composite rather
than clouds baked into the surface. The pinned TIFF is 2048x1024, 2687040
bytes, SHA-256
`cf8624a20779435f70d32372f0ab0c43f2c781e527c1f902c6b3c894d2e0455c`.

- source page: https://www.visibleearth.nasa.gov/images/57747/blue-marble-clouds?size=medium
- direct source: https://eoimages.gsfc.nasa.gov/images/imagerecords/57000/57747/cloud_combined_2048.tif
- required credit: NASA Earth Observatory

`build-candidate-planet-clouds.mjs` produces the 4096x2048 grayscale runtime
WebP, 1091974 bytes, SHA-256
`f8cdb6ba9b5172fb1251997f33c2f7a0fb2ff88af62e641a19b66e4b2943201a`.

## Runtime composition

The candidate combines the high-resolution NASA-derived macro albedo and cloud
coverage, resolution-independent TSL surface detail, geometric relief,
differential surface/cloud rotation, sparse night-side research signals,
Fresnel atmosphere, day/night lighting, and a physical Earth-scale radius.
OpenAI image generation was used for composition and color-direction discovery,
not as a substitute for the runtime's required near-orbit map resolution.
The close-orbit camera is independently reviewed because a full-globe image can
hide insufficient near-surface resolution.

## Current real-browser review package

The review package was captured together on 2026-08-12 from real Google Chrome
with the strict WebGPU candidate at 1440x900. It is not an offline mockup:

- `review-full-globe-v1.png` (388420 bytes, SHA-256
  `105298a91b26c2833d0d8719067d107b191750dae5a86917bf459856290efe2c`)
  shows the settled atmosphere band;
- `review-orbital-horizon-a-v1.png` (411637 bytes, SHA-256
  `b660f67390be414784f6f6cee884ed16c500bbea1d1e1e3c3cf26e03d93f4ddc`)
  begins the settled orbital-horizon observation;
- `review-orbital-horizon-b-v1.png` (411460 bytes, SHA-256
  `6c18e939faab74b82506069b0f3b464676c0c15d5dfd08adfd55cb3883fb59c7`)
  is the same running runtime twelve seconds later;
- the matching JSON snapshots and `review-runtime-summary-v1.json` bind the
  visible frames to `webgpu`, `near-orbit-hold`, one canvas, zero captured
  browser errors, 617733.32m surface altitude, and real simulated position
  movement between the near-orbit frames.

The final capture also enables logarithmic depth in the strict WebGPU renderer.
That is required by the candidate's 0.1m to 250000000m camera range: without it,
the closely spaced surface/cloud/atmosphere shells visibly fragmented at globe
scale. The visible atmospheric shell is intentionally limited to 48000m and
uses horizon-only additive Fresnel scattering, avoiding a dark opaque band in
the 618km orbital view.

Agent visual inspection accepts this package as technically reviewable: the
full globe has legible land/ocean/cloud separation and a thin atmospheric limb;
the near-orbit pair reads as a planetary horizon rather than a small sphere.
It does not replace user visual approval. The current scout is deliberately
shown only as scale context and remains below the separately requested Bruno-
level authored hero-vehicle standard.
