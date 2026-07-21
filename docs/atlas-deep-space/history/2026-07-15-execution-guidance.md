# Historical notice — superseded, not executable

This file is retained only as the imported 2026-07-15 guidance snapshot. Its fingerprint, local-signature, integrity-signature, approval, and heavyweight Gate instructions are revoked. They must not be copied into Atlas implementation or current plans. The authoritative workflow is defined by [the current roadmap](../roadmap.md) and [execution guide](../execution-guide.md): real runtime evidence, ordinary visual review, and one plain user renderer decision, with no passwords, key pairs, nonce/challenge flow, trust root, signed receipt, or Capability Exception chain.

# Atlas 深空系统执行指导

日期：2026-07-15
适用分支：`codex/atlas-space-flight-design`
当前计划修订提交：`83cfd3e docs: add Atlas renderer decision gate`

## 1. 文档目的

本文件用于指导 Atlas 从 Orbit Hub 过渡到独立深空飞行系统的实施工作，重点规定：

- Gate R 在正式 SpaceRuntime 前如何验证 WebGPU 与 WebGL2 + Spark；
- 哪些问题必须在执行前补入计划；
- 产品代码、资产生产、真机测试和人工视觉审批的先后顺序；
- 每个阶段的进入条件、停止条件和交付证据；
- 如何避免以性能为由预先降低场景、实体、材质或动态质量。

本指导不改变已经确认的产品方向：

- `/knowledge` Orbit Hub 与 `/knowledge/space` 是两个独立场景、坐标系、尺度、相机和生命周期；
- 保留自由探索与目标导向两种进入方式；
- 完整星球继续使用 mesh、planetary shader、材质与纹理 LoD；
- 飞船、卫星、交互物体和碰撞继续使用 glTF/PBR mesh 与 Rapier proxy；
- 3DGS 仅作为导航站、遗迹、局部异常和未来 C 级星球地表的候选表示；
- 禁止 WebGPU 与 WebGL Spark 双 Canvas 叠加，也禁止保留两个生产 renderer backend。

## 2. 当前计划的执行前修订

### 2.1 Candidate B 必须具备真实的视觉流送

当前 Gate R 中 Candidate A 使用 `.RAD` progressive streaming，而 Candidate B 主要加载完整 `navigation-relic-mesh.glb`。单独运行能力探针不能证明用户实际看到的 mesh relic 正在 coarse-first refinement。

修订后的 Candidate B 必须包含并连接到实际画面：

- 可立即辨识的 coarse mesh；
- 至少一个后续 geometry refinement page；
- KTX2/material refinement pages；
- renderer-neutral page manifest；
- HTTP Range 或随机访问请求；
- `AbortController` 取消；
- Worker 解码；
- 页面级 requested、decoded、resident、evicted telemetry；
- 与 `MeshRelic`、planet material 和实际渲染帧连接的视觉 continuity 测试。

Gate R 不得用“Candidate A 的真实流送”对比“Candidate B 的完整 GLB 一次性加载”。两边必须分别代表其生产可行的最佳方案。

### 2.2 增加 Asset Readiness Gate

当前仓库没有可用于 Gate R 的 GLB、SPZ、RAD、PLY 或 KTX2，且本机没有 Blender。最终质量 A/B 对比不能依赖临时 proxy 资产。

在完整 Gate R 前必须记录：

- 飞船、导航站和 relic 的资产来源；
- mesh relic 与 3DGS relic 的共同设计源；
- SPZ 的生成方法；
- RAD 的固定 Spark 版本和转换命令；
- GLB、collider、KTX2 的生产工具与版本；
- 文件许可证和允许进入仓库的依据；
- 最终节点命名、材质层、贴图、尺寸和体积限制；
- Bruno-level 人工审批负责人和证据位置。

允许使用公开测试资产执行 Gate R0 API 探针，但测试资产不能通过最终视觉 Gate R。

### 2.3 将 Spark API 能力探针提前为 Gate R0

在投入最终资产前，先验证 Spark 公共 API 是否能够满足：

- camera/foveation priority；
- target header/root prefetch；
- velocity corridor prefetch；
- request reprioritization；
- request cancellation；
- resident/requested/decoded/evicted page telemetry；
- 与 mesh/texture 资源共享的 global residency control；
- 受控销毁和重新初始化。

只能使用公开 API 和浏览器/服务器可观察证据。不得读取私有字段、修改 Spark 源码或从类型名推测能力。

如果第一版环境语言被确认是 `primary`，而任何必需 Spark 能力不成立，则 Gate R 立即进入 `blocked`，不继续浪费正式资产生产成本。

如果第一版环境语言被确认是 `accent`，Spark 能力不足不会允许降质，但可以作为选择 WebGPU mesh 路线并把 3DGS 延迟到未来独立 Gate 的证据。

### 2.4 Spark 每帧只允许一次更新

Candidate A 的 `SparkRenderer` 应明确设置：

```ts
const spark = new SparkRenderer({
  renderer,
  autoUpdate: false,
  lodSplatCount: 2_500_000,
  maxPagedSplats: 16_777_216,
  numLodFetchers: 3,
})
```

每帧执行顺序固定为：

```ts
await spark.update({ scene, camera })
renderer.render(scene, camera)
```

不得同时保留默认自动更新和手动 `update()`。否则会产生重复工作，污染 sort latency、frame time 和 A/B 性能结论。

### 2.5 明确真实移动设备证据

Real-device runner 必须定义：

- 同一物理设备如何通过用户输入的稳定 test-device ID 识别，避免依赖隐私型浏览器 fingerprint；
- evidence upload 的完整性哈希或本地签名方式；
- 页面前台可见性、热身、充电状态、浏览器版本和 GPU 信息；
- 两个候选各自 75 秒航程、20 分钟 soak 和 recovery；
- 中断、刷新和上传失败后的恢复方式；
- 缺少任何一个候选的真机证据时，Gate R 必须失败。

## 3. 总执行顺序

```text
Plan 00: Orbit 与 Space 路由切换
  ↓
Gate R0: renderer contract + Spark 公共 API 预检
  ↓
Asset Readiness Gate
  ↓
Gate R1: 完整 WebGPU / WebGL2 + Spark A/B 实验
  ↓
renderer-decision.json 锁定一个生产 backend
  ↓
Plan 01: SpaceRuntime 飞行垂直切片
  ↓
Plan 02: 星图、自动驾驶、预测预取、跃迁与接近安全
  ↓
Plan 03: 第一颗完整质量星球
  ↓
Plan 04: 六星扩展、真机、旧系统退役与发布门
```

不得跨过 Gate R 直接实现 renderer-specific SpaceRuntime，也不得提前抽取 Plan 03/04 的视觉功能拼装演示。

## 4. 分阶段指导

### 阶段 A：执行 Plan 00

目标：完成 Orbit Hub 到独立 Space Scene shell 的语义和路由闭环。

主要工作：

- 稳定六颗星球与导航站的 semantic ID；
- 定义 versioned `LaunchIntent`；
- 移除旧六世界发现入口；
- 保留旧页面作为迁移输入，不提前删除；
- 增加自由探索和目标导向启动；
- 增加目标锁定、飞船预热和场景切换遮罩；
- 建立 `/knowledge/space` 独立 route shell；
- 验证 Orbit/Space 是两个 canvas 生命周期，而不是同一场景缩放。

退出条件：

- focused Node tests 通过；
- lint 零 warning；
- build 通过；
- seam Playwright 通过；
- Orbit 进入、Space 返回、刷新和退出无 canvas/listener 泄漏；
- 人工确认两个场景的视觉尺度和黑色深空边界。

### 阶段 B：执行 Gate R0

目标：先回答“两个候选是否具备完成正式实验的公共 API 与基础设施能力”。

执行顺序：

1. 建立 decision contract、schema 和 hard-gate tests。
2. 建立独立 spike package，Spark 不进入 root dependencies。
3. 建立相同场景、相同航程、相同物理、相同 collider 的单 Canvas harness。
4. 使用公开测试资产运行 Spark capability probe。
5. 建立 Candidate B 的真实 coarse-first mesh/texture page pipeline。
6. 验证两个候选的请求、取消、page telemetry、resource disposal 和 context/device loss。

停止条件：

- 公共 API 不足且当前产品要求 `primary` 3DGS；
- 无法做到单 Canvas；
- Candidate B 无法连接真实 visual streaming；
- 任何候选必须依赖私有 API 或篡改第三方库才能测量。

### 阶段 C：完成 Asset Readiness Gate

目标：在完整 A/B 录制前准备同等级最终资产。

必须交付：

- 最终 PBR 飞船；
- 最终 navigation relic/station mesh；
- 同源 3DGS capture 或生成资产；
- 独立 Rapier collider GLB；
- KTX2/material pages；
- `.RAD` 文件及可重复生成命令；
- 资产 manifest、hash、许可证和人工视觉审批。

没有上述资产时，可以继续开发测试基础设施，但不得生成最终 renderer decision。

### 阶段 D：执行完整 Gate R1

候选：

- Candidate A：一个 `WebGLRenderer`，包含 Spark `.RAD`、mesh、shader、post 和 Rapier proxy。
- Candidate B：一个 `WebGPURenderer`，包含 progressive mesh、KTX2/material pages、shader、post 和 Rapier proxy。

固定证据：

- 同一 75 秒航程与输入 hash；
- 同一 collider hash；
- 同一相机、物理、实体、曝光和视觉意图；
- current network、slow network、mid-flight cancel；
- 五次 mount/unmount；
- context/device loss；
- 桌面 20 分钟 soak；
- 同一真实手机上的两个候选各 20 分钟 soak；
- 七个固定时间点截图、trace、video 和 JSON telemetry；
- Bruno-level 人工质量矩阵。

最终只能生成：

- `status: selected` 和唯一 backend；或
- `status: blocked`。

不能因为候选失败而降低场景、删除实体、替换材质或保留第二生产 backend。

第一版建议把 `environmentLanguage` 记录为 `accent`，因为当前 3DGS 只用于局部站点、遗迹和未来 C 级地表。生成正式 decision artifact 前必须由用户确认该分类。

### 阶段 E：执行 Plan 01

进入条件：`renderer-decision.json` 为 `selected`，验证脚本通过。

主要工作：

- 根依赖只加入选定 backend 所需内容；
- 生产仓库只保留一个 backend；
- route-scoped asynchronous bootstrap；
- Rapier、FramePipeline、RuntimeBridge；
- renderer-neutral resource budget；
- fixed page pool、LRU、Worker/Wasm streaming；
- assisted 6DOF、输入、追尾相机；
- 最终飞船和导航站；
- readiness barrier、HUD、错误处理和完整 disposal。

硬停点：飞船、推进反馈、导航站、灯光、true-black 深空或运动响应没有达到既定质量时，不进入 Plan 02。

### 阶段 F：执行 Plan 02

主要工作：

- renderer-independent star map；
- 可中断自动驾驶；
- manual takeover 和 resume；
- target/velocity/ETA-aware prefetch；
- request generation、取消和重新排序；
- jump charging readiness；
- floating origin；
- non-destructive approach safety 和 session recovery。

退出条件：代表性目标可在 45–90 秒内手动或自动抵达，用户不会迷路，取消目标不会继续浪费旧请求。

### 阶段 G：执行 Plan 03

目标：完成第一颗 point → sphere → atmosphere → near-orbit 的最终质量星球。

硬门：

- 无星球纹理 seam 或 pole artifact；
- 大气、夜面、地质和光照成立；
- LoD 无明显 popping；
- 进入星球仍是明确边界，不跳转旧世界；
- desktop 60 FPS、supported mobile 30 FPS；
- Bruno-level 人工审批通过。

未通过不得复制到其余五颗星球。

### 阶段 H：执行 Plan 04

主要工作：

- 将经批准的 shared planet pipeline 扩展到六颗星球；
- 生产五套独立地质和材质资产；
- supported mobile controls 与相同质量资产体系；
- reduced-motion 只调整相机和过渡运动；
- renderer/context、资源和网络恢复；
- 将旧六世界 URL 改为 semantic redirect；
- 删除旧六世界 runtime、Judgment Map 和旧 release tooling；
- 更新 sitemap、llms.txt 和 release runner；
- 运行全设备、全网络、全星球发布验证。

最终人工审批必须记录 commit、renderer decision hash、设备/GPU、性能、流送、截图、视频和每个 blocking criterion。

## 5. 用户参与节点

主 Agent 可以连续执行自动化工作，但以下节点必须由用户参与：

1. 确认第一版 `environmentLanguage` 是 `accent` 还是 `primary`。
2. 决定最终资产生产方式，并在需要时授权安装 Blender 或提供 World Labs/其他资产来源。
3. 使用同一真实手机完成两个 renderer 候选的 75 秒航程、20 分钟 soak 和 recovery。
4. 审批 Gate R 的 A/B 人工视觉矩阵。
5. 审批 Plan 01 的飞船与导航站质量。
6. 审批 Plan 03 的第一颗完整星球。
7. 审批 Plan 04 的六星最终发布结果。

## 6. 应复用的现有实现

- `AtlasOrbit3D`：保留 Orbit Hub 的核心轨道系统和清理逻辑。
- `atlasScreenshotGuard.mjs`：复用空白截图检测。
- `verify-atlas-worlds.mjs`：复用 managed Next server、Playwright 启停、诊断和清理方式；Plan 04 再替换业务场景。
- `legacyKnowledgeRedirects.ts`：保留到 Plan 04，作为旧链接迁移入口。
- 现有 Next.js、Playwright 和 Node test runner：不另建重复测试体系。

## 7. 明确不在本轮范围

- 六颗星球内部地表世界；
- 完整星球 3DGS 化；
- WebGPU/WebGL 双 Canvas；
- 两个生产 renderer backend；
- 黑洞、NPC 舰队、复杂卫星群和大型空间生态；
- 以临时低质量资产通过 Gate R；
- 以自动性能降级删除实体、材质层、灯光或交互。

## 8. 执行纪律

- 按 Plan 00 → Gate R0 → Asset Gate → Gate R1 → Plans 01–04 顺序执行。
- 每个 Task 遵守 test-first、实现、focused validation、commit 的闭环。
- 每个 phase 结束运行 lint、build、Playwright、lifecycle 和视觉检查。
- 二进制资产进入提交前必须验证 magic、结构、节点、hash、大小和许可证。
- 不在工作树中保留未选 renderer 的生产代码。
- 不用“后续优化”替代已经定义的质量门。
- 如果 Gate 失败，记录 `blocked` 和证据，停止而不是自行扩大权限或改变产品目标。

## 附录：发送给主 Agent 的计划修订 Prompt

```text
请对提交 83cfd3e 中的 Atlas 路线图和阶段计划做一次执行前修订。本次只修改计划文档，不开始产品代码、spike 代码或资产实现。

先检查当前分支、Git 状态和 7 份 Atlas 计划文档，保留无关改动。修订目标不是改变已经确认的产品方向，而是补齐 Gate R 的实验公平性和执行前提。

必须完成以下修订：

1. 修复 Candidate B 的流式对比缺口

当前 Candidate A 使用真实 `.RAD` progressive streaming，而 Candidate B 主要加载完整 `navigation-relic-mesh.glb`，后续 `MeshCapabilityProbe` 又没有明确连接到实际 `MeshRelic` 和视觉 refinement。这会使 A/B 的 recognizable time、refinement continuity、network cancellation 和 memory 结果不公平。

请在 Renderer Decision Spike 计划中明确 Candidate B 的生产级视觉流送路径，包括：

- coarse mesh page；
- 后续 geometry refinement pages；
- KTX2/material refinement pages；
- renderer-neutral page manifest；
- HTTP Range/random-access fetch；
- AbortController；
- Worker decode；
- requested/decoded/resident/evicted telemetry；
- 与 `MeshRelic`、planet material 和实际渲染帧连接的 visual continuity 测试。

能力 probe 不能代替画面中的真实 streaming。为新增模块、测试、资产 manifest 和命令写出精确计划路径、TDD 步骤与验收标准。

2. 增加 Asset Readiness Gate

在完整 Gate R 前加入独立硬门，记录：

- PBR 飞船、navigation relic/station mesh 和 collider 的来源；
- mesh 与 3DGS relic 的共同设计源；
- SPZ 生成方法；
- RAD builder 版本和可重复命令；
- GLB/KTX2/collider 工具链；
- 许可证、hash、节点命名、材质层、尺寸和体积限制；
- Bruno-level 人工审批证据。

允许公开测试资产运行 API probe，但测试资产不能通过最终视觉 Gate。没有最终资产时，Gate R 必须保持 blocked，不能使用临时 proxy 形成 renderer decision。

3. 将 Spark 能力探针提前为 Gate R0

把 Spark public API capability probe 移到高质量资产制作和完整 Candidate A/B 实现之前。Gate R0 应先验证：

- camera/foveation priority；
- target header/root prefetch；
- velocity corridor prefetch；
- reprioritization；
- cancellation；
- resident/requested/decoded/evicted page telemetry；
- global budget control；
- disposal 和 reinitialization。

只能使用公开 API 与浏览器/服务器可观察证据。禁止 private field、修改 Spark 或从类型名推断支持。

如果产品环境语言为 `primary` 且关键能力不成立，立即记录 blocked；如果为 `accent`，能力结果可以支持 WebGPU mesh 路线，但不能授权降质。

4. 明确 Spark 每帧只有一次 update

在 Candidate A 计划代码与 telemetry 计划中设置 `autoUpdate: false`，固定执行：

await spark.update({ scene, camera })
renderer.render(scene, camera)

不得让默认 autoUpdate 与手动 update 同时发生。相应测试必须验证 `autoUpdate: false`、每个 scenario frame 只有一次显式 Spark update，并确保 sort latency 只覆盖这一调用。

5. 明确真实移动设备证据

补充 RealDeviceRunner 的可执行约束：

- 使用用户输入的稳定 test-device ID，而不是隐私型浏览器 fingerprint；
- evidence integrity hash 或本地签名方式；
- 前台可见性、热身、充电状态、浏览器/GPU 元数据；
- 两个候选各自 75 秒航程、20 分钟 soak 和 recovery；
- 上传中断后的恢复；
- 任一候选缺失真机证据即失败。

6. 更新总路线图和后续计划依赖

把执行顺序明确为：

Plan 00 → Gate R0 capability → Asset Readiness Gate → Gate R1 full comparison → renderer lock → Plans 01–04

更新 roadmap、renderer spike、Plan 01 及受影响的 Plan 02/03/04 引用、phase gates、风险表和验收命令。Plan 01 在 renderer lock 之前不得引入 production Spark/WebGPU backend。

保留以下不可变边界：

- Orbit Hub 与 Space Scene 是独立场景和尺度；
- 自由探索和目标导向两种模式；
- 完整星球不是 3DGS；
- 飞船、卫星、交互物体和碰撞不是 3DGS；
- 3DGS 只用于局部环境和未来独立 C 级地表；
- 禁止双 Canvas；
- 生产只保留一个 backend；
- 不允许预先设计低质量场景或资产替换。

第一版 `environmentLanguage` 建议为 `accent`，但在正式 decision artifact 生成前必须记录用户确认，不得由执行 Agent 静默决定。

计划继续遵守 writing-plans 标准：精确路径、2–5 分钟 checkbox、TDD、完整代码片段、命令和预期结果、独立提交边界；不得出现 TODO、TBD、FIXME、placeholder 或“后续实现”。

完成后复跑：

- 计划文件与内部链接检查；
- 阶段依赖和 Step 编号检查；
- 测试名重复检查；
- Markdown fence 检查；
- placeholder 扫描；
- git diff --check；
- Git 状态和提交范围检查。

只提交 Atlas 路线图和计划文档。提交后汇报修改文件、Gate R0、Asset Gate、Candidate B visual streaming、Spark single-update、real-device evidence 和自检结果。
```
