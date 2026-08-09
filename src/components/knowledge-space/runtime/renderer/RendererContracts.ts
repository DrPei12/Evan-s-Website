export type RendererBackendId = string

export type FrameLoopCallback = (
  timeMs: number
) => void | Promise<void>

export type RendererLoss = Readonly<{
  api: RendererBackendId
  reason: string
}>

export interface RendererFacade<
  TRoot,
  TScene,
  TCamera,
  TCanvas,
  TResidencyAdapter = never,
> {
  readonly backend: RendererBackendId
  readonly canvas: TCanvas
  readonly scene: TScene
  readonly camera: TCamera
  readonly residencyAdapter?: TResidencyAdapter
  initialize(): Promise<void>
  compile(root: TRoot): Promise<void>
  render(): Promise<void>
  onLoss(handler: (loss: RendererLoss) => void): () => void
  setAnimationLoop(callback: FrameLoopCallback | null): void
  getResourceCounts(): Readonly<Record<string, number>>
  dispose(): void
}
