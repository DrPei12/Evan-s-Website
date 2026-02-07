import fs from 'fs';
import path from 'path';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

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

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params;
  const contentDir = path.join(process.cwd(), 'content', 'blog');
  const filePath = path.join(contentDir, `${slug}.md`);
  
  // 如果文件不存在，尝试从示例数据
  if (!fs.existsSync(filePath)) {
    return (
      <div className="pt-20 min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="max-w-4xl mx-auto px-4 py-20">
          <Link href="/blog" className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-8">
            <ArrowLeft size={20} />
            Back to Blog
          </Link>
          <h1 className="text-4xl font-bold mb-4">404 - Post Not Found</h1>
          <p className="text-gray-600">The post &quot;{slug}&quot; was not found in your content.</p>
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
          <p>The post &quot;{slug}&quot; has invalid frontmatter format.</p>
        </div>
      </div>
    );
  }
  
  return (
    <article className="pt-20 min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Hero */}
      <section className="py-12 bg-white dark:bg-gray-800">
        <div className="max-w-4xl mx-auto px-4">
          <Link href="/blog" className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white mb-8">
            <ArrowLeft size={20} />
            Back to Blog
          </Link>
          
          <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 dark:text-gray-400 mb-6">
            <span>{frontmatter.date}</span>
            {frontmatter.category && (
              <>
                <span>•</span>
                <span className="px-3 py-1 bg-accent-50 dark:bg-accent-900/20 text-accent-600 dark:text-accent-400 rounded-full">
                  {frontmatter.category}
                </span>
              </>
            )}
          </div>
          
          <h1 className="text-3xl sm:text-4xl font-bold mb-6 article-title">{frontmatter.title}</h1>
          
          {frontmatter.excerpt && (
            <p className="text-lg text-gray-600 dark:text-gray-300 leading-relaxed mb-6 italic">
              {frontmatter.excerpt}
            </p>
          )}
          
          {frontmatter.tags && (
            <div className="flex flex-wrap gap-2 mb-8">
              {frontmatter.tags.map((tag: string) => (
                <span key={tag} className="px-3 py-1 text-xs font-medium bg-gray-100 dark:bg-gray-700 rounded-full">
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </section>
      
      {/* Cover Image */}
      {frontmatter.cover_image && (
        <div className="max-w-5xl mx-auto px-4">
          <img 
            src={frontmatter.cover_image} 
            alt={frontmatter.title}
            className="blog-cover-image"
          />
        </div>
      )}
      
      {/* Content */}
      <section className="py-12">
        <div className="max-w-4xl mx-auto px-4">
          <div 
            className="blog-content prose prose-lg dark:prose-invert max-w-none"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        </div>
      </section>
      
      {/* Footer */}
      <section className="py-12 border-t border-gray-200 dark:border-gray-800">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <p className="text-gray-500 dark:text-gray-400 italic">
            Published on {frontmatter.date}
          </p>
        </div>
      </section>
    </article>
  );
}

// 生成静态参数（可选，用于 SSG）
export async function generateStaticParams() {
  const contentDir = path.join(process.cwd(), 'content', 'blog');
  
  if (!fs.existsSync(contentDir)) {
    return [];
  }
  
  const files = fs.readdirSync(contentDir).filter(f => f.endsWith('.md'));
  
  return files.map(file => ({
    slug: file.replace('.md', ''),
  }));
}
