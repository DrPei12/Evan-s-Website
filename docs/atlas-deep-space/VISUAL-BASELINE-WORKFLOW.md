# Atlas Deep Space visual baseline workflow

## Purpose

Atlas visual scenes are no longer approved from implementation-first guesses.
Every material visual scene must receive a user-selected cinematic reference
before its art direction is locked.

The reference is a target for composition, lighting, materials, depth, motion
language, and color. It is not evidence that the real-time scene already
matches, and it is not automatically a runtime texture or background plate.

## Required sequence

1. **Name one bounded scene.** Examples: AI Research orbital hero view, distant
   planet acquisition, near-orbit horizon, research-station flyby, or Surface
   landing basin.
2. **Generate at least three candidates.** Use the built-in image-generation
   path with a shared scene brief and deliberately different cinematic
   treatments. Label them A, B, and C; do not generate near-duplicates.
3. **Request one ordinary user selection.** The user may select one candidate,
   reject all, or request a targeted variation. No renderer or production-art
   decision is inferred from silence.
4. **Lock only the selected image.** Copy the selected bitmap into the relevant
   evidence directory. Record its final prompt, SHA-256, byte size, dimensions,
   generator path, creation date, scene ID, and user-selection date.
5. **Convert the image into measurable art targets.** Record camera framing,
   subject screen coverage, key/fill/rim direction, terminator placement,
   atmosphere thickness, depth layers, material response, emissive hierarchy,
   background density, and allowed post effects.
6. **Implement real 3D/WebGPU output.** Generated images may guide asset
   production but must not be placed behind the canvas or used as a flattened
   substitute for geometry, lighting, motion, collision, or lifecycle work
   unless the user explicitly approves a 2D plate for that exact purpose.
7. **Capture the same route in a real browser.** Bind screenshots and runtime
   text to the actual build, backend, source assets, camera state, and commit.
8. **Compare side by side.** Document confirmed matches, visible deviations,
   performance compromises, and the next single correction. Agent comparison
   does not replace user review.
9. **Ask for final scene review.** The user responds `approved` or gives
   concrete revisions. Approval applies only to the named reference and its
   bound implementation captures.

## Two real-time presentation modes

### Cinematic Approach

Uses a controlled camera and the full approved presentation stack: authored
environment layers, planetary scattering, station/asteroid composition,
cinematic exposure, bloom/glare, and bounded depth of field. It remains an
interactive real-time route, not an offline render.

### Assisted Flight

Uses the same approved assets and lighting identity while reducing effects that
interfere with keyboard/mouse control, target acquisition, readability, or
reference-PC performance. It may not silently replace assets with lower-quality
stand-ins.

## Acceptance boundaries

- A generated candidate is `preview`, not an asset-readiness artifact.
- A selected reference is `baseline-selected`, not `implementation-approved`.
- A matching browser capture still requires user visual review.
- Mobile, Surface, R1/soak, and the renderer decision are independent gates.
- Exact source/license review remains required for every production 3D asset.
- “Cinematic” describes the selected art target; it is not an automatic claim
  of offline feature-film VFX parity.

## Initial scene order

The sequence below is the previous candidate order and is paused by the
2026-08-25 direction reset. The selected orbital-hero baseline remains a
truthful historical selection, but neither it nor this sequence constrains the
new brainstorm. A future chosen direction must define a new scene order before
visual implementation resumes. See
[`BRAINSTORM-CONTEXT.md`](./BRAINSTORM-CONTEXT.md).

1. `deep-space/ai-research-orbital-hero`
2. `deep-space/distant-planet-acquisition`
3. `deep-space/near-orbit-horizon`
4. `deep-space/research-station-flyby`

Surface visual baselines resume only when the Deep Space sequence and the
approved Surface source boundary permit them.
