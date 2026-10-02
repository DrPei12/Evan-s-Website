# Homepage entrance review

Base: `7d152e126d6a6f5b68165c4904a56cab5b8e2211`. Isolated branch: `codex/home-star-continuity`.

The old entrance created 9,000 independently colored particles in a random five-arm spiral. The photograph used a separate drifting CSS transform. A particle therefore had no corresponding source star, and the name appeared before the convergence became legible.

The new entrance extracts 3,022 non-overlapping luminous peaks from the existing photograph, excluding the Earth, sun and diffuse Milky Way. Each catalog entry retains its source pixel position, RGB color, measured brightness and original 11 × 11 light residual. A lossless background plus this residual atlas reconstructs the decoded original **exactly** (maximum channel error 0). A selected source's residual is removed from the background and drawn only once along its continuous path. This avoids duplicate/ghost source stars.

Desktop uses up to 1,750 visible stars; mobile up to 750. The background and every star use the same cover transform (desktop 50% / mobile 68% horizontal position). Spatial matching preserves source neighborhoods. There are no random starts, random colors, independent ring particles, opening rotation, or explosion. The original point-spread function and color are retained while the stars approach a common focus plane. The photograph dims gently behind EP as the same light gathers.

The sky holds for 450ms; convergence lasts 2,450ms with zero endpoint velocity. Name characters begin at 2,350ms, separated by 48ms and moving only 0.3em over 620ms. Name and action timing follow decoded image readiness. The accessible heading remains whole.

Canvas 2D is deliberate: the motion is registered to a photograph, so perspective projection and WebGL add alignment and failure risks without helping this entrance. WebGL-disabled browsers render the same effect. Rendering stops once settled and pauses offscreen / in hidden tabs. Reduced motion draws the final still. Canvas or image failure reveals a clearly static EP/ring and readable name.

## Scope and references

Only the homepage components, their small geometry utility, derived image assets and verification scripts change. The explicit `turbopack.root` prevents a parent-directory lockfile from making Next scan outside this isolated checkout; it is not a dependency or site redesign. No blog, other page or production branch changes.

Reference concepts supplied by the parent research: [React Bits Particle Text](https://reactbits.dev/text-animations/particle-text), [React Bits Split Text](https://reactbits.dev/text-animations/split-text), [Codrops image particles](https://tympanus.net/codrops/2019/01/17/interactive-particles-with-three-js/). Implemented independently. No paid React Bits Pro source used. The Codrops live demo and Particle Morph animation were not verified; no Astra6 interface was supplied or claimed as viewed.

## Validation

- `node scripts/extract-home-stars.mjs`: deterministic catalog generation, 3,022 source stars, exact reconstruction.
- `node --test tests/*.test.ts`: full repository suite plus reconstruction, cover-coordinate and bijective matching checks.
- `node node_modules/eslint/bin/eslint.js . --max-warnings=0`.
- `node node_modules/typescript/bin/tsc --noEmit`.
- `node node_modules/next/dist/bin/next build`: default Turbopack production build, 287 generated pages.
- `node scripts/verify-home-entrance.mjs`: reduced motion, disabled WebGL, disabled canvas, delayed/failed image, delayed local fonts, route return, resize, scroll return and reload.
- `scripts/capture-home-entrance.mjs`: real-time Edge desktop/mobile recordings, old and new; staged snapshots and browser errors.
- `scripts/capture-home-stages.mjs`: exact browser-clock stages at 0 / 450 / 1100 / 1800 / 2350 / 2700 / 3100 / 3800ms. These supplement the unpaused recordings.

Evidence is under `output/playwright/` (gitignored): `home-before`, `home-final`, `home-stages`, `home-checks`. Production preview runs locally on port 3013. Recordings are WebM, playable in Edge/Chrome. Source extraction assets add approximately 3.4MB uncompressed transfer before HTTP compression; the exact lossless residual relationship is prioritized over lossy recompression. The original photo remains visible while the effect assets load.

Visual review refinement: final sprite scale is limited to 1.4× on mobile and 1.55× on desktop relative to the photograph's rendered star, keeping the source cores sharper. Exact-phase screenshots explicitly seek CSS animations as well as the JavaScript clock; Playwright's clock alone does not virtualize the CSS compositor. The unpaused 6s recording confirms that the mobile introduction and both CTAs reach full opacity. Earlier clock-only 3.8s captures understated their opacity and are superseded by the corrected evidence.

## Review boundary

This branch is a visual proposal for review. No merge or production deployment is authorized here. Replay intentionally starts the entrance again; the continuous identity guarantee applies to the entrance itself. Extreme resize can choose a different visible subset, but all positions are recalculated from the same source-image coordinate system.
