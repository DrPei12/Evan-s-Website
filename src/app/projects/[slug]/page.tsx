import fs from 'fs';
import path from 'path';
import Link from 'next/link';
import { ArrowLeft, Github, ExternalLink, Calendar, Tag } from 'lucide-react';

// 解析 frontmatter
function parseFrontmatter(content: string) {
  const match = content.match(/^---\n([\s\S]*?)\n---/);
  if (!match) return null;
  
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

// 简单的 markdown 转 HTML
function markdownToHtml(content: string) {
  return content
    .replace(/^---\n[\s\S]*?\n---/, '') // 移除 frontmatter
    .replace(/^# (.+)$/gm, '<h1>$1</h1>')
    .replace(/^## (.+)$/gm, '<h2>$1</h2>')
    .replace(/^### (.+)$/gm, '<h3>$1</h3>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/`(.+?)`/g, '<code>$1</code>')
    .replace(/^- (.+)$/gm, '<li>$1</li>')
    .replace(/(<li>.*<\/li>)/s, '<ul>$1</ul>')
    .replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2">$1</a>')
    .replace(/!\[(.+?)\]\((.+?)\)/g, '<img src="$2" alt="$1" style="max-width:100%;border-radius:8px;margin:16px 0" />')
    .replace(/\n\n/g, '<br/><br/>')
    .replace(/<h1>.*<\/h1>/, ''); // 标题已在页面显示
}

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default async function ProjectPage({ params }: PageProps) {
  const { slug } = await params;
  const contentDir = path.join(process.cwd(), 'content', 'projects');
  const filePath = path.join(contentDir, `${slug}.md`);
  
  // 如果文件不存在
  if (!fs.existsSync(filePath)) {
    return (
      <div className="pt-20 min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="max-w-4xl mx-auto px-4 py-20">
          <Link href="/projects" className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-8">
            <ArrowLeft size={20} />
            Back to Projects
          </Link>
          <h1 className="text-4xl font-bold mb-4">404 - Project Not Found</h1>
          <p className="text-gray-600">The project &quot;{slug}&quot; was not found.</p>
        </div>
      </div>
    );
  }
  
  const content = fs.readFileSync(filePath, 'utf-8');
  const frontmatter = parseFrontmatter(content);
  const html = markdownToHtml(content);
  
  if (!frontmatter) {
    return (
      <div className="pt-20 min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="max-w-4xl mx-auto px-4 py-20">
          <h1 className="text-4xl font-bold mb-4">Invalid Format</h1>
          <p>The project &quot;{slug}&quot; has invalid frontmatter format.</p>
        </div>
      </div>
    );
  }
  
  return (
    <article className="pt-20 min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Hero */}
      <section className="py-16 bg-white dark:bg-gray-800">
        <div className="max-w-4xl mx-auto px-4">
          <Link href="/projects" className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white mb-8">
            <ArrowLeft size={20} />
            Back to Projects
          </Link>
          
          <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 dark:text-gray-400 mb-6">
            <span className="flex items-center gap-1">
              <Calendar size={16} />
              {frontmatter.date}
            </span>
            {frontmatter.category && (
              <>
                <span>•</span>
                <span className="px-3 py-1 bg-accent-50 dark:bg-accent-900/20 text-accent-600 dark:text-accent-400 rounded-full">
                  {frontmatter.category}
                </span>
              </>
            )}
          </div>
          
          <h1 className="text-3xl sm:text-4xl font-bold mb-6">{frontmatter.title}</h1>
          
          {frontmatter.githubUrl && (
            <div className="flex gap-4 mb-6">
              <a
                href={frontmatter.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-lg hover:bg-gray-800 dark:hover:bg-gray-100 transition-colors"
              >
                <Github size={20} />
                GitHub
              </a>
              {frontmatter.demoUrl && (
                <a
                  href={frontmatter.demoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 bg-accent-500 text-white rounded-lg hover:bg-accent-600 transition-colors"
                >
                  <ExternalLink size={20} />
                  Live Demo
                </a>
              )}
            </div>
          )}
          
          {frontmatter.tags && (
            <div className="flex flex-wrap gap-2">
              {frontmatter.tags.map((tag: string) => (
                <span key={tag} className="px-3 py-1 text-xs font-medium bg-gray-100 dark:bg-gray-700 rounded-full">
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </section>
      
      {/* Content */}
      <section className="py-12">
        <div className="max-w-4xl mx-auto px-4">
          <div 
            className="prose prose-lg dark:prose-invert max-w-none"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        </div>
      </section>
    </article>
  );
}

// 生成静态参数
export async function generateStaticParams() {
  const contentDir = path.join(process.cwd(), 'content', 'projects');
  
  if (!fs.existsSync(contentDir)) {
    return [];
  }
  
  const files = fs.readdirSync(contentDir).filter(f => f.endsWith('.md'));
  
  return files.map(file => ({
    slug: file.replace('.md', ''),
  }));
}
