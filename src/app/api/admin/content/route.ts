import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const CONTENT_DIR = path.join(process.cwd(), 'content');

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get('type'); // 'blog' or 'projects'
  const slug = searchParams.get('slug'); // optional, to get specific file content
  
  if (!type || !['blog', 'projects'].includes(type)) {
    return NextResponse.json({ error: 'Invalid type' }, { status: 400 });
  }

  const dir = path.join(CONTENT_DIR, type);
  
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
    return NextResponse.json({ files: [], items: [] });
  }

  // 如果指定了 slug，读取单个文件内容
  if (slug) {
    const filePath = path.join(dir, `${slug}.md`);
    if (fs.existsSync(filePath)) {
      const fullContent = fs.readFileSync(filePath, 'utf-8');
      const frontmatter = parseFrontmatter(fullContent);
      return NextResponse.json({ 
        item: {
          slug,
          ...frontmatter,
          content: fullContent
        }
      });
    }
    return NextResponse.json({ error: 'File not found' }, { status: 404 });
  }

  // 否则返回文件列表
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.md'));
  const items = files.map(file => {
    const content = fs.readFileSync(path.join(dir, file), 'utf-8');
    const frontmatter = parseFrontmatter(content);
    return {
      slug: file.replace('.md', ''),
      ...frontmatter,
    };
  });

  return NextResponse.json({ files, items });
}

export async function POST(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get('type');
  
  if (!type || !['blog', 'projects'].includes(type)) {
    return NextResponse.json({ error: 'Invalid type' }, { status: 400 });
  }

  const { slug, title, date, tags, category, content, action } = await request.json();
  
  const dir = path.join(CONTENT_DIR, type);
  
  // 确保目录存在
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  
  if (action === 'delete') {
    const filePath = path.join(dir, `${slug}.md`);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
    return NextResponse.json({ success: true });
  }

  // action === 'save'
  const frontmatter = `---
title: "${title}"
date: "${date || new Date().toISOString().split('T')[0]}"
tags: [${tags?.map((t: string) => `"${t}"`).join(', ') || ''}]
category: "${category || 'Uncategorized'}"
---

`;
  const fullContent = frontmatter + (content || '');
  const filePath = path.join(dir, `${slug}.md`);
  
  fs.writeFileSync(filePath, fullContent);
  
  return NextResponse.json({ success: true, slug, path: filePath });
}

function parseFrontmatter(content: string) {
  const match = content.match(/^---\n([\s\S]*?)\n---/);
  if (!match) return {};
  
  const frontmatter = match[1];
  const result: Record<string, any> = {};
  
  frontmatter.split('\n').forEach(line => {
    const colonIndex = line.indexOf(':');
    if (colonIndex > 0) {
      const key = line.slice(0, colonIndex).trim();
      const value = line.slice(colonIndex + 1).trim();
      
      if (key === 'tags') {
        result.tags = value.match(/"([^"]+)"/g)?.map(t => t.replace(/"/g, '')) || [];
      } else if (value) {
        result[key] = value.replace(/^"|"$/g, '');
      }
    }
  });
  
  return result;
}
