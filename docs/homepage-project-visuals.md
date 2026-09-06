# 首页保留与项目素材

2026-09-05。根据最新指示，撤回全站视觉重构，只保留首页设计并补齐项目展示。

## 范围

- 非首页撤掉新的粒子层、版式、配色和新 404。19 个原本干净的文件已恢复到重构前的 HEAD 内容；归档和作者页只反向移除本轮视觉修改，保留之前的身份及元数据修改。
- 首页样式以 `.home-observatory` 隔离。新导航与页脚只在首页启用，其他页保留原来的样式。
- 首页 EP 粒子与地球背景保留。三个项目不再共用轨道占位图。
- 仅额外修复原全局颜色变量跟随系统媒体查询、却未跟随网站 `.dark` 状态的问题；保留原黑白/绿色配色，避免手动选择主题后白底白字或深色卡片黑字。
- 被撤回的代码快照保存在 `C:/Users/lenovo/AppData/Local/Temp/evan-home-only-rollback-20260905/`。没有提交或部署。

## 素材来源与边界

| 项目 | 首页展示 | 来源 / 本地文件 |
| --- | --- | --- |
| ClothingRecycler | 真实 Windows 仪表盘截图，原项目应用图标 | `D:/Desktop/ClothingRecycler/PC/docs/screenshots/main-window.png`；`PC/Assets/Square150x150Logo.scale-200.png`。对应公开仓库 https://github.com/DrPei12/ClothingRecycler/tree/codex/pc-version 。网页文件：`public/images/projects/clothingrecycler-desktop.webp`、`clothingrecycler-icon.webp` |
| ErrorPare | 真实项目 Logo，依据 README 命令绘制的重复报错 → JSON 工作流示意 | https://github.com/DrPei12/errorpare/blob/main/README_EN.md 与 `docs/logo.png`。Logo 源 SHA `f8d45b56f33e31d4343c57e314d2ee9615e788fc`；网页文件：`public/images/projects/errorpare-logo.webp` |
| AITextTool | 真实项目图标、AI 生成的 Android 选中文字浮窗交互示意 | https://github.com/DrPei12/AITextTool/blob/master/README_EN.md 。仓库截图栏仍为占位，故未冒充实机截图。图标源 SHA `0a09f78be55c3aba506db1b5bab4d24cee2dee06`；网页文件：`public/images/projects/aitexttool-icon.webp`、`aitexttool-interaction.webp` |

桌面截图保留 1481×920 原始尺寸；AITextTool 示意图为 1536×1024。均提供完整图片入口，不通过放大低分辨率图片宣称高清。Logo 和示意图在界面中分别标注。

ErrorPare 的终端内容是功能演示，不是本次实际 CLI 运行记录，不作为性能或压缩率证据。没有改写项目原有描述中的效果数字。

## 生成记录

使用内置 image_gen，而非 CLI/API key 路径。最终原图：
`C:/Users/lenovo/.codex/generated_images/01a06b96-b018-7301-835d-276a26914a4a/exec-d27c0a64-8fa4-48ce-bfc9-a94f5dfa812b.png`

生成提示词见同目录 `homepage-aitexttool-image-prompt.txt`。

## 验证

- 19 个恢复文件与 HEAD 内容逐一比较一致；身份和元数据等先前修改保留。
- CSS 检查无未限定 `.home-observatory` 的视觉选择器；内页粒子组件与轨道占位组件已删除。
- TypeScript、定向 ESLint、生产构建通过，现有 161 项测试通过。
- 本地电脑预览与 390px 手机预览：五张项目图片全部加载，手机页面无横向溢出，检查期间无控制台错误。
- 项目、关于和知识库页面确认未挂载首页主题或新增内页粒子层。没有部署、提交联系表单或登录管理后台。
