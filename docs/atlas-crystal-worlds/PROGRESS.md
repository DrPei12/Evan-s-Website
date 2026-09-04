# Progress

## 2026-09-04 — 干净发布集成

### 已完成

- 从 GitHub `origin/master` 的 `95de491` 创建
  `codex/atlas-crystal-worlds-release`。
- 三方合并 Crystal Worlds，并明确保留 master 独有的近期博客与资源。
- 冲突解决采用“最新 master Orbit 美术 + 新方向启动/抵达流程”，没有把
  `AtlasOrbit3D` 回退到方向分支的简化版本。
- 从旧脏发布工作区只移植图标、中文/英文姓名、localized metadata、SEO 与
 对应测试；增长脚本、视频、临时目录和其他未授权文件未进入集成。
- 将验证 server 从常用 `3001` 隔离到 `3101`，避免连接其他工作区的旧
  Next server。

### 本地验证

- `npm test`：`77/77` passed，包括 master 独有的 Orbit 卫星间距测试。
- `npm run lint`：通过，零 warning。
- `npm run build`：通过，生成 `287/287` pages。
- `npm run verify:atlas`：通过当前 Atlas 三个页面、六个旧路径 404、重复
  进入、中文/英文姓名、SEO 身份字段和 icon 路由。

## 2026-09-02 — 删除旧主题星球页面并收敛文档

### 已完成

- 删除六个旧主题星球路由，以及页面专属组件、数据投影和导航词汇。
- sitemap 与 llms.txt 只发布 Orbit、Planet Arrivals 和 Judgment Map。
- 历史根查询不再进入旧页面，而是收敛到对应的 targeted arrival；六个旧
  直接路径不再提供页面。
- 删除旧世界验证脚本，建立只验证当前 Atlas 表面的 browser runner。
- 文档系统移除详细旧方案历史，只保留新方向和跨方向仍有效的基础。
- 所有星球 Surface 定义重新开放，不再继承图书馆、海底遗迹等旧主题。

### 验证

- 删除前基线：`174/174` tests passed。
- 删除后当前套件：`76/76` tests passed；减少的 98 项均为已删除旧主题页面
  的专属测试，不代表覆盖率提升。
- `npm run lint`：通过，零 warning。
- `npm run build`：通过，生成 `259/259` pages；Atlas 路由表只包含
  `/knowledge`、`/knowledge/space`、`/knowledge/judgments`。
- `npm run verify:atlas`：通过 Orbit、targeted arrival、arrival gallery、
  invalid target、Judgment Map、六个旧路径 404 和返回 Orbit 检查。

### 保留

- Orbit 与六颗知识星球。
- 电影抵达构图和 `/knowledge/space`。
- 独立 Judgment Map、知识数据、来源与跨域关系。
- LaunchIntent、恢复、reduced-motion 和资源生命周期约束。

## 2026-09-02 — 方向独立化检查点

### 已完成

- 从实时 Deep Space 归档后的提交 `5b5ff90` 创建独立分支
  `codex/atlas-crystal-worlds`。
- 核验当前 Orbit、LaunchIntent、静态 arrival gallery、六张电影构图和依赖
  版本。
- 从必要历史证据中提取跨方向仍有效的基础。
- 建立本目录的上下文、体验、调查、架构、资产、验证、决策和进度文档。
- 把 World Labs 水晶球、当前转场机制、Spark 2.1.0 与 Marble 导出链的调查
  结论写入可追溯文档。

### 该检查点事实

- 该检查点没有实现水晶球 shader、电影动画、加载进度、转场或 Spark
  Surface。
- 该检查点没有安装依赖、生成资产或恢复归档代码。
- 当前六张电影构图仍是静态图片。
- 当前 `/knowledge/space` 仍是构图展示页，不是新体验的可运行原型。

### 当前阻塞

- 没有一套同源的 panorama + 100k SPZ + 500k SPZ 测试世界。
- 没有 arrival 视频或可循环测试素材。
- 尚未在当前 Next 项目中验证 Spark 2.1.0。
- 用户尚未评审水晶球和 handoff 的动态原型。

## 下一步候选

下一次实施应保持单星球、小范围：

1. 取得一套合法、可托管的测试世界资产。
2. 先验证 Orbit panorama 水晶球，不接 Spark。
3. 再验证独立 Spark 页面、首帧 ready 和 dispose/re-entry。
4. 最后把 arrival film、真实进度和左到右 handoff 连起来。
5. 用户完成视觉评审后，才决定是否扩展到六颗星球。

这些是建议顺序，不代表已经获得实施授权或资产选择。

## 更新规则

- 每次实质实现记录 commit、资产版本和验证结果。
- 阻塞解除时写明真实输入，不用 placeholder 替代。
- 视觉未通过时保留失败截图和原因，不通过微调文案把它写成成功。
- 分支若合并、重命名或废弃，先更新 README 与 DECISIONS。
