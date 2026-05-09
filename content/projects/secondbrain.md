---
title: "SecondBrain"
date: "2026-03-06"
tags: ["Python", "FastAPI", "Next.js", "RAG", "Knowledge Management"]
category: "AI/ML"
githubUrl: "https://github.com/DrPei12/SecondBrain"
description: "Personal knowledge management platform that combines note workflows with RAG-powered search, summarization, and question answering."
---

# SecondBrain

SecondBrain is a personal knowledge management platform built to turn notes into a searchable, AI-assisted knowledge base. It combines structured note workflows with RAG so information can be stored, organized, indexed, and queried in natural language.

## Problem

Most personal knowledge systems collect notes but do not make them useful at the moment of recall. Search depends on remembering the right keyword, and context gets lost across projects, sources, and old decisions.

## Impact

- Turns saved notes into a queryable AI-assisted knowledge base
- Adds review states so raw captures can become trusted knowledge
- Supports summarization and question answering over stored material

## What I Built

- FastAPI backend for note CRUD and workflow state
- Next.js interface for managing and reviewing notes
- RAG integration through LightRAG
- Source tracking, tags, summaries, and natural-language Q&A endpoints

## Core Features

- Create, read, update, and delete notes
- Markdown-based note editing
- Inbox to Reviewed to Archived workflow
- Tag-based organization
- Source tracking for each note

## AI Features

- RAG integration powered by LightRAG
- Natural-language question answering across stored notes
- AI-generated summaries for saved content
- API endpoints designed for external agents and automation

## Stack

- Frontend: Next.js App Router, Tailwind CSS, Shadcn/ui
- Backend: Python FastAPI
- Database: SQLite for development, PostgreSQL for production
- Retrieval layer: LightRAG

## Why It Matters

This project is a strong example of practical AI product design. Instead of treating AI as a standalone chat tool, it builds AI into a real knowledge workflow where storage, retrieval, summarization, and structured note states all work together.

## Links

- [GitHub Repository](https://github.com/DrPei12/SecondBrain)
