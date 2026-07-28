# Atlas progress register

## Active branch model

| Ref | Responsibility | Status |
| --- | --- | --- |
| `codex/atlas` | The only active Atlas scene-and-interaction line: Orbit Hub, Deep Space, navigation, interaction, state, and runtime integration. | Active |
| `codex/atlas-surface-assets` | Real Surface source assets, conversion outputs, asset manifest, review captures, and handoff evidence. It does not control scene architecture. | Active support line |
| `archive/atlas-phase-ab-pre-rebase-20260722` | Exact pre-rebase Phase A+B integration snapshot. | Historical tag |
| `archive/atlas-phase-b-renderer-pc-20260722` | Exact Phase B PC renderer-proof snapshot. | Historical tag |
| `archive/atlas-gate-r0-20260721` | Deprecated renderer Gate R0 reference snapshot. | Historical tag |

`master` remains the website release branch. Atlas work does not merge to it
until the scene-and-interaction milestone is independently verified.

## External diagnostic archive

The historical Phase AB report records the original working location
`D:\Desktop\Atlas-Phase-AB-Integration-Diagnostics-20260722`. On 2026-07-28
the complete non-runtime diagnostic material was moved, without modification,
to:

`D:\Desktop\Atlas-Archives\atlas-phase-ab-integration-diagnostics-20260722`

It contains the Spark CRLF quarantine, two source-clone diagnostics, and
`spark-v2.1.0-2.tar`. The tar SHA-256 is
`E731F90C03D13A18FD957455E4750DF9850405B24ACCD719EAFA4A92E803A7A9`.
This archive is reference material only; active Atlas builds and runtime code
must not depend on it.

## Current product truth

The completed product seam is **Orbit Hub to `/knowledge/space`**:

- versioned Explore and targeted `LaunchIntent` URLs;
- Orbit canvas teardown before navigation;
- an independent Space route with loading/error recovery;
- return-to-Orbit, reduced-motion, and lifecycle coverage.

The Space route is still a shell, not a finished flight or Surface runtime.
The next mainline outcome is a playable minimum Deep Space loop: enter from
Orbit, move/navigate, observe meaningful state, target a destination, and
return without lifecycle leaks.

## Verification record

Historical Phase A+B evidence from 2026-07-22 remains in the dated reports
under `reports/`. At canonicalization on 2026-07-28:

- `npm test` passed: **215/215**;
- `npm run lint` passed with **zero warnings and zero errors**;
- the production build was started and generated Next build artifacts, but the
  agent execution window ended before an exit code was observed. It must be
  rerun to completion before a release claim.

## Delivery rules

1. Commit scene, interaction, and runtime work only to `codex/atlas`.
2. Keep Surface binary/source assets and review outputs on
   `codex/atlas-surface-assets`; integrate only a reviewed, versioned handoff.
3. Preserve reports as dated evidence. Update this register for present state;
   do not rewrite historical reports to make unfinished work look complete.
4. Before each Atlas milestone, rebase `codex/atlas` onto committed `master`,
   run test and lint, and run a completed production build when routing or
   rendering changes.
