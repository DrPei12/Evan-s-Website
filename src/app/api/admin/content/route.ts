import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const CONTENT_DIR = path.join(process.cwd(), 'content');

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get('type'); // 'blog' or 'projects'
  
  if (!type || !['blog', 'projects'].includes(type)) {
    return NextResponse.json({ error: 'Invalid type' }, { status: 400 });
  }

  const dir = path.join(CONTENT_DIR, type);
  
  if (!fs.existsSync(dir)) {
    return NextResponse.json({ files: [] });
  }

  const files = fs.readdirSync(dir).filter(f => f.endsWith('.md'));
  const items = files.map(file => {
    const content = fs.readFileSync(path.join(dir, file), 'utf-8');
    const frontmatter = parseFrontmatter(content);
    return {
      slug: file.replace('.md', ''),
      ...frontmatter,
    };
  });

  return NextResponse.json({ items });
}

export async function POST(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get('type');
  
  if (!type || !['blog', 'projects'].includes(type)) {
    return NextResponse.json({ error: 'Invalid type' }, { status: 400 });
  }

  const { slug, title, date, tags, category, content, action } = await request.json();
  
  const dir = path.join(CONTENT_DIR, type);
  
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
    const [key, ...valueParts] = line.split(':');
    if (key && valueParts.length > 0) {
      const value = valueParts.join(':').trim();
      if (key.trim() === 'tags') {
        result.tags = value.match(/"([^"]+)"/g)?.map(t => t.replace(/"/g, '')) || [];
      } else {
        result[key.trim()] = value.replace(/^"|"$/g, '');
      }
    }
  });
  
  return result;
}
