# Atlas Space WebGPU Asset Readiness Review

This is the retained compatibility path for the Space-only review package.
The canonical scoped review is
[`asset-readiness-space-review.md`](./asset-readiness-space-review.md).
This package covers Space assets only. Surface readiness, Gate R1, and the
production renderer decision are reviewed separately.

Status: `pending — awaiting ordinary Bruno-level user review`

Candidate set: `webgpu-mesh`

Asset set: `atlas-first-release-webgpu-mesh`

Gate R0 report SHA-256: `a9989075a78771ff87974765866e732c7cc207ab67e4c1ce97c7346694cc5100`

Review renderer: Blender 4.5.11 LTS, EEVEE Next, fixed Atlas stellar key/fill/rim lighting, true-black world background.

Reference machine display adapters:

- NVIDIA GeForce RTX 4060 Laptop GPU, driver `32.0.15.8180`
- AMD Radeon(TM) 780M, driver `31.0.14005.22001`

The captures are offline asset-review evidence, not Gate R1 browser, performance, or real-device evidence.

## Review inputs

- Capture directory: `output/atlas-renderer-decision/asset-review`
- Capture manifest: `output/atlas-renderer-decision/asset-review/review-captures.json`
- Capture manifest SHA-256: `7b16fa0eb3711749006a54d531b8d431fcd3677cfeaf53d00694aa7448fb8ec9`
- Toolchain evidence: `output/atlas-renderer-decision/asset-toolchain.json`
- Toolchain evidence SHA-256: `e557b25fee1cb455060c861a9b8ad0e50845d3c60b9d94820c6d4611307631ab`
- Reproducibility evidence: `output/atlas-renderer-decision/asset-reproducibility.json`
- Reproducibility evidence SHA-256: `53ea8283ca39bff3a347ea92b1b5bb4fe3225acbac7eed52c7abf1d3fa3857c0`

The GLB, KTX2, collider, and page-manifest clean exports are whole-file deterministic. A separate repeat render found identical decoded pixels in 20 of 33 captures. The remaining EEVEE captures differed only at raster edges: at most 218 channel values per image changed, the maximum channel delta was 7, and the highest mean delta was `0.000063`. The final immutable review package is the capture manifest hash above; review-image hashes are evidence identities, not claims that GPU rasterization is byte-for-byte repeatable.

## Automated evidence

| Check | Automated result | Evidence |
| --- | --- | --- |
| Ship source and ownership | recorded | `spikes/atlas-renderer-decision/assets/source/provenance.json` |
| Ship turntable | captured | `ship-turntable.png`, SHA-256 `9de64533c06b2f75fcfee1a156251ef0bf7dfa7c6be038cab5caba2e4b0fdfb7` |
| Ship material close-up | captured | `ship-material-close.png`, SHA-256 `8f6196bf7d2d351a6221294c246b6fc29d6477cb36b4ee29a821ad6f8a509c41` |
| Relic turntable | captured | `station-turntable.png`, SHA-256 `f80629607291ea95b7cdc2697ee0d6e30fb807bf8146aa83a2484772d112a25b` |
| Relic distant silhouette | captured | `station-silhouette.png`, SHA-256 `0770e0c25774c8b6739c9cad7dd7f2a3165ff0bfdaa3c82fcc0bf88e9e08a65e` |
| Relic macro detail | captured | `station-macro-detail.png`, SHA-256 `3d82759936a8bf45f8ab2954e3a9042b8c7df297181b8d5bb462df5030e4161e` |
| Relic close detail | captured | `station-close-detail.png`, SHA-256 `65079fa4c97b59ba206ea2fa36e0e5170a9c96ce608e82b8e2f27ab25f613ace` |
| True-black edge behavior | captured; corner pixel is RGBA `0,0,0,255` | `station-true-black-edge.png`, SHA-256 `3ca0c67057e694f57413c72c6b594cedfc95c3750a94ca33dbef4ed174e276f7` |
| Coarse recognizability | captured | `station-coarse-only.png`, SHA-256 `12afe30a199eb9d02161db04b72d32d3e5c23017447be9e560f4c194cb5585ae` |
| First geometry refinement | captured | `station-coarse-geometry-1.png`, SHA-256 `e76f1c9acab824afb9b01ce03d57b9fb20aa2a0e9979196c2332867c4efab132` |
| Full geometry refinement | captured | `station-fully-refined-pages.png`, SHA-256 `34aedc4119007509ce3acc8292fa6ef048084aa14ea9fe915a118aa4115d85a3` |
| Material refinement | captured | `station-material-refinement.png`, SHA-256 `41cbd120e37c244ab6b2815fa5479cc6c50f7d0c7e7380f118f6a820c7d77a9e` |
| Final reference | captured | `station-final-reference.png`, SHA-256 `0805951d15346847eda6db249a270f4d9ed6bcba4da40ff58c98c3dddce17274` |
| Fully refined pages versus final mesh | captured | `station-pages-vs-final.png`, SHA-256 `0df52752e9ead1a4b4dfdb157a206f7b5a732488d8ca7df94c0a4ffefcf59e0e` |
| Independent collider alignment | captured for verification only | `station-collider-overlay.png`, SHA-256 `28400187d5120ff4a1eb414fc40729a02552460018a14eba37abd0ea55187cab` |

## Bruno-level review

Reviewer: not assigned

Reviewed at: not recorded

| Blocking review question | Human result |
| --- | --- |
| Ship silhouette is distinctive and readable at operational distance | awaiting explicit user review |
| Ship hull, canopy, engines, armor seams, RCS, and PBR response meet final-quality expectations | awaiting explicit user review |
| Relic silhouette communicates a large navigation station at distance | awaiting explicit user review |
| Relic macro and close detail meet final-quality expectations | awaiting explicit user review |
| Coarse, geometry-1, geometry-2, and material refinement preserve one authored identity | awaiting explicit user review |
| Fully refined pages match the final reference mesh | awaiting explicit user review |
| True-black edge, bloom, emissive color, and fixed stellar lighting remain controlled | awaiting explicit user review |
| Collider aligns with the visual station while remaining absent from the formal image | awaiting explicit user review |

No human result has been recorded. This Space review remains pending, and
combined Asset Readiness remains blocked until the flagship Surface final
assets and both ordinary Bruno-level reviews pass.
