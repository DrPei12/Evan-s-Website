# Atlas Deep-Space Evidence

This directory is reserved for execution evidence produced by the plans:

- `renderer-decision/`: R0 capability facts, Asset Readiness, R1 runtime evidence, one plain renderer decision, and ordinary review artifacts.
- `visual/`: approved screenshots and video references.
- `performance/`: profiler, network, lifecycle, and real-device records.

No renderer evidence artifact is integrated into this branch yet. The clean `codex/atlas-gate-r0` candidate at `ec5a4d9` contains the latest R0, Space asset, schema, verifier, and test work; its exact state is recorded in [STATUS.md](../STATUS.md). Integrate those artifacts together with their implementation rather than copying isolated passing files.

Evidence here is engineering evidence, not a security protocol. Do not create signing keys, nonce/challenge records, trust roots, signed receipts, Capability Exception confirmations, or cryptographic approval chains. Ordinary file hashes may identify the exact asset, trace, or capture that was reviewed.
