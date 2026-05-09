---
title: "ErrorPare"
category: "AI/ML"
description: "面向 LLM 开发工具的 AI 报错压缩工具，可将 Claude Code、Gemini CLI 等工作流中的 token 消耗降低 60-90%。"
---

# ErrorPare

ErrorPare 是一个面向 AI 编程工作流的报错压缩工具。它把重复的编译输出、堆栈信息和框架日志压缩成更清晰的错误载荷，让 Claude Code、Gemini CLI 等工具更容易抓住真正的调试信号。

## 解决的问题

AI 编程助手经常会被大量重复日志淹没。用户为无效 token 付费，模型也会因为上下文噪音而更难定位根因。尤其在构建失败或测试报错时，真正需要的是更尖锐的错误摘要，而不是把完整噪音继续塞给模型。

## 影响

- 在常见 LLM 调试工作流中压缩 60-90% 的重复错误输出
- 保留根因分析真正需要的部分
- 为 Claude Code、Gemini CLI 等工具提供更干净的错误输入

## 我构建的内容

- 用于压缩和分析错误日志的 TypeScript CLI
- 本地去重、分组和根因提示规则
- 面向 agent 和工具集成的 JSON 输出格式
- npm 安装与复用的发布流程

## 核心特性

- 智能去重：自动检测并压缩重复报错
- Token 优化：为 LLM 上下文设计，减少无效消耗
- 多语言支持：覆盖 TypeScript、Python、Go、Java、Rust 等常见生态
- 多种使用方式：可作为 CLI 工具，也可以嵌入自动化工作流
- 本地处理：默认不把错误日志外传

## 快速开始

```bash
npm install -g errorpare

errorpare compress errors.txt -o result.json
errorpare analyze compile.log
```

## 链接

- [GitHub 仓库](https://github.com/DrPei12/errorpare)
- [npm 包](https://www.npmjs.com/package/errorpare)
