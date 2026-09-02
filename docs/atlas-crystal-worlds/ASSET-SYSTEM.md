# Asset System

## 目标

六颗星球共享同一个技术契约，但不共享同一套构图模板。资产系统必须同时
满足：

- Orbit 预览、电影抵达和 Surface 是同一个世界；
- 六颗星球在色彩、空间结构、运动事件和镜头语法上低相似；
- 浏览器按需要加载，不把全部世界一次性下载；
- 每个发布资产有来源、许可、版本和 hash；
- 一张概念图不被冒充为完整三维世界。

## 每颗星球的建议资产包

```text
atlas-worlds/<planet-id>/
  manifest.json
  provenance.md
  preview/
    pano-primary.webp
    pano-variant-*.webp
  arrival/
    poster.webp
    master.mp4
    wait-loop.mp4
    optional-depth.exr
    optional-mattes/
  surface/
    world-100k.spz
    world-500k.spz
    world-full.spz or world.rad
    metadata.json
    optional-collider.glb
  review/
    continuity-*.png
    camera-bounds.mp4
    load-trace.json
```

这是生产契约建议，当前仓库中尚不存在这些文件。

## 三层资产的关系

### Preview panorama

- 必须来自目标 Surface 本身或同一次世界生产流程。
- 建议使用等距柱状全景图。
- 可准备不同时间/天气版本，但地标位置不能随机变化。
- 只承担球体内部预示，不承担自由探索。

### Arrival film

- 以当前六张电影构图为 keyframe 起点。
- 电影中的星球色彩、地标轮廓、恒星方向和抵达方位应能在 Surface 中找到
  对应。
- 复杂行星运动和光照优先离线生成；浏览器只负责播放、少量 overlay 与
  handoff。
- 必须有可以自然等待的 loop 或 hold 方案。

### Surface 3DGS

- 不能只依赖 arrival 单视角生成后就宣称空间忠实。
- 优先使用 panorama、多方向重叠图片、视频或粗略 3D layout 补足空间。
- 必须限定用户可拖动的相机范围，隐藏生成空洞和不可靠区域。
- 100k、500k 与 full/LOD 必须来自同一个世界版本和坐标系。

## 当前六颗星球的视觉起点

下表的“当前构图事实”来自现有 `KnowledgeSpacePage` 描述；“扩展方向”是
后续美术工作的候选，不是已批准内容。

| 星球 | 当前构图事实 | 可扩展的差异化方向 |
| --- | --- | --- |
| AI Research | 青绿色研究星球、贴近大气飞行、轨道传感阵列 | 观测窗口、极区辉光、精密仪器尺度 |
| AI Agents | 飞船穿过协同自治卫星群 | 编队重组、航道让行、分布式灯光节奏 |
| RAG / Knowledge Systems | 小行星带开口后出现巨大的翠绿色知识星球 | 前景遮挡、档案层理、深度揭示 |
| Developer Tools | 铜色星球上方的开放式轨道建造带 | 装配机械、焊接事件、工业纵深 |
| Product Judgment | 飞船越过破碎卫星飞向紫色星球 | 断裂形态、负空间、克制而非对称的秩序 |
| Personal Systems | 飞船穿过风化轨道遗迹下降到玫红星球 | 记忆遗迹、天气层、亲密尺度与时间痕迹 |

## 防止六套资产趋同

每颗星球在生产前必须固定不同的组合：

- 主构图：地平线、侧向掠过、遮挡揭示、垂直下降、穿越结构等；
- 镜头运动：推、横移、弧线、下降、被动漂移等；
- 前景机制：小行星、卫星群、建造带、碎片、遗迹、传感器；
- 主光方向与色温；
- 飞船在画面中的尺度和方向；
- Surface 的空间类型与可拖动范围；
- 一个只属于该世界的持续运动事件。

只换星球颜色、飞船位置或背景物体不算低相似。

## 推荐生产顺序

1. 从当前 Orbit 特征与电影构图提取一页 world brief。
2. 为同一星球生成 3–5 个结构真正不同的空间候选。
3. 用户只选择视觉世界和镜头，不选择 renderer 参数。
4. 为选中世界补全 panorama/多视角/视频输入。
5. 生成或重建 Surface，导出 pano、100k、500k 与 full/LOD。
6. 锁定 Surface 初始相机，再制作 arrival film 的最后镜头。
7. 对 preview → film → Surface 做地标、光向、色彩和视角连续性检查。
8. 在目标 PC 验证加载与运行，再决定是否复制到其余五颗星球。

先做 Surface 再锁定电影尾帧，比只凭电影图倒推整个世界更可控。

## 资产验收

### 必须检查

- 来源、许可、生成工具与版本；
- 文件 hash 与清单一致；
- panorama 无明显接缝；
- 100k/500k 切换没有严重位移；
- 初始相机与电影末帧连续；
- 拖动边界内没有大面积空洞或漂浮噪点；
- 视频首尾、等待 loop 和尾焰运动连续；
- 六个世界的构图相似度由人审，而非只看颜色直方图。

### 不充分的证据

- 一张漂亮 keyframe；
- Marble/其他工具显示“generation complete”；
- SPZ 文件能被解析；
- 自动截图没有报错；
- 开发机器上单次进入成功。

## 开放资产问题

- 是否使用 Marble/World API 作为主要世界生产线。
- 生成资产的商业使用权、存储和再分发条件。
- 当前六张构图中哪些值得进入昂贵的 Surface 生产。
- 需要几个 preview 时间/天气版本才能产生“世界随时间变化”的感受。
- full SPZ 与 `.rad` LOD 哪个更适合最终托管和渐进加载。
