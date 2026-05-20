import fs from 'fs';
import path from 'path';

interface Post {
  slug: string;
  title: string;
  date: string;
  tags: string[];
  category: string;
  excerpt?: string;
}

function parseFrontmatter(content: string) {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) return null;
  
  const frontmatter = match[1];
  const result: Record<string, any> = {};
  
  frontmatter.split(/\r?\n/).forEach(line => {
    const colonIndex = line.indexOf(':');
    if (colonIndex > 0) {
      const key = line.slice(0, colonIndex).trim();
      const value = line.slice(colonIndex + 1).trim();
      
      if (key === 'tags') {
        result.tags = value.match(/"([^"]+)"/g)?.map(t => t.replace(/"/g, '')) || [];
      } else if (key === 'excerpt') {
        result.excerpt = value.replace(/^"|"$/g, '');
      } else if (value) {
        result[key] = value.replace(/^"|"$/g, '');
      }
    }
  });
  
  return result;
}

async function getPosts(): Promise<Post[]> {
  const contentDir = path.join(process.cwd(), 'content', 'blog');
  
  if (!fs.existsSync(contentDir)) {
    return [];
  }
  
  const files = fs.readdirSync(contentDir).filter(f => f.endsWith('.md'));
  
  return files.map(file => {
    const content = fs.readFileSync(path.join(contentDir, file), 'utf-8');
    const frontmatter = parseFrontmatter(content);
    
    return {
      slug: file.replace('.md', ''),
      title: frontmatter?.title || file.replace('.md', ''),
      date: frontmatter?.date || new Date().toISOString().split('T')[0],
      tags: frontmatter?.tags || [],
      category: frontmatter?.category || 'Uncategorized',
      excerpt: frontmatter?.excerpt || 'Click to read more...',
    };
  }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export async function GET() {
  const posts = await getPosts();
  return Response.json({ posts });
}
