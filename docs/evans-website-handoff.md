# Evan's Website 项目交接手册

更新时间：2026-06-20

这份文档交接的是整个 `Evan's Website` 项目，而不是某一个临时发布分支。当前分支信息只作为现场状态记录；项目长期管理以目录规范、内容规范、测试规范、安全规范和发布规范为准。

## 1. 项目定位

- 本地根目录：`D:\Desktop\Evan's Website`
- GitHub 仓库：`https://github.com/DrPei12/Evan-s-Website.git`
- 包名：`evan-portfolio`
- 技术栈：Next.js App Router、React、TypeScript、Tailwind CSS、Framer Motion、Mermaid、Three.js、Node test runner
- 站点默认地址：`https://evanpayne.space`，定义在 `src/lib/site.ts`
- 部署平台：Vercel
- 生产发布分支：`master`

## 2. 当前现场状态

- 当前工作分支：`master`（生产发布分支）。
- 2026-06-20 完成交接动作：《Loop Engineering》文章（`content/blog/loop-engineering-agent-feedback-loops.md`）已发布到 `master` 并推送到 `origin/master`；本交接文档也已合并进 `master`。
- 临时发布分支 `blog/loop-engineering` 在合并后已删除，不再作为开发分支。
- 长期保留分支：`master`（生产）、`codex/knowledge-beta-clean`（知识库开发分支）。其余历史 blog/archive/backup 分支已清理。
- 接手时仍应重新执行 `git status --short --branch` 与 `git fetch --prune` 确认现场，不要直接信任本节快照。

## 3. 启动与验证命令

```powershell
cd "D:\Desktop\Evan's Website"
npm ci
npm run dev
```

本地开发服务端口：`3001`

常用命令：

```powershell
npm run dev       # next dev -p 3001
npm run build     # production build
npm start         # next start -p 3001
npm run lint      # eslint . --max-warnings=0
npm test          # node --test tests/*.test.ts
```

交接时已验证：

- `npm test`：26 passed，0 failed
- `npm run lint`：通过，0 warnings
- `npm run build`：通过，Next.js 16.2.6 成功生成 211 个静态页面

已知提醒：`npm test` 会出现 Node `MODULE_TYPELESS_PACKAGE_JSON` 性能警告，因为测试文件使用 ES module 语法而 `package.json` 没有 `"type": "module"`。目前只是警告，不影响测试通过。若要处理，必须先确认 Next.js 和脚本兼容性。

## 4. 顶层目录规范

### 生产代码与内容

- `src/`：生产应用代码。
- `content/`：Markdown 内容源，博客和项目页都从这里读取。
- `public/`：公开静态资源，包括图片、视频、SVG、favicon 等。
- `scripts/`：本地维护脚本，例如生成博客封面、生成标注图、截图。
- `tests/`：项目测试，覆盖内容完整性、知识星球、管理后台和安全边界。
- `docs/`：项目说明、需求、增长计划、交接文档。
- `archive/`：历史内容快照，不作为当前线上内容源。

### 配置文件

- `package.json`：脚本、依赖和包元信息。
- `package-lock.json`：依赖锁文件，必须随依赖变更一起提交。
- `next.config.mjs`：Next.js 配置。目前包含 `/blog/:slug.md` 到 `/blog/:slug/markdown` 的 rewrite。
- `tailwind.config.js`：Tailwind 配置。
- `eslint.config.mjs`：ESLint 配置。
- `tsconfig.json`：TypeScript 配置。
- `vercel.json`：Vercel 构建和生产分支配置。
- `.gitignore` / `.vercelignore`：本地状态、构建产物和 secret 排除规则。

### 本地状态与不可当作生产代码管理的目录

- `.next/`：Next.js 构建产物，不提交。
- `node_modules/`：依赖目录，不提交。
- `.vercel/`：Vercel 本地状态，不提交。
- `.omx/`：OMX/agent 本地运行状态，不提交。
- `.agents/`：本地 agent/skill 状态，不提交。
- `skills/`、`skills-lock.json`：本地技能运行支持，不提交。
- `output/`：测试或截图输出，不提交。
- `*.tsbuildinfo`、`next-env.d.ts`：生成文件，不提交。
- `.env`、`.env*.local`：本地 secret，不提交。

## 5. `src/app` 路由目录

- `src/app/page.tsx`：首页入口。
- `src/app/layout.tsx`：根布局、全站 metadata、providers。
- `src/app/globals.css`：全局样式。
- `src/app/about`：About 页面。
- `src/app/archive`：归档页。
- `src/app/author/evan-payne`：作者页。
- `src/app/blog`：博客列表、详情页、tag 页面、Markdown 导出路由、Open Graph 图片。
- `src/app/contact`：联系页。
- `src/app/knowledge`：知识星球/知识图谱页面。
- `src/app/projects`：项目列表和项目详情页。
- `src/app/topics`：主题聚合页。
- `src/app/admin`：管理后台页面。
- `src/app/api`：API 路由，包括 admin、contact、github、posts、projects。
- `src/app/rss.xml/route.ts`：RSS。
- `src/app/sitemap.ts`：站点地图。
- `src/app/robots.ts`：robots。
- `src/app/llms.txt/route.ts`：LLM 友好说明。

### Atlas 当前方向覆盖（2026-07-22）

- Atlas 唯一有效设计规格为 [`docs/atlas-deep-space/specification/deep-space-flight-system.md`](./atlas-deep-space/specification/deep-space-flight-system.md)。
- 当前 `master` 中的六个独立世界、Judgment Map、搜索/索引/详情信息架构属于待替换的遗留实现，不再代表产品方向。
- 只有 `/knowledge` 首页 Orbit Hub 的轨道交互作为产品概念被保留；旧星球页面的场景隐喻、路由和内容投影不得被默认带入新实现。
- 新方向是三个互不共享坐标和 GPU 生命周期的场景：Orbit Hub 负责宏观选择，`/knowledge/space` 负责 true-black 深空、自由 6DOF、第三人称飞行、自动驾驶、星图导航和星球抵近，旗舰星球 Surface 负责独立的第一人称 3DGS 地表探索。
- 当前 Deep Space 的实现与验收范围仅限 PC：一个具名参考 PC、主 Chromium 桌面浏览器和键盘鼠标输入。移动端、触控、真机移动端证据、原 30 FPS 指标和移动端资源配置暂不进入 R1、renderer decision、Plans 01–05 或 PC 发布门槛；未来只有在用户明确重新启用后才单独规划。
- 必须保留两种进入方式：直接 **Enter Galaxy** 自由探索；先选星球再 **Launch** 进入目标导向流程。Orbit 只传递 versioned `LaunchIntent` 和 semantic entity ID，不共享轨道坐标。
- 完整星球始终使用 sphere mesh、planetary shader 和 KTX2/material LOD；飞船、卫星、交互物体、碰撞、动态大气、黑洞透镜和物理光照不使用 3DGS。
- 首个 Surface 范围为 `ai-research-landing-basin-first-person-v2`：一个有边界且采集覆盖完整的 AI Research 着陆盆地，第一人称自由步行/跑动，3DGS 是主要环境视觉，玩法碰撞、导航和高频交互使用独立 mesh/navmesh/Rapier proxy。最小验证闭环包含接近提示、注视并主动激活、一次持续的 mesh 世界状态变化、开放新路径和返回轨道。飞船着陆、载具、相邻区域、全星球地表移动、射击、爆炸、破坏、splat-native 物理、NPC、任务和知识呈现实验均不属于第一版。
- Space 目标为 WebGPU + Atlas-owned mesh/KTX2 streaming；Surface 目标为独立 WebGL2 + Spark 2.1.0。任一时刻只允许一个 canvas 和一个 GPU runtime，严禁双画布叠加。
- 模型、材质、光照、动态反馈和交互至少以 Bruno Simon 当前作品为质量目标。不得因为预估性能问题先换成低质量场景；优化应保持同一资产和材质体系，通过连续 LOD、流送和资源预算完成。
- 不要根据遗留六世界代码继续扩展 Atlas 功能，也不要恢复 Judgment Map 或旧信息架构。
- Atlas 是个人可游玩的知识库，不是安全审计或多方审批系统。禁止为 renderer/asset 验证重新加入密码、公私钥、Ed25519、nonce/challenge、trust root、签名回执、Capability Exception、context hash 审批链或多个确认文件；普通测试、trace、截图、文件 SHA-256 和人工视觉审核即可。

路由管理规范：

- 新页面优先放在 `src/app/<route>/page.tsx`。
- API 放在 `src/app/api/<name>/route.ts`。
- 动态路由使用 Next.js App Router 约定，如 `[slug]`、`[tag]`、`[topic]`。
- 改动 metadata、RSS、sitemap、robots 时必须跑 `npm run build`。

## 6. `src/components` 组件目录

- `src/components` 根目录：全站共享组件，例如 Navbar、Footer、Hero、Blog 页面组件、Project 页面组件、Markdown 渲染组件。
- `src/components/blog`：博客文章内的特定交互组件。
- `src/components/icons`：自定义图标组件。
- `src/components/knowledge-atlas`：知识星球的 3D、索引、搜索、详情、导航和降级 UI。

组件管理规范：

- 通用组件放 `src/components` 根目录或明确子目录。
- 单篇文章专属互动组件放 `src/components/blog`，避免污染通用层。
- 知识星球相关组件保持在 `src/components/knowledge-atlas`，不要散落到全局。
- UI 改动必须至少跑 `npm run lint`；影响页面生成时跑 `npm run build`。

## 7. `src/lib` 业务工具目录

主要职责：

- `blog.ts`：博客 Markdown 读取、frontmatter 解析、摘要、阅读时间、相关文章。
- `blogCategories.ts`：博客分类、分类别名、tag 本地化。
- `blogLocalization.ts`、`BlogLocalizedText.tsx`：博客中英文展示逻辑。
- `blogMarkdown.ts`：Markdown 渲染与清洗相关逻辑。
- `projects.ts`、`projectLocalization.ts`：项目内容读取和中英文项目信息。
- `knowledgeAtlas*.ts`：知识星球数据、类型、路由、视觉编码。
- `topics.ts`：主题聚合数据。
- `i18n.ts`、`serverLanguage.ts`、`languagePreference.ts`：语言选择和区域偏好。
- `seo.ts`、`site.ts`、`profile.ts`：SEO、站点 URL、个人链接和联系方式。
- `adminAuth.ts`：后台认证。
- `contentSecurity.ts`：内容路径、slug、frontmatter 生成安全。
- `gitSecurity.ts`：Git 发布分支、commit message 安全。
- `githubSecurity.ts`：GitHub 代理允许的 owner/repo/path。
- `rateLimit.ts`：联系表单限流。
- `contact.ts`：联系表单逻辑。
- `fileModified.ts`：文件修改时间。

管理规范：

- 读文件和路径拼接必须使用安全 helper，尤其是后台/API 内容写入。
- 不要在 route handler 里散写安全逻辑；优先放到 `src/lib/*Security.ts` 并补测试。
- 改动 `src/lib` 后按影响范围跑对应测试；安全相关改动必须跑 `npm test`。

## 8. 内容目录规范

### 博客：`content/blog`

每篇文章一个 Markdown 文件，文件名即 slug，例如：

```text
content/blog/loop-engineering-agent-feedback-loops.md
```

必填 frontmatter：

- `title`
- `title_en`
- `date`
- `category`
- `excerpt`
- `excerpt_en`
- `tags`，必须是非空数组

可选 frontmatter：

- `cover_image`

博客规范：

- slug 使用小写、数字和连字符，不要使用空格、斜杠、大写或中文。
- `category` 必须能被 `src/lib/blogCategories.ts` 识别。
- 本地图片路径必须以 `/images/...` 等 public 路径引用，并且文件真实存在。
- 每篇文章的图片资产优先放在 `public/images/blog/<slug>/`。
- 文章改动后必须跑 `npm test`，因为测试会检查 frontmatter、分类、tags 和图片引用。

### 项目：`content/projects` 与 `content/projects-cn`

- `content/projects`：英文项目 Markdown。
- `content/projects-cn`：中文项目 Markdown。
- 两个目录中的文件名必须一一配对。

项目 frontmatter 常用字段：

- `title`
- `date`
- `tags`
- `category`
- `description`
- `githubUrl`
- `demoUrl`
- `featured`

项目规范：

- 新增英文项目时必须同步新增同 slug 的中文文件。
- 删除项目时两个目录都要删。
- 修改项目 slug 时两个目录同步改名，并检查链接。
- 项目改动后跑 `npm test`。

## 9. 静态资源规范

- 全站默认图片与通用图片放 `public/images`。
- 博客图片放 `public/images/blog/<slug>`。
- 知识星球图片放 `public/images/knowledge-atlas`。
- 视频放 `public/videos`。
- SVG 可用于图表、架构图、图标；照片/封面优先用真实图片或生成后的位图。

资源管理规范：

- Markdown 中引用本地资源必须使用 public 绝对路径，例如 `/images/blog/<slug>/cover.webp`。
- 不要引用工作区外本地文件路径。
- 删除图片前先用 `rg "<filename>"` 确认没有引用。
- 大资源变更后跑 `npm run build`，确认 Next.js 资源处理正常。

## 10. 环境变量与安全规范

本地 `.env.local` 存在。已知键名：

- `GITHUB_TOKEN`
- `GITHUB_OWNER`

代码中还支持或测试到这些键：

- `ADMIN_TOKEN`
- `GITHUB_ALLOWED_OWNER`
- `GITHUB_ALLOWED_REPOS`
- `NEXT_PUBLIC_SITE_URL`
- `NODE_ENV`

安全规范：

- 不要提交 `.env`、`.env.local`、`.env*.local`。
- 不要把 token、cookie、GitHub token、admin token 写进文档、commit message 或测试快照。
- 后台认证统一走 `src/lib/adminAuth.ts`。
- 管理后台 session cookie 名：`evan_admin_session`。
- GitHub 代理必须经过 `src/lib/githubSecurity.ts` 的 owner/repo/path allowlist。
- 内容写入必须经过 `src/lib/contentSecurity.ts` 的 slug/path 校验。
- 发布分支锁定在 `master`，由 `src/lib/gitSecurity.ts` 和测试保证。

## 11. 测试规范

测试目录：`tests`

- `tests/content.test.ts`：博客 frontmatter、图片引用、项目中英文配对、Markdown 渲染、主题映射。
- `tests/knowledgeAtlas.test.ts`：知识星球 IA、双语数据、路由、视觉编码、搜索和非 3D 路径。
- `tests/security.test.ts`：admin auth、slug/path 安全、frontmatter builder、分类本地化、语言偏好、commit message、生产分支、GitHub 代理、联系限流。

改动后验证规则：

- 只改文档：可不跑测试，但最终说明要写明未跑测试。
- 改博客/项目 Markdown：跑 `npm test`。
- 改 UI 组件：跑 `npm run lint`；影响页面生成时跑 `npm run build`。
- 改 `src/lib`：跑 `npm test` 和 `npm run lint`。
- 改 API/admin/security：跑 `npm test`、`npm run lint`、`npm run build`。
- 改依赖或 Next/Vercel 配置：跑 `npm ci` 或确认 lockfile、`npm run lint`、`npm test`、`npm run build`。

## 12. Git 与发布规范

长期分支语义：

- `master`：生产发布分支，Vercel 已启用部署。
- `main`：Vercel 配置中禁用部署。
- 临时分支：用于文章、功能或修复，例如 `blog/loop-engineering`。

提交规范：

- 保持小 diff、可回滚、单一目的。
- 内容改动和代码改动尽量分开提交。
- 依赖变更必须包含 `package-lock.json`。
- 不提交本地状态、构建产物、secret、agent runtime 状态。

本工作区的 AGENTS 指令要求 commit message 采用 Lore Commit Protocol。若接手者需要提交，格式如下：

```text
<intent line: why the change was made, not what changed>

<optional concise body>

Constraint: <external constraint>
Rejected: <alternative> | <reason>
Confidence: <low|medium|high>
Scope-risk: <narrow|moderate|broad>
Directive: <future warning>
Tested: <what was verified>
Not-tested: <known gaps>
```

发布前检查：

1. `git status --short --branch`
2. `npm test`
3. `npm run lint`
4. `npm run build`
5. 确认目标分支是 `master` 或准备合并到 `master`
6. 检查 Vercel 环境变量是否齐全

## 13. Vercel 规范

`vercel.json` 当前配置：

- `installCommand`: `npm ci`
- `buildCommand`: `npm run build`
- `framework`: `nextjs`
- build env: `FORCE_REBUILD=true`
- deployment enabled:
  - `master`: true
  - `main`: false

发布管理规范：

- 生产发布以 `master` 为准。
- 不要误把临时 blog 分支设为长期生产分支。
- 改 `vercel.json` 后必须跑 `npm run build`。
- 若新增依赖，必须确认 Vercel 可通过 `npm ci` 复现安装。

## 14. 编码与本地化注意事项

- 项目中存在中文内容、中文 tag、中文分类和双语字段。
- PowerShell 读取某些 UTF-8 文件时可能显示乱码；不要仅凭终端显示去“修复”中文文本。
- 修改中文分类/tag 时要同时检查：
  - `src/lib/blogCategories.ts`
  - `tests/content.test.ts`
  - `tests/security.test.ts`
  - 浏览器实际渲染
- 博客倾向双语 metadata：中文 `title/excerpt` 与英文 `title_en/excerpt_en` 同时维护。

## 15. Agent / OMX 管理规范

项目里有 `.omx`、`.agents`、`skills` 等本地 agent/runtime 相关目录，但它们被 `.gitignore` 排除。

规范：

- 这些目录是本地工作流状态，不是生产应用代码。
- 不要把 `.omx/state`、`.omx/logs`、`.agents`、`skills` 提交到仓库。
- 如果使用 Codex/OMX 接手，应先阅读本 handoff，再根据任务范围决定是否需要 agent 子任务。
- 对清理/重构任务，先写计划和回归测试，再改代码。
- 对普通内容发布任务，直接按内容规范和发布前检查执行。

## 16. 接手优先级

新接手者建议按以下顺序熟悉项目：

1. 看 `package.json`，了解脚本、依赖和端口。
2. 看 `src/app`，理解页面和 API 路由。
3. 看 `content/blog`、`content/projects`、`content/projects-cn`，理解内容来源。
4. 看 `src/lib/blog.ts`、`src/lib/projects.ts`、`src/lib/blogCategories.ts`，理解内容解析。
5. 看 `src/lib/*Security.ts` 和 `tests/security.test.ts`，理解安全边界。
6. 看 `tests/content.test.ts`、`tests/knowledgeAtlas.test.ts`，理解内容与知识星球不变量。
7. 最后看 `vercel.json` 和 `.gitignore`，理解发布与提交边界。

## 17. 分支与发布现状（2026-06-20 已完成）

- 《Loop Engineering》文章已发布到 `master` 并推送 `origin/master`，文章与配图位于：
  - `content/blog/loop-engineering-agent-feedback-loops.md`
  - `public/images/blog/loop-engineering-agent-feedback-loops/`
- 本交接文档已合并进 `master`。
- 分支已整理为长期状态：仅保留 `master` 与 `codex/knowledge-beta-clean`；已发布的 blog 分支、archive/backup 分支及其对应 worktree 已清理。
- 后续发布新文章时，新建临时 `blog/<slug>` 分支，按第 11/12 节验证后合并回 `master`，发布完成即删除临时分支，保持分支列表干净。

## 18. 完成交接时的最低确认清单

- 项目根目录明确：`D:\Desktop\Evan's Website`
- 生产分支明确：`master`
- 本地开发端口明确：`3001`
- 内容源目录明确：`content/blog`、`content/projects`、`content/projects-cn`
- 静态资源目录明确：`public`
- 安全边界明确：admin、GitHub proxy、content path、production branch
- 本地状态不提交：`.next`、`node_modules`、`.vercel`、`.omx`、`.agents`、`skills`、`.env*`
- 发布前验证明确：`npm test`、`npm run lint`、`npm run build`
