import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import test from 'node:test'

import matter from 'gray-matter'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import ReactMarkdown from 'react-markdown'

import { isKnownBlogCategory } from '../src/lib/blogCategories.ts'
import { getFeaturedProjects, getProject, getProjectGallery } from '../src/lib/projects.ts'
import { getTopicPosts, KNOWLEDGE_TOPICS } from '../src/lib/topics.ts'

const rootDir = process.cwd()
const blogDir = path.join(rootDir, 'content', 'blog')
const blogEnglishDir = path.join(rootDir, 'content', 'blog-en')
const projectsDir = path.join(rootDir, 'content', 'projects')
const projectTranslationsDir = path.join(rootDir, 'content', 'projects-cn')

function readMarkdownFiles(directory: string) {
  return fs
    .readdirSync(directory)
    .filter((fileName) => fileName.endsWith('.md'))
    .sort()
}

function assertLocalImageExists(imagePath: string, sourceFile: string) {
  if (!imagePath.startsWith('/')) {
    return
  }

  const publicPath = path.join(rootDir, 'public', imagePath.replace(/^\//, ''))
  assert.ok(
    fs.existsSync(publicPath),
    `${sourceFile} references missing image ${imagePath}`
  )
}

function normalizeTags(tags: unknown): string[] {
  if (Array.isArray(tags)) {
    return tags.filter((tag): tag is string => typeof tag === 'string')
  }

  if (typeof tags === 'string') {
    return tags
      .split(',')
      .map((tag) => tag.trim())
      .filter(Boolean)
  }

  return []
}

function readCurrentBlogSummaries() {
  return readMarkdownFiles(blogDir).map((fileName) => {
    const slug = fileName.replace(/\.md$/, '')
    const { data } = matter(
      fs.readFileSync(path.join(blogDir, fileName), 'utf8')
    )

    return {
      slug,
      title: String(data.title ?? slug),
      titleEn:
        typeof data.title_en === 'string' ? data.title_en : undefined,
      excerpt: String(data.excerpt ?? ''),
      excerptEn:
        typeof data.excerpt_en === 'string' ? data.excerpt_en : undefined,
      category: String(data.category ?? ''),
      tags: normalizeTags(data.tags),
      date: String(data.date ?? ''),
      lastModified: String(data.date ?? ''),
      coverImage:
        typeof data.cover_image === 'string'
          ? data.cover_image
          : '/images/blog/default-cover.svg',
      coverImageEn:
        typeof data.cover_image_en === 'string'
          ? data.cover_image_en
          : undefined,
      readingTimeMinutes: 1,
      url: `https://evanpayne.space/blog/${slug}`,
    }
  })
}

test('blog frontmatter keeps required publishing fields complete', () => {
  for (const fileName of readMarkdownFiles(blogDir)) {
    const filePath = path.join(blogDir, fileName)
    const { data } = matter(fs.readFileSync(filePath, 'utf8'))

    for (const field of [
      'title',
      'title_en',
      'date',
      'category',
      'excerpt',
      'excerpt_en',
    ]) {
      assert.equal(
        typeof data[field],
        'string',
        `${fileName} is missing string frontmatter field ${field}`
      )
      assert.ok(data[field].trim(), `${fileName} has empty ${field}`)
    }

    assert.ok(Array.isArray(data.tags), `${fileName} tags must be an array`)
    assert.ok(data.tags.length > 0, `${fileName} needs at least one tag`)
    assert.ok(
      isKnownBlogCategory(data.category),
      `${fileName} uses unknown blog category ${data.category}`
    )
  }
})

test('blog English content stays paired and preserves Markdown structure', () => {
  const sourceFiles = readMarkdownFiles(blogDir)
  const englishFiles = readMarkdownFiles(blogEnglishDir)

  assert.deepEqual(englishFiles, sourceFiles)

  for (const fileName of sourceFiles) {
    const source = matter(
      fs.readFileSync(path.join(blogDir, fileName), 'utf8')
    ).content
    const english = fs.readFileSync(path.join(blogEnglishDir, fileName), 'utf8')

    assert.match(english, /^#\s+\S+/u, `${fileName} needs an English title`)
    assert.doesNotMatch(
      english,
      /ZXQPROTECTED\d+ZXQ/u,
      `${fileName} contains an unresolved translation placeholder`
    )

    for (const [label, pattern] of [
      ['code fence', /```/g],
      ['image', /!\[/g],
      ['Markdown link', /\]\(/g],
    ] as const) {
      assert.equal(
        (english.match(pattern) ?? []).length,
        (source.match(pattern) ?? []).length,
        `${fileName} changed its ${label} count during translation`
      )
    }
  }
})

test('content image references point at existing public assets', () => {
  for (const directory of [blogDir, projectsDir, projectTranslationsDir]) {
    for (const fileName of readMarkdownFiles(directory)) {
      const filePath = path.join(directory, fileName)
      const raw = fs.readFileSync(filePath, 'utf8')
      const { content, data } = matter(raw)

      if (typeof data.cover_image === 'string') {
        assertLocalImageExists(data.cover_image, fileName)
      }

      if (typeof data.cover_image_en === 'string') {
        assertLocalImageExists(data.cover_image_en, fileName)
      }

      for (const match of content.matchAll(/!\[[^\]]*]\(([^)]+)\)/g)) {
        const imagePath = match[1].trim()

        if (!/^https?:\/\//i.test(imagePath)) {
          assertLocalImageExists(imagePath, fileName)
        }
      }
    }
  }

  for (const fileName of readMarkdownFiles(blogEnglishDir)) {
    const filePath = path.join(blogEnglishDir, fileName)
    const raw = fs.readFileSync(filePath, 'utf8')

    for (const match of raw.matchAll(/!\[[^\]]*]\(([^)]+)\)/g)) {
      const imagePath = match[1].trim()

      if (!/^https?:\/\//i.test(imagePath)) {
        assertLocalImageExists(imagePath, `blog-en/${fileName}`)
      }
    }
  }
})

test('project English and Chinese content files stay paired', () => {
  const projectFiles = readMarkdownFiles(projectsDir)
  const translationFiles = readMarkdownFiles(projectTranslationsDir)

  assert.deepEqual(translationFiles, projectFiles)
})

test('TeamSwarm leads the Projects gallery without replacing a homepage selection', () => {
  assert.equal(getProjectGallery()[0]?.slug, 'teamswarm')
  assert.deepEqual(getFeaturedProjects().map(({ slug }) => slug), [
    'clothingrecycler', 'errorpare', 'aitexttool',
  ])
})

test('TeamSwarm detail has distinct, available film assets in both site languages', () => {
  const project = getProject('teamswarm')
  assert.ok(project?.film && project.filmZh)
  assert.notEqual(project.film.src, project.filmZh.src)
  assert.notEqual(project.film.poster, project.filmZh.poster)
  assert.equal(project.demoUrl, undefined)

  for (const film of [project.film, project.filmZh]) {
    assert.match(film.src, /^\/videos\/.+\.mp4$/)
    assert.match(film.poster, /^\/images\/projects\/.+\.webp$/)
    assertLocalImageExists(film.poster, 'teamswarm.md')
    assert.ok(fs.statSync(path.join(rootDir, 'public', film.src.slice(1))).size > 0)
    assert.equal(new URL(film.originalUrl).origin, 'https://github.com')
  }
})

test('markdown rendering snapshot keeps headings, emphasis, and lists stable', () => {
  const html = renderToStaticMarkup(
    React.createElement(
      ReactMarkdown,
      null,
      '## Snapshot\n\nA paragraph with **bold** text.\n\n- one\n- two'
    )
  )

  assert.equal(
    html,
    '<h2>Snapshot</h2>\n<p>A paragraph with <strong>bold</strong> text.</p>\n<ul>\n<li>one</li>\n<li>two</li>\n</ul>'
  )
})

test('curated knowledge topics map representative article metadata', () => {
  const posts = [
    {
      slug: 'claude-agent-teams',
      title: 'Claude Agent Teams',
      titleEn: 'Claude Agent Teams',
      excerpt: 'Agent workflow note',
      excerptEn: 'Agent workflow note',
      category: 'AI Observations',
      tags: ['Claude', 'Agent Teams'],
      date: '2026-02-19',
      lastModified: '2026-02-19T00:00:00.000Z',
      coverImage: '/images/blog/default-cover.svg',
      readingTimeMinutes: 3,
      url: 'https://evanpayne.space/blog/claude-agent-teams',
    },
    {
      slug: 'openclow-webui-troubleshooting',
      title: 'OpenClaw WebUI Troubleshooting',
      titleEn: 'OpenClaw WebUI Troubleshooting',
      excerpt: 'Debugging developer tools',
      excerptEn: 'Debugging developer tools',
      category: 'Technical Practice',
      tags: ['OpenClaw', 'Troubleshooting'],
      date: '2026-02-19',
      lastModified: '2026-02-19T00:00:00.000Z',
      coverImage: '/images/blog/default-cover.svg',
      readingTimeMinutes: 3,
      url: 'https://evanpayne.space/blog/openclow-webui-troubleshooting',
    },
    {
      slug: 'ouroboros-self-evolving-agent',
      title: 'Ouroboros Self-Evolving Agent and Second Brain',
      titleEn: 'Ouroboros Self-Evolving Agent and Second Brain',
      excerpt: 'External memory and second brain systems',
      excerptEn: 'External memory and second brain systems',
      category: 'Ideas',
      tags: ['Agent', 'Second Brain'],
      date: '2026-03-08',
      lastModified: '2026-03-08T00:00:00.000Z',
      coverImage: '/images/blog/default-cover.svg',
      readingTimeMinutes: 3,
      url: 'https://evanpayne.space/blog/ouroboros-self-evolving-agent',
    },
    {
      slug: 'lidar-causal-world-model',
      title: 'LiDAR World Models',
      titleEn: 'LiDAR World Models',
      excerpt: 'World model and robotics research',
      excerptEn: 'World model and robotics research',
      category: 'AI Observations',
      tags: ['LiDAR', 'World Models', 'Robotics'],
      date: '2026-05-10',
      lastModified: '2026-05-10T00:00:00.000Z',
      coverImage: '/images/blog/default-cover.svg',
      readingTimeMinutes: 3,
      url: 'https://evanpayne.space/blog/lidar-causal-world-model',
    },
    {
      slug: 'purpose-profit-dan-koe',
      title: 'Purpose Profit Product Thinking',
      titleEn: 'Purpose Profit Product Thinking',
      excerpt: 'Product and personal growth reflection',
      excerptEn: 'Product and personal growth reflection',
      category: 'Ideas',
      tags: ['Product', 'Personal Growth', 'Dan Koe'],
      date: '2026-02-07',
      lastModified: '2026-02-07T00:00:00.000Z',
      coverImage: '/images/blog/default-cover.svg',
      readingTimeMinutes: 3,
      url: 'https://evanpayne.space/blog/purpose-profit-dan-koe',
    },
  ]

  for (const topic of KNOWLEDGE_TOPICS) {
    assert.ok(
      getTopicPosts(topic, posts).length > 0,
      `${topic.slug} should map to at least one article`
    )
  }
})

test('knowledge topics stay bilingual and map current content', () => {
  const posts = readCurrentBlogSummaries()

  for (const topic of KNOWLEDGE_TOPICS) {
    assert.ok(topic.title.trim(), `${topic.slug} needs an English title`)
    assert.ok(topic.titleZh.trim(), `${topic.slug} needs a Chinese title`)
    assert.ok(
      topic.description.trim(),
      `${topic.slug} needs an English description`
    )
    assert.ok(
      topic.descriptionZh.trim(),
      `${topic.slug} needs a Chinese description`
    )
    assert.ok(
      getTopicPosts(topic, posts).length > 0,
      `${topic.slug} should map to at least one current article`
    )
  }
})
