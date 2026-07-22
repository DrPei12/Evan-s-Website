export type ProbeOnlyAsset = {
  id: string
  url: string
  licenseUrl: string
  source: 'deterministic-generated' | 'licensed-public'
  purpose: 'r0-probe-only'
  bytes: number
  sha256: string
  payloadSha256: string
  builder: {
    project: '@sparkjsdev/spark'
    tag: 'v2.1.0'
    commit: string
    cargoLockSha256: string
    rustToolchain: '1.88.0-x86_64-pc-windows-msvc'
    command: string
  }
}

export const PROBE_ONLY_ASSETS: readonly ProbeOnlyAsset[] = [
  {
    id: 'atlas-deterministic-r0-probe',
    url: '/r0-assets/probe-source-lod.rad',
    licenseUrl: '/r0-assets/LICENSE.txt',
    source: 'deterministic-generated',
    purpose: 'r0-probe-only',
    bytes: 4_767_616,
    sha256: 'fa551741b687c9ec96f63450ffb57d8a7ed9a8f45d14930618fbb1a5c369c92c',
    payloadSha256:
      'eb042b2992283b43c54422801f70692fea4114ae1b88dab730e24142e6177799',
    builder: {
      project: '@sparkjsdev/spark',
      tag: 'v2.1.0',
      commit: 'f22236f95fdd8078f0c12e3aab479523d401daf6',
      cargoLockSha256:
        '2573bc2125a8afc4df6fca7bb243340be0135c054ae3539d00cec027405121f9',
      rustToolchain: '1.88.0-x86_64-pc-windows-msvc',
      command:
        'cargo +1.88.0 run --release --locked --manifest-path spikes/atlas-renderer-decision/.spark-build/rust/build-lod/Cargo.toml -- spikes/atlas-renderer-decision/public/r0-assets/probe-source.ply --quality',
    },
  },
]
