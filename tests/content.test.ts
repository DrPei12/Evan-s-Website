import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import test from 'node:test'

import matter from 'gray-matter'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import ReactMarkdown from 'react-markdown'

import { isKnownBlogCategory } from '../src/lib/blogCategories.ts'

const rootDir = process.cwd()
const blogDir = path.join(rootDir, 'content', 'blog')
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

test('content image references point at existing public assets', () => {
  for (const directory of [blogDir, projectsDir, projectTranslationsDir]) {
    for (const fileName of readMarkdownFiles(directory)) {
      const filePath = path.join(directory, fileName)
      const raw = fs.readFileSync(filePath, 'utf8')
      const { content, data } = matter(raw)

      if (typeof data.cover_image === 'string') {
        assertLocalImageExists(data.cover_image, fileName)
      }

      for (const match of content.matchAll(/!\[[^\]]*]\(([^)]+)\)/g)) {
        const imagePath = match[1].trim()

        if (!/^https?:\/\//i.test(imagePath)) {
          assertLocalImageExists(imagePath, fileName)
        }
      }
    }
  }
})

test('project English and Chinese content files stay paired', () => {
  const projectFiles = readMarkdownFiles(projectsDir)
  const translationFiles = readMarkdownFiles(projectTranslationsDir)

  assert.deepEqual(translationFiles, projectFiles)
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
