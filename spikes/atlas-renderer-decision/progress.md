Original prompt: 继续推进吧（当前优先 Deep Space，做到接近星球产生视觉效果；Surface 暂停。）

## 2026-08-11

- Current production `/knowledge/space` remains renderer-neutral and intentionally unconfigured.
- Build the visual/playable proof only inside the renderer-decision spike.
- Target slice: one canvas, deterministic fixed-step flight, target selection, observable HUD, and AI Research planet `point -> sphere -> atmosphere -> near` presentation.
- Do not claim production renderer selection, Candidate S completion, Surface completion, or R1 completion from this slice.
- Read-only contract audit confirmed the actual planet renderer is still absent; current ship/station assets do not include authored planet textures.
- Candidate may use deterministic procedural planet material only when labeled `procedural-candidate`; it does not close Plan 03 asset readiness or human visual approval.
- Three `0.184.0` requires `RenderPipeline` rather than the deprecated `PostProcessing`; true Candidate WebGPU support must verify `renderer.backend.isWebGPUBackend === true` after `renderer.init()`.

## TODO

- Add a separate Vite candidate entry without changing the Gate R0 page.
- Implement and test hysteretic planet LOD plus deterministic transition state.
- Assemble a candidate WebGPU runtime with explicit compatibility and lifecycle cleanup.
- Wire keyboard/mouse flight, targeting, approach state, and text observability.
- Run the shared web-game Playwright client, inspect screenshots, and record console/lifecycle results.
