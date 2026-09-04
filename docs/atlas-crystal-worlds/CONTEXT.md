# Global Foundations

本文件只保留跨方向仍然有效的 Atlas 基础。已退役方案的历史细节不属于当前
文档系统，需要追溯时使用 Git 历史，而不是把旧定义继续带进产品设计。

## 当前产品拓扑

### 已确认

- `/knowledge` 是 Atlas Orbit Hub，保留六颗知识星球：
  `ai-research`、`ai-agents`、`rag`、`developer-tools`、
  `product-judgment`、`personal-systems`。
- `/knowledge/space` 是当前电影抵达入口：targeted 模式显示一张对应星球的
  电影级构图，explore 模式显示六张构图的 gallery。
- `/knowledge/judgments` 是独立的全局判断层，不是某颗星球的地表场景。
- 六个旧主题页面及其组件、数据投影和 URL 词汇已经删除：
  `/knowledge/ai-research`、`/knowledge/ai-agents`、`/knowledge/rag`、
  `/knowledge/developer-tools`、`/knowledge/product-judgment`、
  `/knowledge/personal-systems` 不再是发布页面。
- 当前六张抵达构图位于 `public/images/atlas-cinematic-planets/`。
- 当前项目使用 Next `16.2.6`、React `19.2.4`、Three `^0.184.0`；Spark
  尚未安装。
- Orbit 使用最新 master 的行星表面、任务卫星、环系统、光照与相机实现；
  新方向只替换其旧页面入口和启动生命周期。
- 中文界面显示姓名“裴云丞”，英文界面显示“Evan Payne”；favicon、app icon
  与 Apple icon 使用同一组已核验品牌资产。

## 保留的知识基础

- 六颗星球继续作为知识域分类，而不是预先定义好的虚构地表。
- `knowledgeAtlas.ts` 中的星球、主题分组、公开条目、来源和跨域关系继续作为
  Orbit 视觉编码与 Judgment Map 的数据基础。
- Published claim、epistemic status、问题分组、证据关联和 inbox 隔离继续
  有效。
- 搜索、最近更新和索引的数据 helper 可以存在，但它们只能链接到当前的
  arrival 或 Judgment Map，不能重新生成旧主题页面 URL。

知识域名称不等于 Surface 美术设定。`RAG` 可以继续是一颗知识星球，但这
不意味着其地表必须是图书馆；`Personal Systems` 也不意味着地表必须是海底
遗迹。所有 Surface 空间定义现在都是开放问题。

## 保留的交接契约

- 星球 ID 是 Orbit、arrival 资产和未来 Surface 之间的稳定语义键。
- `LaunchIntent v2` 支持 `explore` 与带合法星球 ID 的 `targeted` 模式。
- 无效 target、无效版本和直接访问必须有明确恢复状态。
- Orbit canvas 在进入 arrival route 前释放；不同阶段不共享 Three 对象、
  camera、坐标或 renderer 生命周期。
- 路由取消、返回 Orbit、重复进入和 reduced motion 都属于产品边界，而不是
  后补优化。

## 保留的证据纪律

- 概念图证明视觉意图，不证明浏览器运行效果。
- 生成视频证明电影资产存在，不证明 Surface 已经生成。
- SPZ 能下载或解析，不证明首帧、交互、稳定性或视觉连续性通过。
- 自动测试不能代替用户视觉评审。
- 性能结论必须绑定具体设备、浏览器、资产版本、网络条件和测试场景。
- 当前首轮验证边界仍是具名参考 PC 与主要 Chromium desktop；这不等于
  宣称所有 PC 或移动端均受支持。

## 当前代码入口

- Orbit renderer：`src/components/knowledge-atlas/AtlasOrbit3D.tsx`
- Orbit 交互宿主：`src/components/knowledge-atlas/OrbitStage.tsx`
- 路由交接：`src/components/knowledge-atlas/KnowledgeAtlasPage.tsx`
- Launch intent：`src/lib/knowledge-space/launchIntent.ts`
- 当前抵达页面：`src/components/knowledge-space/KnowledgeSpacePage.tsx`
- Judgment Map：`src/components/knowledge-atlas/JudgmentAtlasPage.tsx`
- Atlas 数据：`src/lib/knowledgeAtlas.ts`

## 已退役边界

- 实时 Deep Space 飞船驾驶、自动驾驶、空间物理和连续深空 renderer 不再
  属于当前产品。
- 旧主题地表、页面专属导航词汇和独立小型 WebGL dashboard 不再属于当前
  产品。
- 旧计划、旧 renderer 候选、旧 Gate 顺序和旧资产投入不构成恢复理由。

## 仍然开放

- 六颗星球各自的 Surface 世界是什么。
- Surface 是原地拖动观察、小范围移动还是以后允许自由探索。
- 3DGS 世界的生产工具、许可、托管和成本边界。
- arrival 与 Surface 的最终路由结构。
- 知识内容以后如何进入 3DGS 世界；当前视觉原型不替这个问题做决定。
