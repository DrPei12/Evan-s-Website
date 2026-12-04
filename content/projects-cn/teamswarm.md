---
title: "TeamSwarm"
category: "AI/ML"
description: "本地多 Agent 协作工作台。和 Host 定目标，让不同 Agent 分头执行；换了会话，仍能沿着原来的决定、任务和成果继续做。"
film:
  src: "/videos/teamswarm-film-zh.mp4"
  poster: "/images/projects/teamswarm-cover-zh.webp"
  originalUrl: "https://github.com/DrPei12/teamswarm/releases/download/v0.6.0/TeamSwarm-launch-film-4K120-ZH.mp4"
---

## 交付一份任务报告，再回原线程改它

在 TeamSwarm 里，对话结束了，项目里的工作记录还在。[官方公开的任务报告示例](https://github.com/DrPei12/teamswarm/blob/v0.6.0/README.zh-CN.md#first-project)用一份小数据集和两段可运行的检查脚本，演示了怎么接着做。

**先和 Host 定目标。** 做一个 Node.js 脚本，统计待办、完成和阻塞各有多少项，再附一份用法说明。原始数据和验证脚本保持不动。这些都是下次继续工作时仍要遵守的验收条件。

**分头执行，检查交付物。** 可以让一名成员在自己的执行环境中编写 `report.mjs`，再让 Codex 成员用 `verify.mjs` 检查结果。协作画布上看得到哪些成员参与了工作、彼此交换了什么。交付时可以打开脚本和说明，也可以查看实际检查结果。

**回到原线程继续改。** 在交付结果上选「继续修改」，加入 `--status` 筛选，同时保留原有行为，并在筛选前验证全部输入。运行 `verify.mjs` 和 `verify-followup.mjs` 后，可以在「成果与想法」里对照前后两个文件版本。重新打开应用，也可以回到同一团队和线程查看这项工作。

**协作画布**看谁在和谁协作；**历史画布**把讨论、决定、工作和交付物串起来，方便回查成果为什么改、从哪里改起。
