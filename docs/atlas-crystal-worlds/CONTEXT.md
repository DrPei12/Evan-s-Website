# Context

## 当前代码基线

### 已确认

- 本方向分支 `codex/atlas-crystal-worlds` 从提交
  `5b5ff9023cd9ccfbd885c6e505250c9a1c4f60cd` 创建。
- `/knowledge` 的 Orbit Hub 保留六颗星球：
  `ai-research`、`ai-agents`、`rag`、`developer-tools`、
  `product-judgment`、`personal-systems`。
- `AtlasOrbit3D.tsx` 已有：
  - 一个 Orbit WebGL canvas；
  - 星球 raycasting；
  - hover 与 selected 状态；
  - 星球自转、轨道运动、卫星运动；
  - hover/selected 缩放与发光反馈；
  - unmount 时取消 RAF、移除监听器、dispose scene/renderer/canvas。
- `LaunchIntent` 当前版本为 `v=2`，支持 `explore` 和带合法星球 ID 的
  `targeted` 模式；非法参数恢复到 gallery。
- 进入 `/knowledge/space` 前，现有交接会确认 Orbit canvas 已释放。
- `/knowledge/space` 当前针对目标星球显示一张静态电影级构图；Explore
  模式显示六张构图的 gallery。
- 六张构图位于 `public/images/atlas-cinematic-planets/`。
- 当前依赖为 Next `16.2.6`、React `19.2.4`、Three `^0.184.0`；Spark
  未安装。

这些事实只描述当前分支，不表示新体验已经实现。

## 历史推进

### 2026-07：Orbit、路由接缝与渲染器调查

**历史事实：**

- Atlas 曾把 Orbit 作为入口，并规划独立 `/knowledge/space` 与独立
  Surface runtime。
- Plan 00 已证明 versioned intent、Orbit → Space 路由交接、错误恢复、
  reduced-motion 和 canvas 生命周期可以被自动检查。
- 当时的浏览器自动化使用 SwiftShader；它证明路由和生命周期，不证明真实
  硬件 GPU 性能。
- 候选架构曾调查 WebGPU Space + WebGL2/Spark Surface，但生产渲染器没有
  获得最终选择。
- Surface 资产、真实 R1、长时间 soak 和完整 Candidate S 一直没有完成；
  不能把 schema、fixture 或静态检查写成 Surface 已通过。

### 2026-08：实时飞行候选与视觉方向重置

**历史事实：**

- Spike 曾实现键鼠飞行、辅助操控、追逐镜头、行星尺度、碰撞边界、飞船
  动态部件和严格 WebGPU 路径。
- 多轮真实浏览器运行证明部分控制与生命周期可以工作。
- 这些运行没有证明浏览器实时画面能稳定达到用户要求的 AI 电影构图质量。
- 程序化空间站、小行星与银河层曾出现明确的视觉问题：空间站像线框轮、
  小行星像暗色球体、银河像稀疏彩点。
- 2026-08-25，旧 Deep Space 方向进入 brainstorm reset，旧规范和路线图
  失去当前实施授权。

### 2026-09：归档与新起点

**已确认：**

- 提交 `5b5ff90` 归档了实时 Deep Space 飞船、renderer spike、旧文档、
  相关资产和验证体系。
- Orbit 没有归档。
- 六张低相似度的星球抵达构图成为新方向可用的视觉起点。
- 旧资料的本地归档位置为
  `D:\Desktop\Atlas-Archives\atlas-deep-space-2026-09-01`。

本地归档不是本分支的依赖，也不应被自动复制回来。Git 历史定位点包括：

- `102a480` — 旧 orbital hero baseline；
- `22bdcdd` — 旧 Deep Space 方向重置文档；
- `5b5ff90` — 实时 Deep Space 归档和电影构图保留。

## 本方向继承什么

### 可直接复用

- Orbit 的六星球数据、位置、视觉编码、hover 命中和选择逻辑。
- 星球 ID 与 `LaunchIntent v2`。
- Orbit canvas 在路由交接前释放的生命周期约束。
- invalid target、直接访问、返回 Orbit 与 reduced-motion 的恢复思想。
- 六张电影级构图及其彼此区分的场景身份。
- “先生成多套视觉候选，再由用户选择，再实现”的 image-first 工作方式。
- 具名参考 PC + Chromium desktop 的诚实性能声明方式。

### 只复用经验，不复用实现

- 旧 renderer 的资源释放、重复进入、context loss 和 soak 检查经验。
- 旧 Spark Surface 调查中的坐标、尺度、加载、碰撞代理和资产真实性问题。
- 旧视觉候选中关于相机、光照、尺度和运动因果关系的失败经验。

### 明确不继承

- 连续可驾驶 Deep Space。
- 自由飞船控制、pointer lock、自动驾驶、空间物理与碰撞。
- WebGPU Space renderer 和旧全局 streaming 架构。
- Bruno-derived 飞船作为新方向必须沿用的资产。
- 旧 Candidate S 的完整 gate 体系和计划顺序。
- “投入很多所以应该继续”的沉没成本逻辑。

## 新方向解决的体验问题

**工作判断：**实时 Deep Space 的核心矛盾不是 Three.js 或 WebGPU 本身，
而是浏览器实时资产与光照很难用合理生产成本稳定达到 AI 离线构图的电影感。

新方向把职责拆开：

- Orbit 负责目标选择与世界预示；
- 电影镜头负责情绪、尺度、飞向目的地的仪式感，也掩护加载；
- Spark 负责抵达后的有限自由观察；
- 每种媒介只承担自己最擅长的部分。

## 仍未确认

- Surface 是纯观察、有限探索，还是以后承载知识交互。
- 是否继续使用 `/knowledge/space` 作为电影与 Surface 宿主，或拆出新路由。
- 3DGS 世界由 Marble 生产、外部工具生产，还是混合生产。
- 每颗星球是否需要多个时间/天气版本。
- 当前六张电影构图是否全部进入最终资产生产，还是仍需继续重做。
- PC-only 是本方向最终发布边界，还是仅作为第一个验证边界。
