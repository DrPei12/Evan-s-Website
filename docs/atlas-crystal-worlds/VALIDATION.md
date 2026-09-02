# Validation

## 验证目标

第一个原型只回答一个问题：

> 在不恢复实时 Deep Space 的前提下，Atlas 能否把 Orbit、水晶球预览、
> 电影抵达和可拖动 3DGS Surface 连成一次没有明显技术断裂的体验？

它不验证六星球发布、知识内容、自由行走、游戏循环或通用设备性能。

## 原型范围

选择任意一颗星球，准备：

- 1 个与 Surface 对应的 preview panorama；
- 1 段 `8–12s` arrival film 或等价的可循环测试资产；
- 1 个 poster；
- 同一世界的 100k 与 500k SPZ；
- 1 个受限拖动相机 preset；
- 1 个从左到右的噪声模糊 handoff；
- Retry、Return to Orbit 与 reduced-motion 路径。

首个星球不承担最终美术方向选择，只承担链路验证。

## Gate A — Orbit 水晶球

### 建议通过条件

- hover dwell 后渐显，没有直接贴图跳变；
- 快速扫过不会启动六个并发下载；
- 任一时刻只有一个 active preview；
- hover 结束后迟到请求不会闪现错误星球；
- Orbit 原有选择与键盘可访问路径没有失效；
- reduced-motion 下仍能理解预览状态。

### 否决信号

- 小球尺寸不足以读出内部世界；
- shader 折射让全景严重变形或眩晕；
- hover 导致 Orbit 明显持续掉帧；
- panorama 预览与 Surface 没有视觉连续性。

## Gate B — 电影与真实加载

### 建议通过条件

- 点击后在一个显示帧内出现 poster/电影反馈；
- Spark 和 SPZ 在点击后才进入加载链；
- 进度能区分下载、准备、首帧；
- 没有 Content-Length 时不显示虚假确定百分比；
- 慢网下电影可以自然等待，不出现黑屏；
- 加载失败不会把用户困在转场中。

## Gate C — Handoff

### 建议通过条件

- reveal 前已经存在真实 Surface 首帧；
- 从左到右的边界方向清楚，但没有廉价的硬 wipe 感；
- 整个交接没有黑帧、白闪、Canvas resize 跳变或相机跳变；
- 模糊结束时 Surface 清晰，电影层和 decoder 已释放；
- 100k 画质不足被模糊掩护，而不是在清晰状态长时间暴露。

## Gate D — Surface

### 建议通过条件

- 拖动方向自然，松手后的阻尼可控；
- 相机不会进入 3DGS 空洞、背面或未生成区域；
- 100k → 500k 不改变初始 pose；
- 精化失败时仍可继续低清观察或返回；
- Surface 中能找到至少一个与电影末帧对应的地标或光照关系。

## Gate E — 生命周期与恢复

### 建议通过条件

- Orbit、arrival、Surface 任一时刻最多一个 WebGL canvas；
- 连续执行 `Orbit → Surface → Orbit` 十次，不累积 canvas、RAF、监听器或
 失效网络请求；
- 没有持续单向增长的资源占用趋势；
- 路由中途取消、网络失败与 WebGL context loss 都有可恢复状态；
- 直接访问目标 URL 和非法 target 都有明确恢复路径。

“十次”是首轮工程压力样本，不代表长期 soak 已完成。

## Gate F — 视觉判断

必须由用户进行普通视觉评审：

- 水晶球是否真的像窥见世界，而不是球面贴了一张图；
- 电影是否达到当前参考图的电影构图标准；
- 转场是否掩盖加载而没有暴露技术拼接；
- Surface 是否延续同一个世界；
- 整体是否比直接点击静态图或直接显示 splats 更有价值。

自动测试不能代替这五项判断。

## 测试矩阵

### 首轮必须覆盖

- 目标参考 PC；
- 主要 Chromium desktop；
- 正常网络、限速网络、SPZ 请求失败；
- normal motion 与 reduced motion；
- 首次进入、返回再进入、快速取消；
- 100k 成功/500k 失败；
- video autoplay 失败；
- WebGL context loss。

### 暂不作为通过条件

- 手机与触控；
- Safari/Firefox 全面兼容；
- 六颗星球同时完整预加载；
- 自由行走、碰撞、导航或知识交互；
- full 2M/LOD 的最终发布性能。

## 记录要求

每次原型评审至少保留：

- commit SHA；
- 浏览器版本与参考 PC 信息；
- 资产 manifest 与 hash；
- 网络条件；
- 首次反馈、100k 下载、首帧 ready、handoff 完成、500k ready 时间；
- canvas/renderer 生命周期记录；
- 视频或关键帧截图；
- 用户视觉结论与未解决问题。

## 继续或停止

只有 Gate A–F 的单星球链路达到可评审状态，才考虑把资产契约复制到其余
五颗星球。

如果水晶球、电影和 Surface 三者无法保持世界连续性，应该先修改资产生产
顺序，而不是继续增加转场特效。如果目标 PC 上视频 + blur + Spark 同时运行
不稳定，应降低合成复杂度，而不是伪造通过。
