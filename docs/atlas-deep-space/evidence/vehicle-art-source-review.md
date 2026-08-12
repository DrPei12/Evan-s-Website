# Deep Space vehicle art source review

Date: 2026-08-12
Status: candidate research only; no third-party vehicle has been integrated

## User acceptance target

The current scripted Atlas scout is below the requested launch-test art bar.
The target is the *experience quality* visible in Bruno Simon's vehicle rather
than a triangle-count target: a coherent silhouette, intentional secondary
forms, a controlled palette, readable emissive features, and visual motion
driven by steering, propulsion, braking, and vehicle state.

The three user-supplied reference captures emphasize:

- one immediately readable primary silhouette;
- separate body, wheel/propulsion, guard, light, roof, and cargo/reactor forms;
- dense details grouped into clear functional regions rather than scattered
  primitives;
- a small material palette with strong warm emissive accents;
- visible steering, suspension, light, and energy feedback.

## Bruno reference audit

- Source: <https://github.com/brunosimon/folio-2025>
- Audited commit: `41046b57eeed8d156d9c3fd7fa259900baef7816`
- Repository license: MIT, copyright Bruno Simon (2025)
- Audited vehicle GLB SHA-256:
  `912c44cd353181a27a99e0267183c871dcf8756abbc3fa9a120d3e6b400b1a5d`
- Audited `VisualVehicle.js` SHA-256:
  `5eb8e7319370adb35dc90de4b285209f9de27eaf775e685686efb629be2d6ff8`

The default vehicle GLB contains 24 named nodes, 18 meshes, 18 primitives,
five materials, one texture, and zero embedded animation clips. Its runtime
code adds the behavior the static asset does not contain: wheel steering and
spin, suspension travel and scale, paint replacement, light changes, antenna
tracking, and energy/boost material response. This is the relevant reference
architecture for Atlas: a strong authored asset plus state-driven runtime
articulation. Raw mesh count is not a useful quality claim.

Bruno's car is a reference and implementation study, not the Atlas ship to
copy. Atlas must preserve its own vehicle identity and credit any reused
licensed material if reuse is later approved.

## Source-channel findings

### Rejected as the final hero source

- Kenney Space Kit: CC0 and easy to redistribute, but deliberately low-poly;
  suitable for prototyping, not the requested hero-vehicle bar.
- Quaternius public-domain ships: similarly safe and performant, but too
  coarse for a close third-person hero composition.
- Polyy.AI spaceship pack: CC0 and PBR, but explicitly AI-assisted and
  low-poly; it does not solve the authored form and animation requirement.
- Existing scripted Atlas scout: traceable and riggable, but the current
  browser captures still expose primitive aggregation and insufficient
  secondary form. Further script-only geometry passes have diminishing value.

### Visually promising but not yet eligible

- BlenderKit `Deimos Dragon` is rigged and contains many movable parts, but it
  is distributed under BlenderKit's royalty-free terms. Those terms require a
  software-incorporated asset not to be easily separable. A browser-delivered
  open GLB is therefore a licensing risk unless the creator grants explicit
  web-distribution permission. It is not approved for integration.
- Downloadable Sketchfab CC BY ships can permit modification and web delivery
  with attribution. The stronger candidates still require an authenticated
  download, provenance review, editable-source inspection, material/texture
  inspection, and a derivative rig pass. Search-page thumbnails are not an
  asset handoff and have not been committed.

## Recommended production path

Replace the scripted scout source with one professionally authored,
game-ready, editable ship whose license explicitly allows browser delivery.
The source must provide:

1. original `.blend` or equivalent editable source plus GLB export;
2. clean topology and UVs;
3. PBR base-color, roughness, metallic, normal, AO, and emissive maps;
4. separated engine/nozzle, control-surface, airbrake, sensor, canopy, and
   reactor/light nodes;
5. a light, restrained Atlas palette that can be redistributed;
6. explicit commercial and web-delivery rights;
7. recorded author, direct URL, license text, version/date, and SHA-256.

Atlas can then keep its existing authoritative flight simulation and adapt the
visual behavior contract to the new rig: steering response, wing/control
surfaces, engine gimbal, normal thrust, Shift boost, braking, sensor response,
and secondary motion. Asset selection does not select a production renderer.

If no reviewed CC BY/CC0 source meets the visual bar, the honest next channel
is a commissioned hard-surface artist or a paid asset with an explicit web
distribution grant. Purchasing or commissioning requires user approval; it
will not be inferred from this review.
