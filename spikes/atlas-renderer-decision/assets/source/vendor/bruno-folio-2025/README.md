# Bruno Simon Folio 2025 benchmark source

Pinned upstream: `https://github.com/brunosimon/folio-2025`, branch `main`,
retrieved 2026-08-13.

- `default.glb`: upstream `static/vehicle/default.glb`; MIT licensed vehicle
  geometry and palette reference used as an attributed derivative source.
- `VisualVehicle.js`: upstream `sources/Game/World/VisualVehicle.js`; preserved
  as an auditable interaction/animation benchmark. Atlas does not import this
  file at runtime.
- `LICENSE.md`: upstream root `license.md`.

Atlas keeps these files only inside the renderer-candidate spike. Production
Space does not import the model or Bruno's runtime code. The Atlas derivative
must retain attribution and must not be represented as original Bruno work.
