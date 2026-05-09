---
title: "SecondBrain"
category: "AI/ML"
description: "个人知识管理平台，将笔记工作流与 RAG 搜索、摘要和问答能力结合起来。"
---

# SecondBrain

SecondBrain 是一个个人知识管理平台，用来把笔记转化为可搜索、可问答的 AI 辅助知识库。它将结构化笔记流程与 RAG 结合，让信息可以被保存、整理、索引，并用自然语言重新调用。

## 解决的问题

大多数个人知识系统能收集笔记，但在真正需要回忆时不一定有用。搜索依赖用户记得正确关键词，项目、来源和旧决策之间的上下文也容易丢失。SecondBrain 关注的是让笔记在未来仍然可用，而不只是被保存。

## 影响

- 将保存的笔记转化为可查询的 AI 辅助知识库
- 增加审核状态，让原始捕获逐步变成可信知识
- 支持围绕已存材料进行摘要和问答

## 我构建的内容

- 用于笔记 CRUD 和流程状态的 FastAPI 后端
- 用于管理和审核笔记的 Next.js 界面
- 通过 LightRAG 集成检索增强生成能力
- 来源追踪、标签、摘要和自然语言问答 API

## 核心功能

- 创建、读取、更新和删除笔记
- Markdown 笔记编辑
- Inbox、Reviewed、Archived 的工作流状态
- 基于标签的组织方式
- 每条笔记的来源追踪

## AI 功能

- 基于 LightRAG 的 RAG 集成
- 针对已存笔记的自然语言问答
- 为保存内容生成 AI 摘要
- 面向外部 agent 和自动化系统的 API 端点

## 技术栈

- 前端：Next.js App Router、Tailwind CSS、Shadcn/ui
- 后端：Python FastAPI
- 数据库：开发环境 SQLite，生产环境 PostgreSQL
- 检索层：LightRAG

## 为什么重要

这个项目展示了更实际的 AI 产品设计方式：不是把 AI 当作独立聊天工具，而是把它放进真实的知识工作流里，让存储、检索、摘要和结构化状态一起协作。

## 链接

- [GitHub 仓库](https://github.com/DrPei12/SecondBrain)
