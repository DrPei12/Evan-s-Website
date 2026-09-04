# Architecture

## 架构原则

1. Orbit 首屏不加载 Spark。
2. 水晶球预览复用 Orbit 的现有 Three canvas，不创建第二个 renderer。
3. Orbit canvas 在路由交接前完全释放。
4. 电影页面可以同时存在 HTML video 与一个 Spark WebGL canvas，但只保留
   一个 WebGL renderer。
5. 只有真实首帧 ready 才开始电影 → Surface reveal。
6. 进入 Surface 后释放电影解码、临时纹理与转场资源。
7. 返回、取消、失败和重复进入都必须走同一套可中止生命周期。

## 状态机

```text
orbit.idle
  -> orbit.hover-dwell
  -> orbit.preview-loading
  -> orbit.preview-visible
  -> launch.selected
  -> arrival.playing + surface.downloading
  -> surface.initializing
  -> surface.first-frame-ready
  -> handoff.revealing
  -> surface.refining
  -> surface.exploring
  -> exit.disposing
  -> orbit.idle
```

任何阶段都可能进入：

```text
cancelled -> dispose partial work -> previous stable state
failed    -> poster + retry/return UI -> retry or Orbit
```

## 模块边界

### Orbit preview controller

职责：

- 维护 hover dwell、异步加载 generation token 与取消语义；
- 每次只允许一个 active preview；
- 获取目标 panorama；
- 在当前星球材质与 panorama shader 之间插值；
- 退出 hover 时恢复并释放不再需要的临时纹理。

它不导入 Spark，也不持有 SPZ。

### Arrival player

职责：

- 立即显示 poster 或播放电影主层；
- 管理可循环等待段和透明效果层；
- 显示真实加载阶段；
- 在 Surface 未 ready 时保持稳定视觉；
- handoff 完成后释放 video 与效果资源。

### Surface loader

职责：

- 点击目标后动态导入 Spark；
- 下载目标 `100k` 入口资产；
- 初始化 `SplatMesh`、scene、camera 与 renderer；
- 等待排序和至少一帧真实绘制；
- 发出 `first-frame-ready`；
- 后台加载 `500k` 并渐变替换；
- 在取消、失败或退出时 dispose 全部资源。

### Handoff compositor

输入为电影层和已经绘制的 Surface 层。核心 mask 可表示为：

```text
sample = uv.x + noise(uv, time) * noiseWidth
surfaceVisible = 1 - smoothstep(progress - feather, progress + feather, sample)
```

实际方向需要通过视觉原型校正。上述公式只是机制说明，不是锁定的 shader。

建议第一版先验证 CSS mask + blur；如果目标 PC 出现全屏合成抖动，再把 wipe、
blur 与颜色过渡收敛到一个 WebGL compositor pass。

## 加载与进度语义

### 可观测阶段

| 阶段 | 可用信号 | 允许显示 100% |
| --- | --- | --- |
| 网络下载 | bytes / Content-Length | 否 |
| 文件解析 | loader 生命周期 | 否 |
| GPU 初始化 | `initialized` / `onLoad` | 否 |
| 排序更新 | awaited renderer update | 否 |
| 第一帧 | 真实 render 后的 frame acknowledgement | 是，表示“可进入” |
| 高清精化 | 500k/full/LOD 状态 | 单独显示，不阻塞初次进入 |

若产品只显示一条进度条，应把它定义为“Entry readiness”，并在文案中显示
当前阶段。不能用定时器把未知阶段平滑到假 100%。

## 清晰度分层

### 工作方案

1. Orbit：panorama only。
2. Arrival：下载 100k，必要时并行预取 500k 的连接。
3. Handoff：模糊 100k 首帧。
4. Explore 初期：在 `3–5s` 内替换或 reveal 500k。
5. 后续：根据真实资产选择 full SPZ 或 `.rad` LOD，不作为首版前置条件。

时间值是建议参数，必须以真实资产和目标 PC 验证。

## Surface 相机

首版采用受限球面/轨迹相机：

- yaw 与 pitch 有作者设定范围；
- zoom 有最近/最远边界；
- 有阻尼和惯性；
- 初始 pose 与电影最终构图尽量连续；
- 不能拖入未生成、破碎或背面区域。

自由移动、碰撞、导航网格和知识交互属于后续独立决策。

## 建议的数据契约

每颗星球由一个 manifest 驱动，而不是把路径散写在组件中：

```json
{
  "version": 1,
  "planetId": "ai-research",
  "preview": {
    "panoramas": ["/atlas-worlds/ai-research/preview/day.webp"],
    "crossfadeMs": 650
  },
  "arrival": {
    "poster": "/atlas-worlds/ai-research/arrival/poster.webp",
    "video": "/atlas-worlds/ai-research/arrival/main.mp4",
    "waitLoop": "/atlas-worlds/ai-research/arrival/wait-loop.mp4"
  },
  "surface": {
    "entrySpz": "/atlas-worlds/ai-research/surface/world-100k.spz",
    "refineSpz": "/atlas-worlds/ai-research/surface/world-500k.spz",
    "cameraPreset": "entry-v1"
  }
}
```

这是提议契约，不表示这些文件已经存在。

## 失败与竞态

- hover 在 panorama 到达前结束：generation token 失效，不能晚到闪图。
- 用户连续点击：只接受第一个 launch，或明确取消旧 operation 后再启新目标。
- video autoplay 被阻止：使用 muted autoplay；仍失败则显示 poster。
- SPZ 下载失败：保留 arrival/poster，展示 Retry 与 Return。
- 100k ready、500k 失败：允许继续低清探索并标明精化失败。
- route unmount：abort fetch、停止 RAF、dispose splats/renderer/texture/video。
- context loss：进入可恢复错误态，不能叠加创建 renderer。

## 尚未决定的架构问题

- Surface 与 arrival 是否共用 `/knowledge/space`，还是进入独立路由。
- 100k 与 500k 是两个 `SplatMesh` 交叉替换，还是使用一种渐进式格式。
- 是否需要 service worker/CDN range cache。
- 是否需要把电影和 Spark 合成放进同一个 WebGL pass。
- Surface 是否需要 collider mesh；纯拖动观察首版可能不需要。
