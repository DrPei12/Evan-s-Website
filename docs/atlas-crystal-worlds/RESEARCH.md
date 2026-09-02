# Research

- **核验日期：** 2026-09-02
- **性质：** 当前一手网页、官方文档、官方仓库与部署代码快照
- **边界：** 部署 chunk、版本、价格和开放 issue 会变化；实现前必须重验

## World Labs 首页

### 已确认

对 [World Labs 首页](https://www.worldlabs.ai/) 与其当日部署代码的核验显示：

- 首页使用 React Three Fiber/Three canvas。
- 水晶球预览使用六张命名为 `*-prompt-360.webp` 的等距柱状全景图，而不是
  六个实时 3DGS 世界直接画进球体。
- 球体 shader 通过玻璃感、旋转和 `revealProgress` 交叉渐变制造世界变化；
  当前交叉渐变约 `2.5s`。
- 页面为世界准备低清 `100k` SPZ；进入探索后再处理更高质量的 `500k`
  版本。
- 进入状态采用双 slot 思路，不能只以下载结束判断 ready；实际 Spark
  显示映射和 active splats 出现后才进入可切换状态。
- 首页从主场景到 splat 的当前转场约 `3s`，低清到高质量还会继续渐显。
- 当前世界转场是中心距离场叠加动态噪声，不是严格左到右 wipe。
- 探索视角使用受限球面相机与阻尼，不是无限制第一人称移动。

上述实现细节来自当日的[部署 bundle](https://www.worldlabs.ai/_next/static/chunks/1606.c76b7c765caf5953.js)。
该 URL 带部署哈希，只能作为日期化证据，不能作为稳定 API。

### 对 Atlas 的直接启示

- 水晶球的关键是“可信的全景映射 + 光学外壳 + 慢变化”，不是预览球里的
  3DGS 计算量。
- 低清先入、高质量后替换是隐藏等待的核心。
- readiness 必须绑定真实首帧，而不是绑定 fetch promise。
- Atlas 想要的左到右模糊需要自定义 mask，不能照抄截图印象。

## Spark 2.x

### 已确认

- 当前 npm/仓库版本是 `@sparkjsdev/spark@2.1.0`，不是固定停留在 2.0.0。
- 当前 peer dependency 是 `three >=0.180.0`；Atlas 的 Three `^0.184.0`
  在声明范围内。
- Spark 以 Three.js/WebGL2 为宿主，可在同一 Three scene 中渲染 splats、
  meshes 与其他对象。
- `SplatMesh` 支持 URL、bytes、stream 等加载方式，并暴露 `onProgress`、
  `onLoad`、`onFrame`、`initialized` 与 `dispose()`。
- 官方加载路径支持 `.ply`、`.spz`、`.splat`、`.ksplat`、`.sog`、`.zip`
  与 `.rad` 等格式。
- `SplatLoader.loadAsync()` 的 progress 在响应可计算长度时提供百分比，
  否则只能得到已加载字节。
- `SparkRenderer.update({ scene, camera })` 可以等待排序完成，适合把
  “首帧准备”纳入 entry gate。
- 官方允许使用 Three-compatible camera controls，也提供 SparkControls。

来源：

- [Spark repository and README](https://github.com/sparkjsdev/spark/)
- [Spark package manifest](https://github.com/sparkjsdev/spark/blob/main/package.json)
- [SplatMesh documentation](https://sparkjs.dev/docs/splat-mesh/)
- [Loading splats](https://github.com/sparkjsdev/spark/blob/main/docs/docs/loading-splats.md)
- [SparkRenderer documentation](https://sparkjs.dev/docs/spark-renderer/)
- [Controls documentation](https://sparkjs.dev/docs/controls/)
- [Official Next.js example](https://github.com/sparkjsdev/spark-react-nextjs)
- [Spark 2.0 announcement](https://www.worldlabs.ai/blog/spark-2.0)

### 风险事实

- Spark 是 renderer，不会把电影构图自动变成一个正确的 3DGS 世界。
- 官方仓库仍存在活跃的 bundle/WASM 与 streaming 生命周期问题，例如
  [bundle and tree-shaking issue #321](https://github.com/sparkjsdev/spark/issues/321)。
- 版本兼容声明不等于 Atlas 当前项目已经实际运行通过；本分支尚未安装或
  验证 Spark。

## Marble / World API 资产链

### 已确认

- Marble 可从文字、单图、多图、全景、视频或粗略 3D layout 生成世界。
- 生成世界可以导出 panorama、SPZ、PLY、mesh 或视频。
- 当前 API 输出可包含 `100k`、`500k`、`full_res` SPZ、collider mesh、
  panorama 和语义尺度信息。
- 当前导出规格记录的典型层级包括约 `500k` 的 low-resolution SPZ 与约
  `2M` splats 的 full export。
- 多图输入允许不同方向的重叠视图，但未拍到区域仍是模型推测，不是对真实
  空间的忠实恢复。
- Three/OpenGL 使用导出世界时需要处理坐标轴、metric scale 与 ground
  plane offset。

来源：

- [Marble documentation](https://docs.worldlabs.ai/)
- [World API quickstart and output](https://docs.worldlabs.ai/api)
- [Export specifications](https://docs.worldlabs.ai/marble/export/specs)
- [Rendering SPZ and scale metadata](https://docs.worldlabs.ai/api/rendering-spz)
- [Multi-image prompt guide](https://docs.worldlabs.ai/marble/create/prompt-guides/multi-image-prompt)
- [World API announcement](https://www.worldlabs.ai/blog/announcing-the-world-api)

## 已否决的推导

### “水晶球必须是实时 3DGS”

不成立。World Labs 当前水晶球本身就是全景纹理幻觉；Atlas 可以用更低成本
复现核心感受。

### “一张飞向星球的构图可以直接成为完整 Surface”

不成立。电影构图只描述一个镜头。隐藏区域、尺度与可拖动范围必须由多视角、
全景、视频或世界生成流程补足，并接受生成区域的不确定性。

### “下载到 100% 就可以转场”

不成立。下载、解码、GPU 初始化、排序和实际绘制是不同阶段。至少要等第一
个稳定画面已产生。

## 需要原型才能验证

- Spark 2.1.0 在当前 Next 16/Turbopack 构建中的真实包体与首载开销。
- 目标参考 PC 上，视频解码、模糊合成与 Spark 首帧同时发生时的帧稳定性。
- 100k → 500k 替换是否会出现几何跳变、颜色跳变或相机漂移。
- CSS mask/filter 是否足够稳定，还是必须使用独立 compositor shader。
- Marble 生成世界与当前六张构图在美术和空间连续性上的可控程度。
