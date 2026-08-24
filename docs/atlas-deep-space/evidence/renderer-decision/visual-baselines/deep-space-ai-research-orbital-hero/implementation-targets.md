# AI Research orbital hero implementation targets

## Composition

- Output aspect: 16:9 desktop hero frame.
- Planet: left side, approximately 48–55% of frame width; limb must remain
  complete enough to read planetary scale while the body may crop at left and
  bottom.
- Hero craft: right-middle foreground, approximately 30–38% of frame width;
  aft engine and layered hull materials must be readable without obscuring the
  planet.
- Research station: upper-right secondary silhouette, approximately 15–24% of
  frame width, visually behind the craft.
- Milky Way: diagonal upper-center/right depth layer; it must not read as a
  flat repeated star texture.
- Foreground asteroids: limited to framing layers at bottom-left/bottom-right;
  they may not block flight, target, or control UI.
- Preserve dark UI-safe regions at top-left, top-right, and bottom-center.

## Lighting and materials

- One coherent sun at the planet limb near center-left/center.
- Warm solar key and restrained horizontal flare; no second key light.
- Cool planetary bounce on the craft underside and port-facing surfaces.
- Thin daylight atmosphere with a physically dark night side.
- Night emission must remain geographically sparse and disappear on the day
  side.
- Craft palette: pale ceramic-white, light gray, graphite, restrained warm
  service lights, blue-white exhaust.
- Craft requires authored PBR variation: panel seams, bevel response,
  roughness breakup, emissive hierarchy, and nonverbal micro-detail. Vertex or
  mesh count alone is not an acceptance proxy.

## Depth and post effects

- ACES/sRGB remains the base color pipeline.
- Bloom must preserve hull edges and city-light structure.
- Anamorphic glare is limited to the sun and dominant aft engine.
- Cinematic Approach may use bounded foreground depth of field; Assisted
  Flight disables or reduces it for keyboard/mouse clarity.
- Vignette, chromatic aberration, and lens artifacts must be subtle enough that
  they do not hide rendering defects.

## Real-time evidence

- The selected image is never used as a canvas background plate.
- Browser captures must bind camera, source assets, backend, commit, and
  runtime state.
- Comparison captures must include the selected baseline, Cinematic Approach,
  and Assisted Flight at the same 16:9 viewport.
- User `approved` is required after the browser comparison; baseline selection
  alone is not implementation approval.
