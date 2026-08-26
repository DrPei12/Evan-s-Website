export type AtlasSatelliteClearance = {
  surfaceExtent: number
  orbitRadius: number
  minimumGap: number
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
    planetRadius * 0.2 +
    satelliteIndex * (craftClearance * 0.42 + planetRadius * 0.1)
  const orbitRadius = Math.max(nominalRadius, safeRadius)

  return {
    surfaceExtent,
    orbitRadius,
    minimumGap: orbitRadius - surfaceExtent - craftClearance,
  }
}
