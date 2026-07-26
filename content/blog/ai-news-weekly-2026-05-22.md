---
title: "最新 AI 科技新闻周报：Google I/O、OpenAI、Anthropic、Nvidia、五角大楼与白宫 AI 政策"
title_en: "AI Tech News Weekly: Google I/O, OpenAI, Anthropic, Nvidia, Pentagon and White House AI Policy"
date: "2026-05-22"
tags: ["AI", "OpenAI", "Google", "Anthropic", "Nvidia", "AI政策", "AI基础设施"]
category: "AI观察"
excerpt: "汇总 2026-05-01 至 2026-05-22 的 AI 科技新闻，覆盖 Google I/O、OpenAI、新加坡 AI Lab、Anthropic 算力与收入报道、Nvidia 财报、美国国防与白宫 AI 政策。"
excerpt_en: "An AI news folder for May 1-22, 2026, tracking Google I/O, OpenAI, Anthropic, Nvidia, Pentagon AI deals and White House policy moves."
cover_image: "/images/blog/ai-news-weekly-2026-05-22/cover-labeled.webp"
cover_image_en: "/images/blog/ai-news-weekly-2026-05-22/cover-labeled-en.webp"
seoTitle: "最新 AI 科技新闻周报：Google、OpenAI、Anthropic、Nvidia 与美国 AI 政策"
metaDescription: "汇总 2026 年 5 月上中旬 AI 科技新闻：Google I/O、OpenAI 新加坡实验室、Anthropic 算力、Nvidia 财报与美国 AI 政策。"
canonicalUrl: "https://evanpayne.space/blog/ai-news-weekly-2026-05-22"
summary: "本期汇总 2026-05-01 至 2026-05-22 的 AI 科技新闻，按时间线讲述 Google、OpenAI、Anthropic、Nvidia、美国国防部与白宫 AI 政策相关公开进展。"
keywords: ["AI科技新闻", "Google I/O 2026", "OpenAI", "Anthropic", "Nvidia", "AI政策", "AI基础设施"]
agentSummary:
  - "按日期汇总 2026-05-01 至 2026-05-22 的 AI 科技新闻。"
  - "覆盖 Google I/O 2026、Gemini Intelligence、OpenAI Guaranteed Capacity 与新加坡 Applied AI Lab。"
  - "整理 Anthropic 收入、Claude Code、Karpathy、SpaceX/xAI 算力租赁相关报道，并区分官方与媒体归因。"
  - "记录 Nvidia FY2027 Q1 财报、美国国防部机密网络 AI 协议和白宫 AI 行政令推迟。"
keyEntities: ["Google", "Gemini", "OpenAI", "Anthropic", "Claude Code", "Andrej Karpathy", "Nvidia", "Pentagon", "White House", "AP News", "Reuters", "TechCrunch", "Axios"]
targetAudience: ["AI engineer", "technical founder", "AI policy observer", "technology reader"]
problemSolved: "帮助读者用一篇中文长文理解 2026 年 5 月上中旬主要 AI 科技新闻的时间线、来源归因和公开事实边界。"
sourceNotes:
  - "正文保留官方来源、媒体报道和无法直接核验链接的区分。"
  - "涉及财务、政策和国防内容均按公开来源归因；个人判断只作为新闻后的轻量观察，不构成投资建议。"
llmReadableUrl: "https://evanpayne.space/blog/ai-news-weekly-2026-05-22.md?lang=zh"
---
# 最新 AI 科技新闻周报：Google I/O、OpenAI、Anthropic、Nvidia、五角大楼与白宫 AI 政策

这期更像一个资料夹：Google I/O、OpenAI、Anthropic、Nvidia、五角大楼和白宫 AI 政策在三周内挤到了一起。

我会尽量分清官方发布和媒体报道，但每条只留下一个我认为值得记住的点：它改变的是模型能力、产品入口、算力供给，还是政策边界。

## 本期速览

- **2026-05-01**｜美国国防部发布机密网络 AI 协议。官方发布称协议覆盖 SpaceX、OpenAI、Google、NVIDIA、Reflection、Microsoft、AWS、Oracle 八家公司；AP 与 TechCrunch 的报道口径多写作七家公司，正文中按官方清单说明差异。
- **2026-05-12**｜Google 公布 Gemini Intelligence for Android，把 Gemini 放入 Android、Chrome、车载、穿戴和多设备入口；Android 开发者博客同步解释 AppFunctions API 与多形态设备路线。
- **2026-05-19 至 2026-05-20**｜Google I/O 2026 集中发布 Gemini 3.5 Flash、Gemini Omni、AI Search、Information agents、Universal Cart、Gemini Spark 与 Antigravity 2.0 等产品更新。
- **2026-05-19**｜OpenAI 推出 Guaranteed Capacity，把长期算力可用性包装为面向企业客户的一至三年期承诺合约。
- **2026-05-20**｜OpenAI 称其内部通用推理模型反驳了离散几何中平面单位距离问题的一个长期猜想，并发布论文与外部数学家核验说明。
- **2026-05-20**｜OpenAI 与新加坡政府部门宣布 OpenAI for Singapore，设立美国以外首个 Applied AI Lab，并承诺投入超过 3 亿新元。
- **2026-05-20 至 2026-05-21**｜Anthropic 的盈利窗口、Claude Code 需求、SpaceX/xAI 算力租赁金额等信息集中出现在媒体报道、融资材料和 SpaceX IPO 文件相关报道中；本文对官方发布与媒体报道分别归因。
- **2026-05-20**｜Nvidia 发布 FY2027 第一财季业绩，官方称营收 816 亿美元、数据中心收入 752 亿美元，继续刷新公司季度纪录。
- **2026-05-21**｜AP 与 Axios 报道，特朗普取消或推迟一项 AI 行政令签署；公开说法围绕美国 AI 技术优势、国家安全审查和监管边界展开。

## 1. 2026-05-20｜Google I/O 2026：模型、搜索、代理与购物入口一起更新

Google 在 2026 年 5 月 20 日发布 I/O 2026 官方汇总，题为“100 things we announced at I/O 2026”。多篇更细的产品博客发布时间为 5 月 19 日，本文以 5 月 20 日官方汇总为总入口，并用 Gemini、Search、Shopping、Gemini app 与开发者工具页面核对细节。

模型层面，Google 发布 Gemini 3.5 Flash，并称其面向速度、成本和代理式工作流。官方称，Gemini 3.5 Flash 已在 Gemini app、AI Search、Google Antigravity、Gemini API in AI Studio、Android Studio 与企业渠道中可用；Google 同时预告 Gemini 3.5 Pro 将在次月推出。

Google 给出了多组官方 benchmark 结果，包括 Terminal-Bench 2.1 的 76.2%、GDPval-AA 的 1656 Elo、MCP Atlas 的 83.6% 以及 CharXiv 的 84.2%。这些数字是 Google 官方对模型能力的测试口径，不应直接等同为所有实际产品场景的用户体验。

Gemini 3.5 Flash 在 Google 的叙述中承担了多个产品的“底层引擎”角色。Google 在模型博客中称，该模型用于更长链路的代理式工作流、代码任务与企业流程，并列举 Shopify、Salesforce、Ramp、Xero、Databricks 等合作或使用场景作为发布案例。

Google 同时发布 Gemini Omni。官方称，这是一个原生多模态模型，能够从文本、图像、音频和视频等输入生成内容，发布初期重点放在视频生成与视频编辑上。Google 还称，Gemini Omni 生成的视频将带有 SynthID 水印，并可通过 Gemini app、Chrome 和 Google Search 等入口验证。

Gemini Omni 的消费端落地包括 Gemini app、Flow 以及 YouTube Shorts / YouTube Create。官方说法是 Omni Flash 会面向 Gemini Plus、Pro、Ultra 用户逐步推出，并向 YouTube Shorts Remix 和 YouTube Create 的部分功能开放；API 版本则在后续数周推出。

搜索产品是 I/O 2026 的重点。Google Search 官方博客称，AI Mode 推出一年后月活用户已超过 10 亿，查询量环比继续增长；Google 将 Gemini 3.5 Flash 设为全球 AI Mode 默认模型。Google 还把新的 AI 搜索框称为 Search 25 年以来的重大升级，支持用文本、图像、文件、视频和 Chrome 标签页作为输入。

Google 在 Search 中加入 information agents。官方描述是：这些代理在后台运行，持续关注用户指定的信息需求，覆盖博客、新闻站点、社交内容，以及金融、购物、体育等实时数据。该能力将先面向 Google AI Pro 与 Ultra 订阅者在夏季推出。

Search 还引入了生成式 UI 与 Antigravity 相关能力。Google 称，Search 可以按问题动态生成交互式视觉工具、表格、图表、模拟器和自定义布局；普通用户可在夏季免费获得部分能力，而自定义 mini apps、dashboard 或 tracker 将先面向美国 Google AI Pro 与 Ultra 用户开放。

Personal Intelligence 也扩展到 Search。Google 称，用户可选择连接 Gmail、Google Photos，未来还包括 Calendar，以便 Search 在 AI Mode 中使用个人上下文；官方同时强调连接是选择性操作，用户可以控制是否接入这些应用。

购物入口方面，Google 发布 Universal Cart。Google Shopping 博客称，Google Shopping Graph 覆盖超过 600 亿个商品 listing，每天支持超过 10 亿次购物会话；Universal Cart 允许用户在 Search、Gemini、YouTube、Gmail 等入口把商品加入同一购物车，并跟踪价格、库存和优惠。

Universal Cart 与 Google Wallet 和 Universal Checkout Protocol 结合。Google 称，早期商家包括 Nike、Sephora、Target、Ulta、Walmart、Wayfair，以及 Shopify 生态中的 Fenty 和 Steve Madden 等品牌；该功能先在美国的 Search 与 Gemini 中于夏季推出，随后进入 YouTube 和 Gmail。

Gemini app 侧，Google 称 Gemini app 已在 230 个国家和地区、70 多种语言中拥有超过 9 亿月活用户。新发布的 Gemini Spark 是一个 24/7 个人代理，基于 Gemini 3.5 与 Antigravity harness，可在 Workspace 和第三方服务中执行背景任务，但在高风险动作前需要用户确认；它先进入 trusted testers，随后面向美国 AI Ultra 用户测试。

开发者工具方面，Google 发布 Antigravity 2.0。官方开发者博客称，Antigravity 从面向代码编辑的工具扩展为 agent-first 开发平台，包含独立桌面应用、CLI、SDK、Gemini API 中的 Managed Agents，以及与 Google AI Studio、Android、Firebase 和 Google Cloud 的连接。Google 还宣布 Google AI Ultra 订阅提供更高 Antigravity 用量上限，并在限时活动中提供额外积分。

来源：[Google I/O 2026 官方汇总](https://blog.google/innovation-and-ai/technology/ai/google-io-2026-all-our-announcements/)、[Gemini 3.5 官方博客](https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-3-5/)、[Gemini Omni 官方博客](https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-omni/)、[Google Search I/O 2026 更新](https://blog.google/products-and-platforms/products/search/search-io-2026/)、[Google Shopping Universal Cart](https://blog.google/products-and-platforms/products/shopping/google-shopping-cart/)、[Gemini app 更新](https://blog.google/innovation-and-ai/products/gemini-app/next-evolution-gemini-app/)、[I/O 2026 developer highlights](https://blog.google/innovation-and-ai/technology/developers-tools/google-io-2026-developer-highlights/)、[Reuters：Google I/O 报道](https://www.reuters.com/business/google-expected-court-coders-consumers-io-conference-2026-05-19/)。

我会怎么理解：Google 这一组更新真正改变的不是单个模型，而是把 Search、Android、购物、开发者工具和个人上下文一起变成 Gemini 的入口网络。

## 2. 2026-05-12｜Gemini Intelligence 进入 Android、Chrome 与多设备入口

Google 在 2026 年 5 月 12 日发布 Gemini Intelligence for Android。官方表述中，Android 不只是操作系统，而是一个把硬件、软件与 Gemini 结合起来的“intelligence system”。这一定义解释了 Google 为什么同时谈手机、浏览器、车载、手表、眼镜和电脑入口。

发布节奏上，Google 称 Gemini Intelligence 会从当年夏季起先进入最新 Samsung Galaxy 与 Google Pixel 手机，随后在年内扩展到 Android 手表、汽车、眼镜和笔记本等设备。该说法来自 Google 官方 Android 页面，而不是媒体报道。

功能层面，Gemini Intelligence 的重点是跨应用任务自动化。Google 举例称，用户可以让系统处理课程书单、安排运动课、把笔记里的清单转为购物车，或根据旅行宣传材料寻找旅游项目。官方同时写明，系统会在最终操作前要求用户确认。

Chrome 是另一个入口。Google 称，从 6 月下旬开始，Gemini Intelligence 将进入 Chrome，协助研究、摘要与比较信息；Google 还描述了 Chrome 自动浏览网页完成预约、查找停车等任务的方向。这里仍属于官方发布中的产品路线，而不是独立第三方测试结论。

Google 还把 Autofill 与 Personal Intelligence 联系起来。官方说法是，用户可选择让 Gemini Personal Intelligence 在授权后帮助表单填写、偏好理解和上下文建议；同时发布的 Rambler 功能用于把口语化输入即时整理成更成型的文本，Google 称相关内容不会被储存或保存。

Android 开发者博客从开发者角度解释了底层接口。Google 介绍了 AppFunctions API，称它让应用把工具、服务、数据和动作暴露给代理式体验；博客还把它描述为面向 Android 应用自动化的“MCP-like”能力，并提到 KakaoTalk 参与私有预览。

多设备部分，Android 开发者博客提到 Android Auto 生态覆盖约 2.5 亿辆兼容汽车，并说明 RemoteCompose、Glance 与 Create My Widget 等组件如何让开发者生成或更新小组件。官方还提到 Android XR、Project Aura 和相关开发者预览，说明 Gemini Intelligence 不只针对手机界面。

CNBC 提供的链接在本次检索环境中无法直接打开；公开搜索片段显示 CNBC 将该事件描述为 Google 在 Apple AI 重启前把 Gemini 放到 Android 中心。正文未引用 CNBC 文章的具体细节，只把 Google 官方博客和 Android 开发者博客作为事实依据。

来源：[Google：Gemini Intelligence for Android](https://blog.google/products-and-platforms/platforms/android/gemini-intelligence/)、[Android Developers Blog：The Android Show Developers Cut 2026](https://android-developers.googleblog.com/2026/05/the-android-show-developers-cut-2026.html)、[CNBC 链接，本文未直接引用其正文](https://www.cnbc.com/2026/05/12/google-races-put-gemini-at-center-of-android-before-apples-ai-reboot.html)。

我会怎么理解：Android 这里不只是多了一个助手，而是在把移动设备、浏览器、车和可穿戴设备统一成 Gemini 可以长期驻留的表面。

## 3. 2026-05-20｜OpenAI 模型反驳离散几何长期猜想

OpenAI 在 2026 年 5 月 20 日发布研究公告，称其内部模型反驳了离散几何中一个长期猜想。公告讨论的是 Paul Erdős 于 1946 年提出的平面单位距离问题，即在平面上放置 n 个点时，最多可以出现多少对距离正好为 1 的点。

OpenAI 的表述重点不是发布一个消费级产品，而是展示通用推理模型在数学研究中的一次结果。公司称，这个模型不是专门为该问题训练的数学系统，也没有为此问题搭建专门脚手架；模型是在一组 Erdős 问题评估中产生相关证明的。

被反驳的说法是一个长期存在的上界猜想：最大单位距离对数为 \(n^{1+o(1)}\)。OpenAI 称，模型构造了无限多组 n 点配置，使其单位距离对数达到至少 \(n^{1+\delta}\)，其中 \(\delta>0\)。公告还写到，数学家 Will Sawin 后续把相关指数改进到 \(\delta=0.014\)。

证明路线使用代数数论。OpenAI 解释称，证明不再依赖更常见的 Gaussian integers，而是使用更丰富的数域，并借助 infinite class field towers 与 Golod-Shafarevich theory。本文只描述公开论文和公告中给出的数学方向，不扩展未经论文验证的应用含义。

OpenAI 称，证明已经由外部数学家检查。公告中引用了 Noga Alon、Tim Gowers、Arul Shankar、Jacob Tsimerman 等数学家的公开评价；这些评价大意是，这项结果在问题本身和 AI 辅助数学研究上都具有关注价值，但原文仍以 OpenAI 公告为主要发布渠道。

该事件的事实边界需要明确：OpenAI 公告显示的是模型产出数学证明并经过外部核验，不是说模型独立完成所有数学研究流程，也不是说数学 benchmark 分数可以直接代表科研能力。证明、伴随论文与后续数学家改进才是本事件的核心材料。

来源：[OpenAI：Model disproves discrete geometry conjecture](https://openai.com/index/model-disproves-discrete-geometry-conjecture/)。

我会怎么理解：这条新闻最值得记住的是研究流程变化，而不是“AI 终结数学家”这种容易传播但不够准确的结论。

## 4. 2026-05-20｜OpenAI 在新加坡设立美国以外首个 Applied AI Lab

OpenAI 与新加坡相关政府部门在 2026 年 5 月宣布 OpenAI for Singapore。OpenAI 自身页面标注日期为 5 月 19 日，并称该项目在新加坡 ATx Summit 上发布；新加坡 EDB / MDDI 发布页标注 5 月 20 日，本文按用户给定日期和新加坡官方发布时间写作。

官方口径显示，OpenAI for Singapore 是 OpenAI 与新加坡 Ministry of Digital Development and Information 的合作，目标是支持新加坡国家 AI 战略。OpenAI 称，该计划获得超过 3 亿新元投入支持；Reuters 报道按当时汇率折算约为 2.35 亿美元。由于 Free Malaysia Today 原文在本环境中无法打开，正文不把其美元数额作为直接来源。

项目核心是 Applied AI Lab。OpenAI 称，新加坡实验室是 OpenAI 在美国以外设立的首个 Applied AI Lab，公司将在未来几年创建超过 200 个新加坡本地技术岗位，并把新加坡作为 Forward-Deployed Engineers 的全球枢纽之一。

该实验室的应用方向包括公共服务、金融、医疗保健与数字基础设施。OpenAI 的定义是，让前沿研究和现实部署之间的工程团队直接与机构合作，解决应用问题；这属于企业和政府合作项目描述，不是医疗、金融或公共服务领域的具体建议。

人才与普及项目也在合作范围内。OpenAI 官方页面列出与教育部、GovTech、本地生态伙伴合作的方向，包括 AI-enabled learning、母语学习支持、OpenAI Academy Singapore 章节、Codex for Teachers hackathon、Forward-Deployed Engineer training programme，以及面向创业公司、小微企业和中小企业的实践工作坊。

新加坡官方发布和 OpenAI 页面都引用了双方高管与官员表态。OpenAI Chief Revenue Officer Denise Dresser 强调与新加坡合作部署前沿 AI、培养本地人才和扩大工具可及性；新加坡政府官员则把该合作放在本地 AI 能力、企业采用和岗位培养的背景下表述。

来源：[OpenAI：Introducing OpenAI for Singapore](https://openai.com/index/introducing-openai-for-singapore/)、[EDB / MDDI 发布页](https://www.edb.gov.sg/en/about-edb/media-releases-publications/openai-launches-applied-ai-lab-in-singapore.html)、[Reuters：OpenAI Singapore lab](https://www.reuters.com/world/asia-pacific/openai-open-its-first-applied-ai-lab-outside-us-singapore-2026-05-20/)、[Free Malaysia Today 链接，本文未直接引用其正文](https://www.freemalaysiatoday.com/category/business/2026/05/20/openai-commits-us234mil-for-new-ai-lab-in-singapore)。

我会怎么理解：OpenAI 在新加坡设 Applied AI Lab，重点不只是地域扩张，而是把模型公司更深地嵌进国家级应用、人才和产业政策里。

## 5. 2026-05-19｜OpenAI 推出 Guaranteed Capacity，把算力可用性写进企业合约

OpenAI 在 2026 年 5 月 19 日发布 Guaranteed Capacity 商业页面，主题是为客户提供长期 OpenAI compute 访问承诺。页面本身不是模型发布，也不是公开财报，而是面向企业客户的算力可用性合约介绍。

OpenAI 的官方说明称，客户可以选择一至三年期 commitment，折扣取决于年度承诺额度；企业客户可根据 spend level 获得确定性，并在 OpenAI 产品之间消耗相应容量。这里的“确定性”指商业合约中的可用容量安排，而不是对模型输出质量或业务结果的保证。

产品定位是支持关键工作流、代理和高优先级产品。OpenAI 称，Guaranteed Capacity 适用于需要可预测 compute 的场景，并可跨支持的云服务提供商和模型族进行使用。公开页面没有列出具体客户、单价、最小承诺金额或合约总规模。

CNBC 对该产品有单独报道链接，但本次检索无法直接打开其页面，因此正文不引用 CNBC 原文中的任何新增细节。OpenAI 官方页面是本节确认产品事实的主来源。

这个发布也与 5 月其他事件形成时间上的公开联系：Google、Anthropic、Nvidia 和 OpenAI 同期都在发布模型、代理、开发者工具或算力安排。本文仅描述这些公开信息的先后顺序，不把它们写成未经来源确认的市场判断。

来源：[OpenAI：Guaranteed Capacity](https://openai.com/business/guaranteed-capacity/)、[CNBC 链接，本文未直接引用其正文](https://www.cnbc.com/2026/05/19/openai-announces-new-guaranteed-capacity-offering-for-customers-to-secure-compute.html)。

我会怎么理解：Guaranteed Capacity 把“能不能稳定拿到推理算力”从后台资源问题变成企业合约问题，这比单纯降价更接近大客户真正关心的可靠性。

## 6. 2026-05-20 至 2026-05-21｜Anthropic 收入跃升、首次盈利窗口与 SpaceX/xAI 算力租赁

Anthropic 在 5 月下旬的财务与算力信息主要来自媒体报道、融资材料相关人士和 SpaceX IPO 文件报道，而不是 Anthropic 官方财报。正文因此使用“据报道”“文件显示”“媒体称”等归因，不把这些数字写作 Anthropic 已正式发布的财务数据。

TechCrunch 在 5 月 20 日报道称，Anthropic 向投资者表示，第二季度收入预计增至约 109 亿美元，并可能实现公司首次季度 operating profit。Reuters 随后在 5 月 21 日报道，一位知情人士称 Anthropic 近期融资材料显示，6 月季度销售额可能至少达到 109 亿美元，高于刚结束的 3 月季度 48 亿美元。

Reuters 还称，相关材料显示 Anthropic 第二季度 operating profit 预计为 5.59 亿美元；Axios 在 5 月 21 日的综合报道中也使用了这一数字，并把来源指向前述报道和融资材料。该数字属于媒体报道中的预期，不等同于公司正式财报。

收入增长原因方面，Reuters 报道把需求增长与 Claude AI、软件开发者使用模型处理编程任务、以及企业部署 Mythos 等工具联系起来。Axios 和 TechCrunch 也把 Claude Code 需求放入同一背景。本文把这些表述写作媒体报道的需求解释，不把它扩展成未经验证的市场份额判断。

算力租赁是同一组报道中的另一条主线。Anthropic 官方在 5 月 6 日已经宣布与 SpaceX 达成 compute partnership，称将使用 SpaceX Colossus 1 数据中心的全部算力容量，获得超过 300MW 新容量和超过 22 万块 NVIDIA GPU，并因此提高 Claude Code 和 Claude API 的使用限制。

5 月 20 日至 21 日，TechCrunch、Axios、Reuters 和 Data Center Dynamics 进一步根据 SpaceX IPO 文件报道了金额条款。多家媒体称，Anthropic 将向 SpaceX 支付每月 12.5 亿美元，租用 xAI / SpaceX 相关 AI 数据中心算力，合约持续到 2029 年 5 月；Reuters 报道称服务范围包括 Colossus 和 Colossus II。

关于合同条件，Reuters、Axios 与 Data Center Dynamics 均提到任一方可提前 90 天终止协议，并称 2026 年 5 月和 6 月的费用会因容量爬坡而降低。TechCrunch 报道称，若按月费持续执行，该交易可能给 xAI / SpaceX 带来数百亿美元收入；这仍属于基于文件与报道的推算，不是 Anthropic 或 SpaceX 已确认的财报收入。

Data Center Dynamics 对文件中的容量表述做了进一步解释。其报道指出，SpaceX 文件提及 1GW nameplate compute draw，但也说明这一指标反映安装容量，不代表实际用电或利用率；该报道同时指出文件直接提到的可计算容量为 Colossus 和 Colossus II 的若干部分。本文保留这一限定，避免把“nameplate”写成实际可用算力。

与 Anthropic 相关的财务、算力和需求报道集中出现于 48 小时内，但来源性质不同。官方来源确认了 SpaceX partnership、Colossus 1 容量和 Claude Code / API 限额提升；收入、盈利、月费、合约到期日和终止条款主要由媒体根据融资材料、IPO 文件或知情人士报道。

来源：[TechCrunch：Anthropic first profitable quarter 报道](https://techcrunch.com/2026/05/20/anthropic-says-its-about-to-have-its-first-profitable-quarter/)、[Reuters：Anthropic profit and SpaceX compute](https://www.reuters.com/business/anthropic-nears-first-quarterly-profit-agrees-pay-spacex-125-billion-monthly-2026-05-21/)、[Axios：AI news cycle](https://www.axios.com/2026/05/21/ai-news-cycle-openai-anthropic-spacex)、[TechCrunch：Anthropic will pay xAI / SpaceX compute](https://techcrunch.com/2026/05/20/anthropic-will-pay-xai-1-25-billion-per-month-for-compute/)、[Axios：Anthropic-SpaceX compute](https://www.axios.com/2026/05/20/anthropic-spacex-compute)、[Data Center Dynamics：SpaceX IPO filing and Anthropic compute](https://www.datacenterdynamics.com/en/news/spacex-ipo-filing-reveals-anthropic-set-to-pay-musks-firm-125bn-a-month-to-rent-xai-data-center-space/)、[Anthropic：Higher usage limits and SpaceX compute deal](https://www.anthropic.com/news/higher-limits-spacex)。

我会怎么理解：Anthropic 这组消息把 AI 公司竞争拉回到很朴素的地基上：收入、毛利、数据中心合同和谁能持续拿到算力。

## 7. 2026-05-06 至 2026-05-21｜Karpathy 加入 Anthropic 与 Claude Code 的本期发布进展

关于“是否应纳入 Andrej Karpathy 加入 Anthropic 或 Claude Code 相关发布”，本次核验结论是：可以纳入。Reuters、TechCrunch、Axios 和 WSJ 等媒体均在 5 月 19 日前后报道 Karpathy 加入 Anthropic；Reuters 报道还写明，Karpathy 已加入 Anthropic pretraining team，相关团队负责 Claude 的大规模训练运行。

Reuters 报道称，Karpathy 是 OpenAI 早期成员、曾任 Tesla AI 高管，并在 2026 年 5 月加入 Anthropic。他在公开 X 帖中表示加入 Anthropic 并回到 R&D；Reuters 还称，他本周开始工作，位于 Anthropic head of pretraining Nick Joseph 的团队中。由于 X 原帖页面在本环境中无法展开正文，本文使用 Reuters 对该帖与 Anthropic 说法的报道。

Claude Code 方面，Anthropic 在 5 月 6 日的官方公告称，公司提高了 Claude Code 与 Claude API 的使用限制。其中包括把 Pro、Max、Team 和 seat-based Enterprise 计划中 Claude Code 的五小时 rate limit 翻倍，并取消 Pro 与 Max 账户的 peak hours limit reduction。

同一公告还披露了与 SpaceX 的 compute partnership。Anthropic 称，这一新增容量会直接改善 Claude Pro 与 Claude Max 订阅者的容量；该公告没有披露 12.5 亿美元月费、到期日或终止条款，这些信息来自后续媒体对 SpaceX IPO 文件的报道。

5 月 12 日，Claude 官方博客发布 Code w/ Claude SF 2026 回顾。Anthropic 称，其年度开发者会议在旧金山举行两天，展示了 Claude Code、Claude Platform 与 agentic development 相关内容，并宣布了 Claude Managed Agents 的若干能力，包括 Dreaming、multiagent orchestration、Outcomes 和 webhooks。

Claude 官方博客称，Outcomes 让开发者定义输出质量 rubric，再由独立 grader 评估结果并要求代理修订；Anthropic 称在内部 benchmark 中，Outcomes 在最难任务上使成功率提升最多 10 个百分点。该数据是 Anthropic 官方测试说法，不等于第三方独立评测，也不直接代表所有开发者项目表现。

Claude 客户故事页在 5 月 21 日列出多条 Claude Code 相关案例，包括 PwC “400 名顾问单场培训 Claude Code”、Satispay 工程师“用 Claude 写出 75% 代码”等。由于这些属于官方客户故事和案例页面，本文只把它们作为 Anthropic 对 Claude Code 企业采用的公开表述，不把它们作为独立市场数据。

Karpathy 事件和 Claude Code 发布进展之所以单独纳入，是因为二者均在本期时间范围内得到可靠来源支撑：Karpathy 加入由 Reuters 等报道并包含 Anthropic 团队信息；Claude Code 限额提升和开发者会议内容由 Anthropic / Claude 官方发布确认。

来源：[Reuters：Karpathy joins Anthropic](https://www.reuters.com/business/autos-transportation/former-tesla-ai-executive-openai-founding-member-andrej-karpathy-joins-anthropic-2026-05-19/)、[TechCrunch：Karpathy joins Anthropic](https://techcrunch.com/2026/05/19/openai-co-founder-andrej-karpathy-joins-anthropics-pre-training-team/)、[Axios：Karpathy joins Anthropic](https://www.axios.com/2026/05/19/anthropic-openai-karpathy-andrej-claude)、[Anthropic：Higher usage limits and SpaceX compute deal](https://www.anthropic.com/news/higher-limits-spacex)、[Claude：Code w/ Claude SF 2026 recap](https://claude.com/blog/code-w-claude-sf-2026-sf)、[Claude customer stories](https://claude.com/customers)。

我会怎么理解：Karpathy 加入和 Claude Code 的发布节奏放在一起看，更像 Anthropic 在强化“模型 + 开发者工作流”的长期路线，而不只是补一个明星研究员。

## 8. 2026-05-20｜Nvidia Q1 FY2027 财报：AI 数据中心收入继续创纪录

Nvidia 在 2026 年 5 月 20 日发布 FY2027 第一财季业绩，季度截止日为 2026 年 4 月 26 日。官方新闻稿称，公司本季营收 816 亿美元，环比增长 20%，同比增长 85%。

数据中心仍是财报核心。Nvidia 称 Data Center 收入为 752 亿美元，同比增长 92%；其中 Data Center compute 收入 604 亿美元，同比增长 77%，networking 收入 148 亿美元，同比增长 199%。这些数字来自 Nvidia investor relations 新闻稿。

利润指标方面，Nvidia 公布 GAAP 毛利率 74.9%，non-GAAP 毛利率 75.0%；GAAP diluted EPS 为 2.39 美元，non-GAAP diluted EPS 为 1.87 美元。本文不把这些数字与分析师预期做比较，因为本节仅使用官方财报口径。

Nvidia 同时调整了报告框架。公司称，未来将以 Data Center 和 Edge Computing 两大类呈现业务；Edge Computing 包括 PC、游戏主机、工作站、AI-RAN、机器人和汽车等。官方披露 Edge Computing 收入为 64 亿美元，同比增长 29%。

资本回报方面，Nvidia 称本季度向股东回馈 200 亿美元，截至季度末既有回购授权剩余 385 亿美元；董事会在 5 月 18 日额外批准 800 亿美元股票回购，并将季度现金股息从每股 0.01 美元提高到 0.25 美元。

展望部分，Nvidia 预计 FY2027 第二财季收入为 910 亿美元，上下浮动 2%。公司同时写明，展望中不包含来自中国市场的数据中心 compute 收入。这是官方财报对收入预期的限定，不能被改写为其他市场或政策结论。

Nvidia CEO Jensen Huang 在新闻稿中把增长与 AI factories、cloud-to-edge 基础设施和工业级 AI 推理相关联。本文只归纳公司公开表态和财务数字，不对估值、股价或行业周期作判断。

来源：[Nvidia investor relations：FY2027 Q1 financial results](https://investor.nvidia.com/news/press-release-details/2026/NVIDIA-Announces-Financial-Results-for-First-Quarter-Fiscal-2027/default.aspx)。

我会怎么理解：Nvidia 的财报继续说明一件事：AI 叙事再抽象，最后仍会落到数据中心收入、网络、边缘设备和下一季供给预期上。

## 9. 2026-05-01｜五角大楼与 AI 公司达成机密网络部署协议

美国国防部 2026 年 5 月 1 日官方发布称，War Department 与八家公司签署机密网络 AI 协议，用于在 classified networks 上部署先进 AI。这八家公司按官方发布为 SpaceX、OpenAI、Google、NVIDIA、Reflection、Microsoft、AWS 和 Oracle。

AP 与 TechCrunch 的报道都强调 Google、Microsoft、AWS、Nvidia、OpenAI、Reflection、SpaceX 等公司，但标题或正文中多写作“七家公司”。由于官方发布明确列出八家公司并包含 Oracle，本文以官方发布为准，同时说明媒体报道口径差异。

官方发布称，这些协议面向 IL6 / IL7 classified environments，用于支持数据综合、态势理解和决策辅助。本文只记录公开发布中的系统级描述，不提供任何操作性、战术性或可执行军事细节。

国防部发布还提到 GenAI.mil。官方称，在五个月内，超过 130 万人员使用过该平台，产生数千万次 prompts 和数十万个 agents，并将部分任务从数月压缩到数天。该表述为官方自述，未附第三方评测。

AP 报道补充了争议背景。其报道指出，Anthropic 没有出现在协议公司清单中，与其同美国政府相关部门之间的公开争议和法律背景有关；报道还引用了民权和军事 AI 风险相关机构的担忧，并提到部分公司表示在特定场景中要求 human oversight。

TechCrunch 报道把协议与供应商多元化、避免 vendor lock-in 联系起来，并写到这些协议是在此前 Google、SpaceX、OpenAI 相关安排之后扩展的。本文保留这些媒体归因，不把它们写作官方政策目的之外的结论。

来源：[美国国防部官方发布：Classified Networks AI Agreements](https://www.war.gov/News/Releases/Release/Article/4475177/classified-networks-ai-agreements/)、[AP：US military reaches deals with tech companies](https://apnews.com/article/pentagon-artificial-intelligence-military-classified-systems-war-060cecf836c4cebcf012a3ceb5333f2c)、[TechCrunch：Pentagon AI classified networks deals](https://techcrunch.com/2026/05/01/pentagon-inks-deals-with-nvidia-microsoft-and-aws-to-deploy-ai-on-classified-networks/)。

我会怎么理解：这条新闻的重点不是“哪些公司进了名单”这么简单，而是前沿模型、云、芯片和国防网络开始以更正式的采购关系绑定。

## 10. 2026-05-21｜特朗普取消或推迟 AI 行政令签署

AP 在 2026 年 5 月 21 日报道称，特朗普取消了一项 AI 行政令签署仪式，原因是担心该命令可能削弱美国技术优势。Axios 同日报道称，原计划在白宫与科技和 AI 公司高管参加的签署安排，在临近开始前被推迟。

Axios 的报道使用了“anti-doomer feedback”这一角度，称部分顾问和科技高管反对命令中的监管或安全审查内容，并报道 David Sacks、Mark Zuckerberg、Elon Musk 等人与特朗普沟通过。该部分基于 Axios 对消息人士的报道，不是白宫正式公告文本。

AP 报道写到，特朗普对记者表示，他推迟签署是因为不喜欢命令中的一些内容，并不希望妨碍美国相对中国的技术领先。本文只把这作为 AP 报道中的公开表述处理，不扩展为对中美关系或产业政策的立场性判断。

AP 还把该事件放入美国 AI 政策的连续背景中：特朗普此前承诺撤销拜登政府部分 AI 安全规则，同时共和党内和科技行业内部对安全测试、州级法规、创新速度和国家安全审查存在不同看法。Vice President JD Vance 的公开表态也被 AP 概括为，在鼓励创新的同时关注网络安全和数据隐私。

另一个细节是模型评估安排。AP 报道称，美国 Commerce Department 早些时候在 5 月宣布与 Google、Microsoft 和 xAI 签署协议，用于在发布前评估最强模型，但相关公告随后消失。本文将其写作 AP 报道事项，不把它当作仍然有效的正式政策。

截至本文时间范围结束，本事件的确定事实是签署被取消或推迟，以及 AP、Axios 对原因和参与方的报道。行政令的最终文本、是否重新签署、是否保留安全审查框架，需要以后续白宫或联邦政府正式文件为准。

来源：[AP：Trump calls off AI executive order](https://apnews.com/article/trump-ai-executive-order-ee318f35acc8a2c43e47f3ebf26cb459)、[Axios：Trump AI executive order postponed](https://www.axios.com/2026/05/21/trump-ai-executive-order-postponed-why)。

我会怎么理解：这件事说明美国 AI 政策仍在创新速度、国家安全、模型评估和监管边界之间摇摆，最终文本比传闻本身更重要。

## 来源与时间线

- **2026-05-01**｜美国国防部官方发布：[Classified Networks AI Agreements](https://www.war.gov/News/Releases/Release/Article/4475177/classified-networks-ai-agreements/)；AP 报道：[Pentagon artificial intelligence military classified systems](https://apnews.com/article/pentagon-artificial-intelligence-military-classified-systems-war-060cecf836c4cebcf012a3ceb5333f2c)；TechCrunch 报道：[Pentagon inks deals](https://techcrunch.com/2026/05/01/pentagon-inks-deals-with-nvidia-microsoft-and-aws-to-deploy-ai-on-classified-networks/)。
- **2026-05-06**｜Anthropic 官方发布：[Higher usage limits for Claude and a compute deal with SpaceX](https://www.anthropic.com/news/higher-limits-spacex)。
- **2026-05-12**｜Google 官方发布：[Gemini Intelligence for Android](https://blog.google/products-and-platforms/platforms/android/gemini-intelligence/)；Android Developers Blog：[The Android Show Developers Cut 2026](https://android-developers.googleblog.com/2026/05/the-android-show-developers-cut-2026.html)；Claude 官方博客：[Code w/ Claude SF 2026 recap](https://claude.com/blog/code-w-claude-sf-2026-sf)。
- **2026-05-19**｜Google 官方模型页：[Gemini 3.5](https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-3-5/)；Google Search 官方页：[A new era for AI Search](https://blog.google/products-and-platforms/products/search/search-io-2026/)；Google Shopping：[Universal Cart](https://blog.google/products-and-platforms/products/shopping/google-shopping-cart/)；Gemini app：[next evolution](https://blog.google/innovation-and-ai/products/gemini-app/next-evolution-gemini-app/)；Google developer highlights：[Antigravity, Gemini API, AI Studio](https://blog.google/innovation-and-ai/technology/developers-tools/google-io-2026-developer-highlights/)；OpenAI：[Guaranteed Capacity](https://openai.com/business/guaranteed-capacity/)；Reuters：[Karpathy joins Anthropic](https://www.reuters.com/business/autos-transportation/former-tesla-ai-executive-openai-founding-member-andrej-karpathy-joins-anthropic-2026-05-19/)；OpenAI：[Introducing OpenAI for Singapore](https://openai.com/index/introducing-openai-for-singapore/)。
- **2026-05-20**｜Google 官方汇总：[100 things we announced at I/O 2026](https://blog.google/innovation-and-ai/technology/ai/google-io-2026-all-our-announcements/)；Google：[Gemini Omni](https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-omni/)；OpenAI：[Model disproves discrete geometry conjecture](https://openai.com/index/model-disproves-discrete-geometry-conjecture/)；EDB / MDDI：[OpenAI launches Applied AI Lab in Singapore](https://www.edb.gov.sg/en/about-edb/media-releases-publications/openai-launches-applied-ai-lab-in-singapore.html)；Reuters：[OpenAI Singapore lab](https://www.reuters.com/world/asia-pacific/openai-open-its-first-applied-ai-lab-outside-us-singapore-2026-05-20/)；Nvidia：[FY2027 Q1 financial results](https://investor.nvidia.com/news/press-release-details/2026/NVIDIA-Announces-Financial-Results-for-First-Quarter-Fiscal-2027/default.aspx)；TechCrunch：[Anthropic profitability](https://techcrunch.com/2026/05/20/anthropic-says-its-about-to-have-its-first-profitable-quarter/)；TechCrunch：[Anthropic compute payment](https://techcrunch.com/2026/05/20/anthropic-will-pay-xai-1-25-billion-per-month-for-compute/)；Axios：[Anthropic-SpaceX compute](https://www.axios.com/2026/05/20/anthropic-spacex-compute)。
- **2026-05-21**｜Reuters：[Anthropic nears first quarterly profit](https://www.reuters.com/business/anthropic-nears-first-quarterly-profit-agrees-pay-spacex-125-billion-monthly-2026-05-21/)；Axios：[Two hours that changed AI](https://www.axios.com/2026/05/21/ai-news-cycle-openai-anthropic-spacex)；Data Center Dynamics：[SpaceX IPO filing and Anthropic](https://www.datacenterdynamics.com/en/news/spacex-ipo-filing-reveals-anthropic-set-to-pay-musks-firm-125bn-a-month-to-rent-xai-data-center-space/)；Claude customer stories：[Claude customers](https://claude.com/customers)；AP：[Trump calls off AI executive order](https://apnews.com/article/trump-ai-executive-order-ee318f35acc8a2c43e47f3ebf26cb459)；Axios：[Trump AI executive order postponed](https://www.axios.com/2026/05/21/trump-ai-executive-order-postponed-why)。

## 无法直接核验的链接与处理

- [CNBC：Google races put Gemini at center of Android before Apple’s AI reboot](https://www.cnbc.com/2026/05/12/google-races-put-gemini-at-center-of-android-before-apples-ai-reboot.html)：本环境直接打开时返回访问错误 / robots 限制。正文未引用 CNBC 具体报道内容，只使用 Google 官方 Android 页面、Android Developers Blog 与公开搜索片段确认该报道主题。
- [CNBC：OpenAI Guaranteed Capacity](https://www.cnbc.com/2026/05/19/openai-announces-new-guaranteed-capacity-offering-for-customers-to-secure-compute.html)：本环境直接打开时返回访问错误 / robots 限制。正文以 OpenAI 官方 Guaranteed Capacity 页面作为产品事实来源。
- [Free Malaysia Today：OpenAI commits US$234mil for new AI lab in Singapore](https://www.freemalaysiatoday.com/category/business/2026/05/20/openai-commits-us234mil-for-new-ai-lab-in-singapore)：本环境直接打开时返回 403 Forbidden。正文以 OpenAI、EDB / MDDI 与 Reuters 核验新加坡项目，并以官方“超过 3 亿新元”作为金额主口径。

## 发布前自检

- 每条新闻均标明日期，并在节末列出主要来源。
- 官方公告、媒体报道、融资材料相关报道、IPO 文件报道与财报数字已按来源性质分开归因。
- 涉及军事、国家安全、财务、benchmark、AI 安全与监管的内容均采用中性新闻语言。
- 未把 benchmark 分数直接等同于产品体验，未把媒体报道数字写作公司正式财报。
- 作者判断均放在每条新闻后的轻量理解句中，未写成未核验事实或投资建议。

