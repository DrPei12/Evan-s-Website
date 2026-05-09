---
title: "AITextTool"
date: "2025-12-09"
tags: ["Android", "Kotlin", "Jetpack Compose", "LLM", "Translation"]
category: "AI/ML"
githubUrl: "https://github.com/DrPei12/AITextTool"
description: "Android text assistant with floating windows and multi-provider LLM support for translation, explanation, AI search, and quick actions on selected text."
featured: true
---

# AITextTool

AITextTool is an Android-based text assistant designed around fast access to LLM capabilities directly from selected text. Instead of forcing users to switch apps, it adds a lightweight floating workflow for translation, explanation, AI search, and copy actions.

## Problem

Mobile LLM workflows are slow when every text task requires copying, switching apps, pasting, waiting, and copying again. The real job is not "chat with an AI." It is getting help on selected text without breaking the current reading or writing flow.

## Impact

- Reduces multi-step text assistance into a selection-first floating workflow
- Supports translation, explanation, AI search, and copy actions in one surface
- Works across Android apps instead of being trapped inside a single chat UI

## What I Built

- Android text-selection entry flow
- Floating action UI for common LLM operations
- Multi-provider LLM integration layer
- Local settings and quick-action workflow around selected text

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
