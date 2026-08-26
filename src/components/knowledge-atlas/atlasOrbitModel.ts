export type AtlasSatelliteClearance = {
  surfaceExtent: number
  orbitRadius: number
  minimumGap: number
}

export function computeAtlasSatelliteBodySize(planetRadius: number) {
  return Math.max(0.085, Math.min(0.145, planetRadius * 0.12))
}

export function computeAtlasSatelliteNominalRadius({
  encodedOrbitRadius,
  satelliteIndex,
}: {
  encodedOrbitRadius: number
  satelliteIndex: number
}) {
  return (encodedOrbitRadius / 48) * (1 + satelliteIndex * 0.055)
}

export function computeAtlasSatelliteClearance({
  planetRadius,
  ringOuterRadius,
  craftClearance,
  nominalRadius,
  satelliteIndex,
}: {
  planetRadius: number
  ringOuterRadius?: number
  craftClearance: number
  nominalRadius: number
  satelliteIndex: number
}): AtlasSatelliteClearance {
  const surfaceExtent = ringOuterRadius ?? planetRadius * 1.04
  const safeRadius =
    surfaceExtent +
    craftClearance +
    planetRadius * 0.055 +
    satelliteIndex * (craftClearance * 0.16 + planetRadius * 0.025)
  const orbitRadius = Math.max(nominalRadius, safeRadius)

  return {
    surfaceExtent,
    orbitRadius,
    minimumGap: orbitRadius - surfaceExtent - craftClearance,
  }
}
