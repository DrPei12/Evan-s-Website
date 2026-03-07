---
title: "AITextTool"
date: "2025-12-09"
tags: ["Android", "Kotlin", "Jetpack Compose", "LLM", "Translation"]
category: "AI/ML"
githubUrl: "https://github.com/DrPei12/AITextTool"
description: "Android text assistant with floating windows and multi-provider LLM support for translation, explanation, AI search, and quick actions on selected text."
---

# AITextTool

AITextTool is an Android-based text assistant designed around fast access to LLM capabilities directly from selected text. Instead of forcing users to switch apps, it adds a lightweight floating workflow for translation, explanation, AI search, and copy actions.

## What It Does

- Launches from Android text selection
- Opens a floating menu without interrupting the current app
- Translates between Chinese and English
- Explains terms and concepts with concise AI responses
- Supports AI-powered search and summarization
- Copies source text or generated results with one tap

## Technical Highlights

- Built for Android 7.0+ (API 24+)
- Kotlin-based codebase
- Jetpack Compose UI
- Hilt for dependency injection
- Retrofit and OkHttp for networking
- DataStore for local persistence
- MVVM architecture

## AI Provider Support

The app is designed to work with multiple LLM backends, including OpenAI, Claude, DeepSeek, Gemini, Moonshot, and other OpenAI-compatible providers.

## Why It Matters

This project focuses on making AI assistance feel native inside mobile workflows. The combination of text selection hooks, floating UI, and provider flexibility makes it useful for reading, language learning, research, and fast knowledge lookup on Android.

## Links

- [GitHub Repository](https://github.com/DrPei12/AITextTool)
