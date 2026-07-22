import {
  runInitialSparkCapabilityProbe,
  runSparkReinitializationProbe,
} from './SparkCapabilityProbe.ts'

const host = document.querySelector<HTMLDivElement>('#app')
if (!host) {
  throw new Error('atlas-r0-host-missing')
}

host.dataset.atlasR0Harness = 'ready'
host.textContent = 'Atlas Gate R0 public-API probe harness'

window.__atlasR0Probe = {
  runInitial: runInitialSparkCapabilityProbe,
  runReinitialization: runSparkReinitializationProbe,
}

declare global {
  interface Window {
    __atlasR0Probe: {
      runInitial: typeof runInitialSparkCapabilityProbe
      runReinitialization: typeof runSparkReinitializationProbe
    }
  }
}
