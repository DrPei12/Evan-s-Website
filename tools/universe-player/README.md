# Universe

本项目沿用原太阳系入口。npm ci 后运行 npm run build，dist/index.html 可双击离线运行；浏览器需支持 WebGL 2。素材来源与许可保留在主站的双语 /third-party-notices 页面，场景不再显示操作说明弹窗。

## 飞行与导航
从地球晨昏线起飞，经过太阳系至银河。拖动或方向键环绕，滚轮、双指或 +/- 缩放。点选或从底部目录进入；空格暂停天体运动，Escape 返回上一级，Home 返回银河。系统偏好减少动态效果时初始静止，选择直接定位。深链示例：#galaxy、#M44、#core、#TRAPPIST-1/TRAPPIST-1%20e。银河上不叠加目标圆圈；命中测试与星光渲染独立。

底部彗星入口默认展示全部系统的彗星，并按恒星系统分组；选择后自动进入对应系统并跟随。太阳系、比邻星、TRAPPIST-1、AU Mic、巨蟹座 55、HR 8799 与 PDS 70 共包含 24 颗束缚轨道彗星，以及 3 颗沿开放双曲线飞掠的星际来客。点击来客的「飞掠」入口，从接近恒星开始观看；它们掠过后持续远离，不自动回绕。再次选择可重新观看。

同一系统的彗星使用共同的引力参数，具有不同的倾角、偏心率、速度、尘埃量与挥发活性。彗尾按粒子释放历史生成：尘埃保留释放时的运动并受引力与辐射压影响，离子尾受背向恒星的风带动；彗发和拖尾随恒星辐照增强，离开近日点后保留渐退的热响应。粒子位置从共享展示时钟计算，暂停时彗核与拖尾一起停止。轨道、粒子尺寸与时间均经过展示压缩，这些命名彗星群为程序设计，不是已观测彗星目录或实时星历。

## 空间
太阳位于距银心约 8.2 kpc 的太阳邻域。目标赤道坐标转入同一个银河坐标系。flight.js 在这个坐标系里插值相机焦点与对数距离；转入局部系统时只改变渲染原点与单位。星团中的已知宿主星与其行星系统共用同一目录坐标。不同层在同一视线重叠绘制，层级变化不重置相机。银河盘采用体积发射和尘埃消光；恒星群、年轻星群与核球另行绘制。银河旋臂与恒星采用独立于局部行星系统的展示时间倍率，以可观察的密度波与差速公转表现星流。镜头静止时全景维持 30 fps，后台页面停止绘制，暂停与减少动态效果设置同样控制银河运动。螺旋结构、太阳系内间距及天体半径为跨尺度展示模型。

## 内容与资料
- 太阳、八行星与十三颗卫星（含月球）：[JPL 近似轨道](https://ssd.jpl.nasa.gov/planets/approx_pos.html)；行星、太阳、月球、云图和土星环纹理取自 [Solar System Scope / INOVE](https://www.solarsystemscope.com/textures/)，[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)，已转为 WebP 并实时着色。其余十二颗卫星使用 [NASA/JPL Solar System Simulator](https://space.jpl.nasa.gov/tmaps/) 的观测底图。材质采样避开这些全景图的无效边缘像素，并在经度首尾窄带平滑衔接，避免球面出现黑色接缝；原图保留。火星两卫星使用不规则形状近似。泰坦的模拟色彩图叠加参照卡西尼观测的雾霾、极区与云带；木卫一和海卫一的底图缺测区，以及土卫一、二、四、五的低细节区域，由本地覆盖蒙版混合示意材质。太阳的光球变化和磁拱活动使用加速的展示时钟。
- 彗星活动与双尾表现参考 [NASA Comet Facts](https://science.nasa.gov/solar-system/comets/facts/) 与 [ESA Comets: An Overview](https://www.esa.int/Science_Exploration/Space_Science/Rosetta/Comets_An_overview)。粒子实现采用简化的引力、尘埃辐射压与径向恒星风，不是流体或等离子体数值模拟。
- exoplanets.json 是 [NASA Exoplanet Archive](https://exoplanetarchive.ipac.caltech.edu/) 的 PSCompPars 快照（2026-11-18）：27 个宿主系统、72 颗行星。轨道周期与偏心率取自记录；缺周期时按轨道半长轴估计。系外天体半径采用单独的展示尺度，表面和天气为艺术建模。
- neighbors.json 源自 David Nash / Astronexus [HYG v4.0](https://github.com/astronexus/HYG-Database/tree/main/hyg/CURRENT)，保留 21,440 颗具有距离估计的邻域恒星，提取、舍入赤经、赤纬、秒差距、绝对星等和色指数。该衍生数据使用 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)；其余银河盘采样星粒是统计模型。
- 八幅星云观测图：[ESA/Hubble](https://esahubble.org/copyright/)。各图原始页面与作者见 plates.json 、来源页及画布下方的署名；图像缩放、WebP 转码、亮度取样与深度重建，深度和内部局部亮源位置是空间示意。银河天球背景：[NASA SVS](https://svs.gsfc.nasa.gov/4851/)。
- 星团、致密天体、S2 与银心：内外层使用不同空间和时间比例。黑洞近景求解无自旋黑洞的光线路径，用于表现引力透镜与观测方向；[ESO 的 S2 轨道观测](https://www.eso.org/public/news/eso2006/)。
- Three.js 使用 MIT 许可证；全文嵌入离线页。make-field.py 由确定性随机种子生成臂、尘带和恒星形成区的辐射场。源包携带生成后的图与星表，构建无需运行 Python 或下载观测数据。

## 天体外观与渐进渲染

太阳系球面使用同一组授权贴图生成的 48 × 24 RGB565 底图，先同步上屏，再按可见尺寸或选择状态升级 WebP。高清下载最多同时进行两项。小尺寸卫星底图上的细小地貌、冰巨星增强的云带均为示意，已测绘的卫星表面继续使用原图。可用的半径、质量与平衡温度用于选择系外行星的示意外观；每颗行星的名字决定固定的局部纹理。选择行星时会检查邻近天体遮挡，手动环绕仍可查看夜面。

邻域星表沿用同一份 HYG 数据，构建时按原始精度无损压缩，浏览器在首帧之后分批生成星点。已解析的球面使用按屏幕直径选择的共享网格；非球形卫星保留原几何。重建底图使用 prepare-previews.py，播放器及内容哈希资源使用 npm run build。

### 近景贴图

地球白昼图和火星先显示原有 2048 × 1024 图。近景球面投影达到 560 个绘制像素且 GPU 支持 4096 像素纹理时，仅为当前目标加载 4096 × 2048 WebP；缩远至 440 像素以下或离开目标时释放近景 GPU 纹理。地球云层独立升级，泰坦继续使用 720 × 360 的 David Seal 大气底图与示意云层。渲染分辨率和素材加载独立调节。

close-maps 中两幅图基于 [Solar System Scope / INOVE](https://www.solarsystemscope.com/textures/) 的 8K Earth Day Map 与 Mars，按 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 使用。对应原件为 [8k_earth_daymap.jpg](https://www.solarsystemscope.com/textures/download/8k_earth_daymap.jpg) 和 [8k_mars.jpg](https://www.solarsystemscope.com/textures/download/8k_mars.jpg)。从[同名原件的固定公开副本](https://github.com/Tarasteed/SpaceObjects/tree/91ba50b4fe91f1fd7fdad49e86e08d18d6dd6636/public/textures)读取，分别以 Lanczos 缩小并转为 quality 88 的 WebP。两份 8192 × 4096 JPEG 的 SHA-256 为 88ab060b6e7d241cfc590c69f528fab2b3247b738d40124cb590999a6fe44abc 与 4cc52149924abc6ae507d63032f994e1d42a55cb82c09e002d1a567ff66c23ee。
