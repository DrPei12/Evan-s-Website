# Atlas Flagship Surface Asset Readiness Missing Set

Status: `blocked`

Producer status: `not-implemented`

No final `ai-research-landing-basin` source or output is present in the current
worktree. This file defines exact repository responsibility paths and commands
without claiming that any output exists.

The producing scripts are future Asset Readiness deliverables. The renderer
spike plan must create each script, add focused tests, and prove a failing-then-
passing export before any command below is run.

## Exact missing outputs

| ID | Required path | Producing command contract |
| --- | --- | --- |
| landing-basin-design-source | `spikes/atlas-renderer-decision/assets/source/surfaces/ai-research/ai-research-landing-basin.blend` | `blender --background --python spikes/atlas-renderer-decision/scripts/author-ai-research-landing-basin.py -- --output spikes/atlas-renderer-decision/assets/source/surfaces/ai-research/ai-research-landing-basin.blend` |
| landing-basin-capture-source | `spikes/atlas-renderer-decision/assets/source/surfaces/ai-research/ai-research-landing-basin-capture/capture-manifest.json` plus every source capture it hashes | `node spikes/atlas-renderer-decision/scripts/capture-atlas-surface-source.mjs --scene spikes/atlas-renderer-decision/assets/source/surfaces/ai-research/ai-research-landing-basin.blend --output spikes/atlas-renderer-decision/assets/source/surfaces/ai-research/ai-research-landing-basin-capture` |
| landing-basin-source-ply | `spikes/atlas-renderer-decision/assets/source/surfaces/ai-research/landing-basin-source.ply` | `node spikes/atlas-renderer-decision/scripts/build-atlas-surface-source.mjs --capture spikes/atlas-renderer-decision/assets/source/surfaces/ai-research/ai-research-landing-basin-capture --format ply --output spikes/atlas-renderer-decision/assets/source/surfaces/ai-research/landing-basin-source.ply` |
| landing-basin-spz | `spikes/atlas-renderer-decision/public/surfaces/ai-research/landing-basin.spz` | `node spikes/atlas-renderer-decision/scripts/build-atlas-surface-source.mjs --capture spikes/atlas-renderer-decision/assets/source/surfaces/ai-research/ai-research-landing-basin-capture --format spz --output spikes/atlas-renderer-decision/public/surfaces/ai-research/landing-basin.spz` |
| landing-basin-rad | `spikes/atlas-renderer-decision/public/surfaces/ai-research/landing-basin.rad` | `powershell -NoProfile -ExecutionPolicy Bypass -File spikes/atlas-renderer-decision/scripts/build-atlas-surface-rad.ps1 -Source spikes/atlas-renderer-decision/assets/source/surfaces/ai-research/landing-basin-source.ply -Output spikes/atlas-renderer-decision/public/surfaces/ai-research/landing-basin.rad` |
| landing-basin-gameplay | `spikes/atlas-renderer-decision/public/surfaces/ai-research/landing-basin-gameplay.glb` | `blender --background spikes/atlas-renderer-decision/assets/source/surfaces/ai-research/ai-research-landing-basin.blend --python spikes/atlas-renderer-decision/scripts/export-atlas-surface-assets.py -- --kind gameplay --output spikes/atlas-renderer-decision/public/surfaces/ai-research/landing-basin-gameplay.glb` |
| landing-basin-collider | `spikes/atlas-renderer-decision/public/surfaces/ai-research/landing-basin-collider.glb` | `blender --background spikes/atlas-renderer-decision/assets/source/surfaces/ai-research/ai-research-landing-basin.blend --python spikes/atlas-renderer-decision/scripts/export-atlas-surface-assets.py -- --kind collider --output spikes/atlas-renderer-decision/public/surfaces/ai-research/landing-basin-collider.glb` |
| landing-basin-navmesh | `spikes/atlas-renderer-decision/public/surfaces/ai-research/landing-basin-navmesh.glb` | `blender --background spikes/atlas-renderer-decision/assets/source/surfaces/ai-research/ai-research-landing-basin.blend --python spikes/atlas-renderer-decision/scripts/export-atlas-surface-assets.py -- --kind navmesh --output spikes/atlas-renderer-decision/public/surfaces/ai-research/landing-basin-navmesh.glb` |
| landing-basin-gameplay-materials | `spikes/atlas-renderer-decision/public/surfaces/ai-research/gameplay-materials.ktx2` | `toktx --t2 --encode uastc --threads 1 --genmipmap spikes/atlas-renderer-decision/public/surfaces/ai-research/gameplay-materials.ktx2 spikes/atlas-renderer-decision/assets/source/surfaces/ai-research/landing-basin-gameplay-materials.png` |
| landing-basin-region-manifest | `spikes/atlas-renderer-decision/public/surfaces/ai-research/region-manifest.json` | `node spikes/atlas-renderer-decision/scripts/build-atlas-surface-manifest.mjs --root spikes/atlas-renderer-decision/public/surfaces/ai-research --output spikes/atlas-renderer-decision/public/surfaces/ai-research/region-manifest.json` |
| landing-basin-coordinate-frame-and-anchors | `spikes/atlas-renderer-decision/public/surfaces/ai-research/coordinate-frame-and-anchors.json` | Export `planet-local-meters`, spawn, research beacon, and return beacon from the approved shared source. |
| landing-basin-interaction-proxy | `spikes/atlas-renderer-decision/public/surfaces/ai-research/landing-basin-interaction-proxy.glb` | Export the proxy used for proximity, focus, and explicit activation; it must not use splat raycasts. |
| landing-basin-world-state-mechanism | `spikes/atlas-renderer-decision/public/surfaces/ai-research/landing-basin-access-gate.glb` | Export the persistent mesh access-gate mechanism and its collider binding from the approved source. |
| landing-basin-blocked-open-route | `spikes/atlas-renderer-decision/public/surfaces/ai-research/blocked-open-route.json` | Record the route blocked before activation and traversable after activation. |
| landing-basin-alignment-checkpoints | `spikes/atlas-renderer-decision/public/surfaces/ai-research/alignment-checkpoints.json` | Export ground, slope, step, wall, both beacons, interaction proxy, and mechanism checkpoints in meters. |
| landing-basin-offline-review-captures | `spikes/atlas-renderer-decision/assets/review/surfaces/ai-research/captures.json` | Capture the real final assets with gameplay/collider/navmesh/alignment overlays; do not synthesize approval. |

## Exact real inputs required

- An approved capture/design source for the bounded basin; the R0 probe PLY/RAD is explicitly ineligible.
- The real capture images/poses/calibration or scan data needed to derive the PLY and SPZ.
- Authored gameplay geometry sharing the same coordinate frame as the capture, including a visible boundary.
- Authored collider/navmesh, spawn, research beacon, return beacon, interaction proxy, access-gate mechanism, and blocked/open route.
- KTX2 source textures and material annotations from the final gameplay mesh.
- Fixed review cameras and overlay renders from the final files. A human reviewer must inspect these and record the review; this thread cannot mark it approved.

## Official RAD builder contract

- Repository: `https://github.com/sparkjsdev/spark`
- Tag: `v2.1.0`
- Commit: `f22236f95fdd8078f0c12e3aab479523d401daf6`
- Local source target: `spikes/atlas-renderer-decision/.spark-build`
- Cargo manifest:
  `spikes/atlas-renderer-decision/.spark-build/rust/build-lod/Cargo.toml`
- Cargo lock SHA-256:
  `2573bc2125a8afc4df6fca7bb243340be0135c054ae3539d00cec027405121f9`
- Rust toolchain: `1.88.0-x86_64-pc-windows-msvc`, invoked only with
  `cargo +1.88.0`
- Locked builder command:

```powershell
cargo +1.88.0 run --release --locked `
  --manifest-path spikes/atlas-renderer-decision/.spark-build/rust/build-lod/Cargo.toml `
  -- spikes/atlas-renderer-decision/assets/source/surfaces/ai-research/landing-basin-source.ply --quality
```

The planned `build-atlas-surface-rad.ps1` must execute exactly that command,
verify the pinned source and Cargo lock, record the builder-produced filename,
and move only the unchanged RAD bytes to
`spikes/atlas-renderer-decision/public/surfaces/ai-research/landing-basin.rad`.
The script must record the builder output hash before and after the move.
