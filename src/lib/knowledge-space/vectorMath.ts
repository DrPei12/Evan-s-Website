export type Vec3 = Readonly<{
  x: number
  y: number
  z: number
}>

export function add(left: Vec3, right: Vec3): Vec3 {
  return {
    x: left.x + right.x,
    y: left.y + right.y,
    z: left.z + right.z,
  }
}

export function scale(vector: Vec3, scalar: number): Vec3 {
  return {
    x: vector.x * scalar,
    y: vector.y * scalar,
    z: vector.z * scalar,
  }
}

export function negate(vector: Vec3): Vec3 {
  return {
    x: -vector.x,
    y: -vector.y,
    z: -vector.z,
  }
}

export function length(vector: Vec3): number {
  return Math.hypot(vector.x, vector.y, vector.z)
}

export function normalize(vector: Vec3): Vec3 {
  const magnitude = length(vector)
  if (magnitude === 0) return { x: 0, y: 0, z: 0 }

  return {
    x: vector.x / magnitude,
    y: vector.y / magnitude,
    z: vector.z / magnitude,
  }
}
