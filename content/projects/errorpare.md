---
title: "ErrorPare"
date: "2026-02-28"
tags: ["TypeScript", "Node.js", "CLI", "AI", "Developer Tools"]
category: "AI/ML"
githubUrl: "https://github.com/DrPei12/errorpare"
demoUrl: "https://www.npmjs.com/package/errorpare"
description: "AI-powered error message compression tool that reduces token usage by 60-90% for LLM development tools like Claude Code and Gemini CLI."
featured: true
---

# ErrorPare

**LLM 报错信息压缩工具 | 减少 Token 消耗 | 提升调试效率**

## Problem

AI coding agents often drown in duplicated compiler output, stack traces, and framework logs. The user pays for tokens, the model loses the signal, and debugging gets slower exactly when the context should get sharper.

## Impact

- Compresses repeated error output by 60-90% in common LLM debugging workflows
- Preserves the parts that matter for root-cause analysis
- Gives Claude Code, Gemini CLI, and similar tools a cleaner error payload to reason over

## What I Built

- TypeScript CLI for compressing and analyzing error logs
- Local rules for deduplication, grouping, and root-cause hints
- JSON output format for agent/tool integration
- Packaging flow for npm-based installation and reuse

## ✨ 特性

- 🚀 **智能去重** - 自动检测并压缩重复报错，60-90% 压缩率
- 📊 **Token 优化** - 专为 LLM 设计，减少上下文消耗
- 🌍 **多语言支持** - TypeScript、Python、Go、Java、Rust 等
- 🔧 **多种使用方式** - CLI 工具、OpenClaw Skills
- 📈 **根因分析** - 支持本地规则引擎和 LLM 智能分析
- 🔒 **安全可靠** - 本地处理，数据不外传

## 🚀 快速开始

```bash
# 安装
npm install -g errorpare

# 使用
errorpare compress errors.txt -o result.json
errorpare analyze compile.log
```

## 📊 效果演示

| 指标 | 压缩前 | 压缩后 |
|-----|--------|--------|
| 错误数量 | 100 条 | 12 条 |
| Token 消耗 | 15,000 | 1,800 |
| 压缩率 | - | **88%** |

## 🛠️ 支持的语言

- ✅ TypeScript/JavaScript
- ✅ Python
- ✅ Go
- ✅ Java
- ✅ Rust
- 🔨 C/C++ (开发中)

## 📦 安装

```bash
npm install -g errorpare
```

## 🔗 链接

- [GitHub](https://github.com/DrPei12/errorpare)
- [npm](https://www.npmjs.com/package/errorpare)
- [文档](https://github.com/DrPei12/errorpare/blob/main/README.md)
