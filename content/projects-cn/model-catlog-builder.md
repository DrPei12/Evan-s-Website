---
title: "Model Catalog Builder"
category: "开发者工具"
description: "面向 AI 应用的模型目录 starter，提供标准化模型元数据、路由配置、起步 API 和供应商管理控制台。"
---

# Model Catalog Builder

Model Catalog Builder 是一个可复用的 starter，适合需要配置模型供应商和模型路由的 AI 产品团队。它把模型 ID、供应商信息、路由规则和 fallback 链条从业务代码中抽离出来，变成一个可管理的配置层。

## 解决的问题

AI 产品很容易把模型 ID、供应商列表、fallback 链和路由规则散落在不同 API handler 或配置文件里。一旦供应商变化、模型下线或需要切换默认链路，团队就必须重新修改和部署代码。这个项目提供了一个更产品化的模型配置入口。

## 影响

- 将供应商和模型路由变成可配置的产品能力
- 减少 API 代码中硬编码的模型元数据
- 为主模型和 fallback 链路提供可复用的 starter 模式

## 我构建的内容

- 标准化模型目录 schema
- 以供应商为中心的路由配置流程
- 用于读取和应用模型选择的 starter API
- 用于管理目录数据的 Next.js 控制台

## 项目亮点

- 供应商优先的模型配置方式
- 跨多个 LLM 供应商的标准化模型目录
- 主路由与 fallback 路由设置
- Starter API 加 Next.js 管理控制台

## 仓库

- [GitHub 仓库](https://github.com/DrPei12/Model-catlog-builder)
