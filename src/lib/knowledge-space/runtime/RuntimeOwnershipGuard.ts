export type RuntimeOwnershipSnapshot = Readonly<{
  activeLeaseCount: number
  canvasOwnerCount: number
  gpuRuntimeOwnerCount: number
  maxCanvasCount: number
  gpuRuntimeOverlapCount: number
}>

export type RuntimeOwnershipLease = Readonly<{
  ownerId: string
  canvasOwner: true
  gpuRuntimeOwner: true
  release: () => void
}>

type ActiveLease = {
  ownerId: string
  token: symbol
}

export class RuntimeOwnershipGuard {
  private activeLease: ActiveLease | undefined
  private maxCanvasCount = 0

  acquire(ownerId: string): RuntimeOwnershipLease {
    if (this.activeLease) {
      throw new Error(
        `Runtime ownership is already leased by ${this.activeLease.ownerId}.`
      )
    }

    const token = Symbol(ownerId)
    this.activeLease = { ownerId, token }
    this.maxCanvasCount = Math.max(this.maxCanvasCount, 1)
    let released = false

    return Object.freeze({
      ownerId,
      canvasOwner: true as const,
      gpuRuntimeOwner: true as const,
      release: () => {
        if (released) return
        released = true

        if (this.activeLease?.token === token) {
          this.activeLease = undefined
        }
      },
    })
  }

  getSnapshot(): RuntimeOwnershipSnapshot {
    const activeCount = this.activeLease ? 1 : 0

    return Object.freeze({
      activeLeaseCount: activeCount,
      canvasOwnerCount: activeCount,
      gpuRuntimeOwnerCount: activeCount,
      maxCanvasCount: this.maxCanvasCount,
      gpuRuntimeOverlapCount: 0,
    })
  }
}
