# Surface asset handoff contract

## Ownership

`codex/atlas` owns the Orbit and Deep Space scene architecture, interaction
state, routes, loading/recovery behavior, and the runtime-facing asset
interface. `codex/atlas-surface-assets` owns the real Surface source material,
derived runtime files, conversion provenance, review captures, and the asset
manifest that satisfies this contract.

Surface asset work is a dependency of the Surface release and renderer choice;
it is **not** a blocker for Orbit or Deep Space interaction progress.

## Required handoff contents

Each reviewed handoff supplies:

1. a versioned manifest with asset identifiers, formats, hashes, and source
   provenance;
2. documented coordinate-system and scale assumptions;
3. explicit anchors for spawn, interaction, navigation, and return-to-Orbit;
4. loading/error behavior for absent, invalid, or incompatible assets; and
5. review captures plus any conversion notes needed to reproduce the runtime
   package.

The scene branch must continue to render a clear fallback when no reviewed
Surface manifest is available. The asset branch must not silently change
interaction semantics or route ownership.

## Integration rule

Integrate a Surface handoff into `codex/atlas` only through a reviewed commit
that updates the manifest, its runtime adapter, and the associated verification
evidence together. Do not merge renderer-Gate experiments wholesale.
