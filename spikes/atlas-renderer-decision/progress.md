Original prompt: 继续推进吧（当前优先 Deep Space，做到接近星球产生视觉效果；Surface 暂停。）

## 2026-08-11

- Current production `/knowledge/space` remains renderer-neutral and intentionally unconfigured.
- Build the visual/playable proof only inside the renderer-decision spike.
- Target slice: one canvas, deterministic fixed-step flight, target selection, observable HUD, and AI Research planet `point -> sphere -> atmosphere -> near` presentation.
- Do not claim production renderer selection, Candidate S completion, Surface completion, or R1 completion from this slice.
- Read-only contract audit confirmed the actual planet renderer is still absent; current ship/station assets do not include authored planet textures.
- Candidate may use deterministic procedural planet material only when labeled `procedural-candidate`; it does not close Plan 03 asset readiness or human visual approval.
- Three `0.184.0` requires `RenderPipeline` rather than the deprecated `PostProcessing`; true Candidate WebGPU support must verify `renderer.backend.isWebGPUBackend === true` after `renderer.init()`.
- Added and committed the isolated `/deep-space/` MPA shell, hysteretic planet LOD, strict WebGPU ownership boundary, deterministic 60 Hz candidate flight simulation, and stale-shell ownership fix.
- Added and committed the layered procedural-candidate planet visual (`point -> sphere -> atmosphere -> near`) and fail-closed approach controller. Focused visual/control verification is 17/17 and the spike production build passes at this checkpoint.
- The remaining delivery for a useful demo is the browser runtime integration, page controls/HUD, real browser visual inspection, and lifecycle replay.
- Integrated the strict candidate runtime into `/deep-space/` with explicit target/autopilot, manual, pointer-lock, fullscreen, deterministic time, and authoritative text-state controls.
- The mandatory shared web-game client ran successfully and confirmed its bundled Chromium/SwiftShader path fails closed with `could not acquire a WebGPU adapter`; it does not silently fall back to WebGL.
- A headed run with the installed Chrome and `--enable-unsafe-webgpu` acquired the real WebGPU backend, loaded one canvas plus the scout/relic GLBs, and captured all four settled approach bands under `output/web-game/deep-space-chrome/`.
- Browser controls passed: manual takeover, autopilot resume, fullscreen enter/exit, and pointer-lock enter/exit. Five page reload cycles each returned `running`, `backend=webgpu`, and exactly one canvas; the run recorded zero console/page errors.
- Visual inspection rejected the first striped procedural planet. It was replaced with multi-octave 3D procedural noise, HUD overflow was removed, and the star backdrop was camera-centered so the approach does not lose its deep-space field.
- User review then rejected the coarse planet treatment and the apparently static ship, using Bruno Simon's vehicle presentation as the expected modeling/animation direction. This is an acceptance gap, not a completed visual review.
- Source inspection found the scout is an authored 37-mesh Blender/GLB asset but has zero animation clips. Three GLTFLoader also sanitizes authored node names, and the original authored +X nose needed an explicit adapter to match the simulation -Z forward axis.
- Added a strict visual-vehicle rig around the existing traceable asset: authoritative transform and visual response are separate; main thrust, speed, braking, yaw/roll RCS, wing sweep, and 11 sequenced dorsal airbrakes now update deterministically. Missing required rig nodes fail closed.
- Added a separate elastic flight-view controller with speed-dependent framing/FOV, bounded camera lag, steering roll, deterministic speed references, reduced-motion behavior, and ownership-safe cleanup. Camera tuning now keeps the ship readable at maximum candidate speed instead of pulling it into a small static silhouette.
- Reworked the planet candidate material into deep ocean, continental shelf, highlands, polar ice, sparse research emissive detail, near-band micro detail, roughness variation, geometric relief, clouds, and Fresnel atmosphere. It remains procedural candidate evidence, not an authored production planet.
- A real Chrome WebGPU keyboard run exposed that clicking `MANUAL` left focus on the button, causing the PC input system to suppress W/A/D/E/Shift. The page boundary now blurs action controls before flight input resumes; a focused regression test and real-browser replay cover the defect.
- Latest real-browser replay reached the settled atmosphere band and then applied W+D+E followed by Shift. It measured visible thrust plume, engine response, 3.80-degree wing sweep, -5.57-degree ship bank, -1.01-degree camera roll, 99.20% airbrake deployment, zero plume while braking, one canvas, and zero browser errors. Evidence and screenshots are under `output/web-game/deep-space-chrome/`.
- This closes the "ship does not move" defect for the candidate, but it does not claim full Bruno Simon art/physics parity: the present ship still uses the Atlas scout asset and code-driven articulation rather than a newly authored hero-vehicle asset set.

## TODO

- Present the current approach plus powered-bank/braking captures for user review; visual approval remains a normal human decision.
- If the new direction is approved, the next visual-quality slice is authored hero-ship refinement (materials, nozzle/interior detail, and more deliberate secondary motion), not Surface work.
- Keep the procedural planet explicitly candidate-only; authored production planet textures and renderer selection remain unresolved.
- Candidate Surface, reference-PC R1, 20-minute soak, and renderer decision remain outside this Deep Space checkpoint.

## 2026-08-12 planet-lighting correction

- Reproduced the user's fake-lighting report in the strict candidate: shared vehicle fill flattened the day/night response, the cloud shell was effectively unlit, the surface had a global emissive floor, and night-side limb visibility was excessive.
- Isolated planet lighting with an off-axis planet-owned directional sun attached directly to the PBR surface/near/cloud TSL light nodes. Kept vehicle ambient, hemisphere, key, and camera lights out of those materials.
- Added sun-weighted PBR cloud visibility, 0.8% night albedo, 6% night cloud visibility, 8% night atmospheric visibility, a broad 24km front haze, and a weaker 48km outer limb.
- Captured and inspected five Chrome/WebGPU candidate routes. Rejected the first four ineffective-isolation and uniform-blue-limb variants; promoted only `chrome-v5-physical-limb` to the tracked v2 review package.
- Current browser evidence: strict WebGPU, one canvas, zero errors, 617733.32m near-orbit altitude, and measurable orbital displacement over twelve seconds.
- Fresh verification: focused 58/58, spike 163/163, root 458/458, lint and both builds passed, Next 265/265, isolation scan clean, diff-check clean.

The user approved the v2 planet-lighting visual direction on 2026-08-12. This
does not approve Space Asset Readiness or choose a renderer. The planet remains
Earth-derived candidate art, and the user directed the next work toward the
temporary scout's still-open Bruno-level vehicle-art gap.

## 2026-08-13 Bruno-standard vehicle direction

- The user's `approve` authorizes continued work toward the Bruno-level bar; it
  is not final acceptance of the current art and is not a renderer decision.
- Replaced the temporary scout hero source with an Atlas derivative of the
  professionally authored CC0 `4060.b Spaceship` by thecali, using Benedikt
  Bitterli's public PBR conversion. The exact 9,937,028-byte vendor archive and
  its SHA-256 `068c8ba17bd956723fa6fedc6ddcb9020c59367ab1749e4089371520e9ebe5fc`
  are committed with source/license records.
- Bruno Simon's public project is used only as a quality and interaction
  benchmark; no Bruno asset, texture, topology, or code was copied.
- The rebuilt skiff is 86 meshes / 9 materials / 341020 vertices, with a pale
  porcelain/fog/sky/apricot palette, bubble canopy, radial engines, mechanical
  service detail, gimbals, sequential airbrakes, reactor/sensor response,
  attitude thrusters, and separate main/boost exhaust.
- Final candidate GLB SHA-256 is
  `f18b902a56a37f83bcbfe1e7b92184b189fff0493fde8c6630e03f45c4896694`.
- Reframed the real browser chase camera onto the canopy side while preserving
  complete-globe composition; reduced ship bank/pitch and camera roll, and
  added exponential manual-steering response/retention to remove frame twitch.
- Rebalanced orbital lighting to one isolated oblique star, a physically dark
  night side, restrained limb scatter, independent cloud light, and separate
  vehicle fill/rim lights.
- Final real Chrome/WebGPU control replay under
  `output/web-game/hero-skiff-v4b-controls-final/` reports one canvas, zero
  browser errors, W thrust 1, Shift boost 1, Ctrl descent -0.1126, X brake 1,
  mouse yaw +0.1630/-0.1608, and 120ms direction reversal.
- Final browser planet/camera replay under
  `output/web-game/hero-skiff-v3w-port-camera/` reports strict WebGPU,
  `near-orbit-hold`, 617733.32m altitude, complete-globe framing, and movement
  over the twelve-second orbital pair.
- Fresh verification: root 458/458, spike 163/163, lint exit 0, both builds
  exit 0, production isolation 4/4, and diff/dependency scans clean.
- Commits: `84fc8d9`, `640adc0`, `34f89c2`.

This is ready for a new human visual review, not an assertion that Bruno parity
has already been achieved. Production Space remains unconfigured and Surface,
Candidate S, R1/soak, and renderer selection remain incomplete.
