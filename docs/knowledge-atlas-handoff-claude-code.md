# Knowledge Atlas 进入星球页重构交接文档

更新时间：2026-06-20  
交接对象：Claude Code  
目标页面：`/knowledge`，重点是“进入某个星球后的页面体验”

> 重要：本轮需求已经推翻了之前关于进入星球页的规划。请不要继续沿用“大陆 / continent”作为用户可见的信息架构，也不要把进入星球页做成普通文本导航页。当前代码可以作为实现基座，但产品方向以本文为准。

## 1. 当前仓库状态

当前工作区：`D:\Desktop\Evan's Website`

当前仓库没有独立的 `docs/knowledge-atlas/` 目录；与 Knowledge Atlas 相关的真实实现主要在：

- `src/app/knowledge/page.tsx`
- `src/components/knowledge-atlas/KnowledgeAtlasPage.tsx`
- `src/components/knowledge-atlas/OrbitStage.tsx`
- `src/components/knowledge-atlas/AtlasOrbit3D.tsx`
- `src/components/knowledge-atlas/AtlasOrbitFallback.tsx`
- `src/components/knowledge-atlas/PlanetSurface.tsx`
- `src/components/knowledge-atlas/MiniPlanetNav.tsx`
- `src/components/knowledge-atlas/AtlasEntryCard.tsx`
- `src/components/knowledge-atlas/AtlasEntryDetail.tsx`
- `src/components/knowledge-atlas/AtlasIndexMode.tsx`
- `src/components/knowledge-atlas/AtlasSearch.tsx`
- `src/lib/knowledgeAtlas.ts`
- `src/lib/knowledgeAtlasTypes.ts`
- `src/lib/knowledgeAtlasRouting.ts`
- `src/lib/knowledgeAtlasVisuals.ts`
- `tests/knowledgeAtlas.test.ts`

当前 `/knowledge` 首页，也就是星球轨道页，用户认为“效果还行”，不是本轮优先重做对象。接下来要做的是进入某个星球之后的高质量页面样板。

已知当前实现特征：

- `KnowledgeAtlasPage` 根据 URL 状态展示轨道首页或 `PlanetSurface`。
- 轨道首页由 `OrbitStage` 承载，桌面端优先懒加载 `AtlasOrbit3D`，在移动端、低性能、禁用动效或 WebGL 不可用时走 fallback。
- `PlanetSurface` 目前是偏信息面板 / dashboard 的结构：顶部星球切换、标题描述、指标卡、大陆 tab、条目卡片、右侧详情面板。
- 数据模型目前仍有 `continent` / `continents` / `continentSlugs` / `defaultContinentSlug`。
- 测试文件为 `tests/knowledgeAtlas.test.ts`。此前运行 `npm test` 通过，只有 Node `MODULE_TYPELESS_PACKAGE_JSON` 相关警告。
- 仓库已有中文内容在终端中可能显示为乱码，但实际实现仍需兼容中英文语言切换。

## 2. 已废弃或不能继续默认沿用的旧方向

以下内容不能作为最新产品方向继续推进：

- 不再把进入星球页设计成“星球 -> 大陆 -> 条目”的用户可见结构。
- 不再使用“大洲 / continent”相关概念作为前台文案、导航 aria label、tab 名称或主要认知框架。
- 不再做一个所有星球通用的普通详情页布局。
- 不再把星球场景只作为背景图，然后主体仍然是常规文本导航。
- 不再把 3D 地表、复杂动效、视觉隐喻简单替换成纯文本、纯卡片或普通仪表盘。
- 此前三版原型 A/B/C 只作为负面参考：
  - A：地形地图，有一点空间结构价值，但用户认为无法清晰结构化展示知识。
  - B：知识生态花园，不合适。
  - C：仪表 / 星图，不合适。

## 3. 最新产品目标

用户希望访客进入星球后，首先感受到：

- 这个星球内部的知识体系非常清晰。
- 想找什么内容都很容易。
- 页面整洁，第一眼能看出信息管理能力。
- 页面不只是好看，而是能让人相信 Evan 擅长知识管理、知识展示和持续维护。

更深一层的目标：

- 最重要的访客是 Evan 自己。
- 这个系统首先是自我成长工具，类似一个长期维护的个人后花园。
- 对外展示是第二目标：让别人更清晰、直观地理解 Evan 的知识体系。
- 整洁感是第一印象；沉浸感是后续留住访客的重点。
- 视觉和动效需要降级到可实现、可维护，但不能被简化掉或替代掉。

关键体验判断：

- 第一层级必须是全可视化元素，而不是文本列表。
- 可视化元素要承担知识结构表达，而不是只做装饰。
- 动画应高级、丝滑、克制，服务于游览感和空间感。
- 页面要同时满足“自己日常进入维护”和“他人快速理解结构”。

## 4. 新的信息架构

旧模型：

```text
Planet -> Continent -> Entry
```

新模型：

```text
Planet -> World Scene -> Guided Route -> Stops -> Knowledge Nodes
```

解释：

- 每个星球就是一个完整场景。
- 进入星球后，不是在“大陆”之间切换，而是在游览一个具体世界。
- 游览整个场景的过程，就是理解这个星球所代表知识体系的过程。
- 每个星球的路线、节点和空间叙事都可以完全不同。
- 但六个星球之间必须共享一套稳定的操作语法，避免六个世界变成六个不同应用。

建议内部命名：

- `WorldScene`：某个星球对应的完整世界。
- `RouteStop`：主路径上的一站。
- `KnowledgeNode`：可打开详情的具体知识节点，可以映射到当前 `AtlasEntry`。
- `SceneArea` 或 `StopArea`：如果需要替代旧 `continent` 的中间层，可用此类命名。

## 5. 六个星球与六个世界映射

这个映射已经被用户接受。

| 星球 | 场景 | 设计含义 |
| --- | --- | --- |
| AI Research / Frontier Signals | 外轨道 + 空间站 | 前沿信号、观测、正在发生和仍在开发中的状态 |
| AI Agents | 研究站 | 实验、勘测、工具调用、多智能体工作流、工程化实践 |
| RAG / Knowledge Systems | 图书馆中庭 | 索引、来源、编译、证据、长期记忆、知识维护 |
| Developer Tools | 大型人工温室 | 工具、自动化、流程、调试和实践系统像植物一样被培育 |
| Product Judgment | 知识博物馆 | 案例、判断、框架、展柜、注释、复盘与策展感 |
| Personal Systems | 海底遗迹 | 深层记忆、长期自我回顾、沉积的想法、个人系统演化 |

六个世界必须“完全不同”，但保留统一交互：

- 返回轨道。
- 总览地图。
- 搜索。
- 当前所在位置。
- 路线进度。
- 可打开的节点详情。
- 星球切换。
- 状态标签和节点类型。
- 移动端和 reduced motion fallback。

## 6. 进入星球后的交互模型

用户已选择：

```text
主路径式游览，但提供总览式地图
```

进一步确认的交互方式：

- 默认体验：沿主路径游览。
- 主路径推进：以滚动驱动为主。
- 自由探索：场景中的 stop / node 可点击。
- 效率入口：提供总览地图，可跳转到任意 stop。

这意味着页面不应该只有“点击卡片进入详情”，而应是：

```text
用户进入场景
-> 看见完整世界或关键开场区域
-> 随滚动推进到不同 stops
-> 每个 stop 通过视觉构件表达一类知识
-> 用户可点击节点打开详情
-> 用户随时可用 overview map / search 快速定位
```

## 7. 当前实施范围

用户已决定：

```text
先做一个星球的完整高质量样板 + 另外五个视觉占位入口
```

首个完整样板建议做：

```text
RAG / Knowledge Systems -> 图书馆中庭
```

理由：

- RAG 本身和“索引、来源、编译、证据、记忆”高度契合。
- 图书馆中庭天然能表达清晰的知识结构。
- 它能很好验证“场景不是背景，而是第一层知识地图”的设计原则。
- 它适合做一个高完成度样板，再把交互语法复用给其他星球。

另外五个星球先做视觉占位入口：

- 有明确场景气质。
- 能看到未来路线大纲。
- 可返回轨道或切换星球。
- 不需要完成所有节点详情。
- 不能看起来像普通 disabled card，仍然要保留“六个世界”的第一印象。

## 8. RAG 图书馆中庭样板初稿

用户对这个方向评价为“方向比较对”，但还没有最终锁死所有 stop 名称和细节。Claude Code 接手时可以先把它作为草案继续细化。

建议主路径：

| Stop | 中文名 | 作用 | 视觉表达 |
| --- | --- | --- | --- |
| 1 | 入口大厅 | 说明 RAG 是长期知识系统，而不只是检索功能 | 高挑中庭入口、路线起点、总览牌 |
| 2 | 索引墙 | 展示知识如何被组织、分类、定位 | 墙面索引、发光分类格、可点击目录 |
| 3 | 来源档案室 | 呈现原始资料、文章、项目材料、外部证据和来源边界 | 档案柜、来源卡、证据链 |
| 4 | 编译台 | 表达核心判断：RAG 是 raw sources 与 persistent wiki 之间的知识编译层 | 工作台、流动数据、草稿到知识条目的转化 |
| 5 | 证据书架 | 放置相关文章、SecondBrain、项目证据和实践记录 | 书架、标签、引用、关联线 |
| 6 | 记忆穹顶 | 表达长期记忆、agent context、开放问题、修订记录 | 穹顶、星点、记忆节点、修订轨迹 |

设计要点：

- 第一屏要明显像“图书馆中庭”，不能像 dashboard。
- 中庭应承担导航功能，不只是背景。
- 每个 stop 都应该有可视化构件和少量文字，不要让文字成为第一层主角。
- 文字详情可以在节点详情面板中展开。
- 总览地图可以是图书馆剖面图、平面图或路线图。
- 搜索可以浮在统一控制层，不破坏沉浸感。

## 9. 数据与代码迁移建议

不要一上来大规模删除 `continent` 数据，因为当前 URL、测试、搜索和组件都依赖它。建议分两步：

第一步：在现有模型上叠加新场景模型。

- 保留现有 `AtlasPlanet`、`AtlasEntry` 和旧 URL 兼容。
- 新增或局部定义 `AtlasWorldScene`、`AtlasRouteStop`、`AtlasKnowledgeNode`。
- RAG 样板可以先把当前 `rag` 的 `continents` 映射为 `routeStops`，但前台不显示“continent”。
- 新组件可以先专门服务 RAG 图书馆中庭，例如 `LibraryAtriumSurface`。
- 其他五个星球先由 `WorldPlaceholderEntrance` 或类似组件承载。

第二步：稳定后再做命名迁移。

- 将 URL 参数从 `continent=` 平滑迁移到 `stop=` 或 `area=`。
- 保留旧参数兼容，避免外部链接失效。
- 更新测试，确保前台不再出现“continent / 大洲 / 大陆”概念。
- 搜索结果可以内部仍用旧字段，但展示层称为 stop / area / section。

建议避免：

- 一次性重写整个 `knowledgeAtlas.ts`。
- 立刻删除所有 `continentSlugs`。
- 让新场景逻辑散落在多个老组件里。
- 为每个星球复制一整套不可复用的控制层。

## 10. 可能的新组件拆分

这只是建议，实际实现需结合代码判断。

- `PlanetWorldSurface`：进入星球后的总容器，根据 planet slug 选择具体世界。
- `WorldControlLayer`：统一控制层，包含返回轨道、总览地图、搜索、路线进度、星球切换。
- `GuidedRouteProgress`：滚动路线进度。
- `OverviewMap`：总览式地图，可跳转到 stop。
- `KnowledgeNodeDetail`：替代或包裹当前 `AtlasEntryDetail`。
- `LibraryAtriumWorld`：RAG 的完整样板世界。
- `LibraryAtriumStop`：图书馆 stop 片段。
- `WorldPlaceholderEntrance`：另外五个星球的视觉占位入口。

当前可复用组件：

- `MiniPlanetNav` 可继续作为星球切换基础，但视觉需要升级。
- `AtlasEntryDetail` 可作为节点详情基础，但可能需要改成更沉浸的抽屉 / panel。
- `AtlasSearch` 可继续复用为全局搜索基础。
- `AtlasOrbit3D` 和 orbit 相关逻辑尽量少动。

## 11. 体验验收标准

RAG 样板完成后至少满足：

- 进入 `/knowledge?planet=rag...` 后，第一眼像进入一个图书馆中庭世界，而不是进入普通列表页。
- 10 秒内能理解：
  - 当前星球代表什么知识领域。
  - 自己在路线的哪个位置。
  - 可以从哪里开始游览。
  - 可以如何快速跳到其他位置。
- 场景是第一层知识地图，不是装饰背景。
- 支持滚动推进主路径。
- 支持点击 stop / node。
- 支持总览地图跳转。
- 支持搜索或索引入口。
- 支持打开知识节点详情。
- 文字清晰、整洁，但不压过第一层视觉。
- 移动端可用。
- reduced motion 下可用。
- 旧的 `/knowledge` 轨道首页仍可正常工作。
- 其他五个星球有视觉占位入口，不是空白或普通禁用卡片。

## 12. 非目标

第一阶段不要做：

- 一次性完成六个完整世界。
- 完全删除旧数据模型。
- 新增 CMS 或后台管理。
- 新增 RAG 后端、聊天功能或真实向量检索。
- 复杂 3D 地表模拟。
- 纯背景式场景。
- 过度依赖 canvas 导致内容无法被搜索、复制、访问或降级。

## 13. 风险提醒

- 六个世界完全不同，容易导致实现不可维护；必须统一控制层和数据接口。
- 如果场景只作为背景，无法满足用户“第一层级全可视化元素”的要求。
- 如果视觉太强但找不到内容，会违背“知识体系清晰”的核心目标。
- 如果文字和卡片太多，会退回旧 dashboard 方向。
- 如果过早移除 `continent`，可能破坏 URL、测试、搜索和现有条目详情。
- 如果所有内容都在 canvas 中，会损失可访问性和可维护性。
- 动效要高级丝滑，但要尊重移动端性能和 reduced motion。

## 14. Claude Code 推荐接手顺序

1. 先阅读本文，再阅读当前 `/knowledge` 相关实现文件。
2. 不要先写代码，先用一小段计划确认：
   - RAG 图书馆中庭样板的组件边界。
   - 新场景数据结构如何映射当前 `AtlasEntry`。
   - 旧 `continent` URL 如何兼容。
3. 先实现 RAG 样板的骨架：
   - 场景容器。
   - 六个 stops。
   - scroll-driven progression。
   - overview map。
   - 节点详情入口。
4. 再接入真实条目和当前搜索 / 详情组件。
5. 再做另外五个世界的视觉占位入口。
6. 最后补测试和视觉检查：
   - `npm test`
   - `npm run lint`
   - 必要时 `npm run build`
   - 桌面 / 移动端截图检查
   - reduced motion 检查

## 15. 待确认问题

这些问题不阻塞 Claude Code 起草实施方案，但在具体视觉深化前最好确认：

- RAG 图书馆中庭的 6 个 stop 名称是否最终采用上述版本？
- RAG 样板是否必须严格 6 个 stop，还是可以根据现有内容增减？
- 图书馆中庭偏哪种风格：现代档案馆、未来图书馆、古典中庭、研究型图书馆，还是混合？
- 知识节点在场景里具体像什么：书、铭牌、索引卡、光点、展台，还是其他构件？
- 总览地图是平面图、剖面图、路线图，还是类似空间导航器？
- 新 URL 参数命名用 `stop=`、`area=` 还是保留旧 `continent=` 做隐藏兼容？
- 第一阶段是否需要 Three.js，还是 DOM/CSS/SVG/Framer Motion 足够？

## 16. 给 Claude Code 的一句话方向

请把进入星球页做成“可游览的知识世界”，而不是“带背景的内容列表”。先用 RAG 图书馆中庭证明：一个清晰、有秩序、可搜索、可跳转、可沉浸游览的知识体系，如何在第一层就被看见。
