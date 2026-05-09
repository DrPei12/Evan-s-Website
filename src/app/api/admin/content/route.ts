import fs from 'fs'
import path from 'path'
import { NextRequest, NextResponse } from 'next/server'

import { getAdminAuthStatus } from '@/lib/adminAuth'
import {
  buildMarkdownDocument,
  parseContentType,
  resolveContentFilePath,
} from '@/lib/contentSecurity'

const CONTENT_DIR = path.join(process.cwd(), 'content')

function deniedResponse(request: NextRequest) {
  const auth = getAdminAuthStatus(request)

  if (auth.ok) {
    return null
  }

  return NextResponse.json({ error: auth.message }, { status: auth.status })
}

function parseFrontmatter(content: string) {
  const match = content.match(/^---\n([\s\S]*?)\n---/)
  if (!match) return {}

  const frontmatter = match[1]
  const result: Record<string, string | string[]> = {}

  frontmatter.split('\n').forEach((line) => {
    const colonIndex = line.indexOf(':')
    if (colonIndex > 0) {
      const key = line.slice(0, colonIndex).trim()
      const value = line.slice(colonIndex + 1).trim()

      if (key === 'tags') {
        result.tags =
          value.match(/"([^"]+)"/g)?.map((tag) => tag.replace(/"/g, '')) || []
      } else if (value) {
        result[key] = value.replace(/^"|"$/g, '')
      }
    }
  })

  return result
}

export async function GET(request: NextRequest) {
  const denied = deniedResponse(request)
  if (denied) return denied

  const { searchParams } = new URL(request.url)
  const type = parseContentType(searchParams.get('type'))
  const slug = searchParams.get('slug')

  if (!type) {
    return NextResponse.json({ error: 'Invalid type' }, { status: 400 })
  }

  const dir = path.join(CONTENT_DIR, type)

  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true })
    return NextResponse.json({ files: [], items: [] })
  }

  if (slug) {
    let filePath: string

    try {
      filePath = resolveContentFilePath(dir, slug)
    } catch {
      return NextResponse.json({ error: 'Invalid slug' }, { status: 400 })
    }

    if (fs.existsSync(filePath)) {
      const fullContent = fs.readFileSync(filePath, 'utf-8')
      const frontmatter = parseFrontmatter(fullContent)
      return NextResponse.json({
        item: {
          slug,
          ...frontmatter,
          content: fullContent,
        },
      })
    }

    return NextResponse.json({ error: 'File not found' }, { status: 404 })
  }

  const files = fs.readdirSync(dir).filter((file) => file.endsWith('.md'))
  const items = files.map((file) => {
    const content = fs.readFileSync(path.join(dir, file), 'utf-8')
    const frontmatter = parseFrontmatter(content)
    return {
      slug: file.replace('.md', ''),
      ...frontmatter,
    }
  })

  return NextResponse.json({ files, items })
}

export async function POST(request: NextRequest) {
  const denied = deniedResponse(request)
  if (denied) return denied

  const { searchParams } = new URL(request.url)
  const type = parseContentType(searchParams.get('type'))

  if (!type) {
    return NextResponse.json({ error: 'Invalid type' }, { status: 400 })
  }

  const payload = await request.json().catch(() => null)

  if (!payload || typeof payload !== 'object') {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 })
  }

  const { slug, title, date, tags, category, content, action } =
    payload as Record<string, unknown>
  const dir = path.join(CONTENT_DIR, type)
  let filePath: string

  try {
    filePath = resolveContentFilePath(dir, slug)
  } catch {
    return NextResponse.json({ error: 'Invalid slug' }, { status: 400 })
  }

  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true })
  }

  if (action === 'delete') {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath)
    }
    return NextResponse.json({ success: true })
  }

  if (action !== 'save') {
    return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
  }

  let fullContent: string

  try {
    fullContent = buildMarkdownDocument({ title, date, tags, category, content })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Invalid content' },
      { status: 400 }
    )
  }

  fs.writeFileSync(filePath, fullContent)

  return NextResponse.json({ success: true, slug, path: filePath })
}
