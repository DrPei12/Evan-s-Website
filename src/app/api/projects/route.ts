import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

type ProjectFrontmatter = {
  title?: string;
  date?: string;
  tags?: string[];
  category?: string;
  description?: string;
  githubUrl?: string;
  demoUrl?: string;
  [key: string]: string | string[] | undefined;
};

function parseFrontmatter(content: string): ProjectFrontmatter | null {
  const match = content.match(/^---\n([\s\S]*?)\n---/);
  if (!match) return null;
  
  const frontmatter = match[1];
  const result: ProjectFrontmatter = {};
  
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

export async function GET() {
  const contentDir = path.join(process.cwd(), 'content', 'projects');
  
  if (!fs.existsSync(contentDir)) {
    return NextResponse.json({ projects: [] });
  }
  
  const files = fs.readdirSync(contentDir).filter(f => f.endsWith('.md'));
  
  const projects = files.map(file => {
    const content = fs.readFileSync(path.join(contentDir, file), 'utf-8');
    const frontmatter = parseFrontmatter(content);
    
    return {
      slug: file.replace('.md', ''),
      title: frontmatter?.title || file.replace('.md', ''),
      date: frontmatter?.date || new Date().toISOString().split('T')[0],
      tags: frontmatter?.tags || [],
      category: frontmatter?.category || 'Projects',
      description: frontmatter?.description || '',
      githubUrl: frontmatter?.githubUrl || '',
      demoUrl: frontmatter?.demoUrl || '',
    };
  }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  
  return NextResponse.json({ projects });
}
