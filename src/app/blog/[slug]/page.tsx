import fs from 'fs';
import path from 'path';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import remarkGfm from 'remark-gfm';

// 解析 frontmatter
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
      } else if (value) {
        result[key] = value.replace(/^"|"$/g, '');
      }
    }
  });
  
  return result;
}

// 移除 frontmatter 获取正文
function getMarkdownBody(content: string): string {
  return content.replace(/^---\r?\n[\s\S]*?\r?\n---/, '');
}

function stripLeadingMarkdownTitle(markdown: string, title: string): string {
  const lines = markdown.split(/\r?\n/);
  const firstContentLine = lines.findIndex(line => line.trim().length > 0);

  if (firstContentLine === -1) return markdown;

  const headingMatch = lines[firstContentLine].match(/^#\s+(.+)$/);
  if (!headingMatch || headingMatch[1].trim() !== title.trim()) {
    return markdown;
  }

  const remainingLines = lines.slice(firstContentLine + 1);
  while (remainingLines[0]?.trim() === '') {
    remainingLines.shift();
  }

  return remainingLines.join('\n');
}

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params;
  const contentDir = path.join(process.cwd(), 'content', 'blog');
  const filePath = path.join(contentDir, `${slug}.md`);
  
  // 如果文件不存在
  if (!fs.existsSync(filePath)) {
    return (
      <div className="pt-20 min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="max-w-4xl mx-auto px-4 py-20">
          <Link href="/blog" className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white mb-8">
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

  const rawMarkdown = getMarkdownBody(content).trim();
  const markdown = stripLeadingMarkdownTitle(rawMarkdown, String(frontmatter.title || slug));
  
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
          <div className="blog-content">
            <ReactMarkdown 
              rehypePlugins={[rehypeRaw]}
              remarkPlugins={[remarkGfm]}
              components={{
                // Headers
                h1: ({children}) => <h1 className="text-3xl font-bold mt-8 mb-4">{children}</h1>,
                h2: ({children}) => <h2 className="text-2xl font-bold mt-8 mb-3">{children}</h2>,
                h3: ({children}) => <h3 className="text-xl font-semibold mt-6 mb-2">{children}</h3>,
                h4: ({children}) => <h4 className="text-lg font-semibold mt-4 mb-2">{children}</h4>,
                
                div: ({children}) => <div className="my-6">{children}</div>,

                // Paragraphs
                p: ({children}) => <p className="mb-4 leading-relaxed">{children}</p>,
                
                // Emphasis
                strong: ({children}) => <strong className="font-semibold text-gray-800 dark:text-gray-200">{children}</strong>,
                em: ({children}) => <em className="italic">{children}</em>,
                
                // Lists
                ul: ({children}) => <ul className="list-disc list-inside mb-4 ml-4">{children}</ul>,
                ol: ({children}) => <ol className="list-decimal list-inside mb-4 ml-4">{children}</ol>,
                li: ({children}) => <li className="mb-1">{children}</li>,
                
                // Blockquote with card style
                blockquote: ({children}) => (
                  <blockquote className="blog-quote">
                    {children}
                  </blockquote>
                ),
                
                // Links
                a: ({href, children}) => (
                  <a href={href} className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 underline">
                    {children}
                  </a>
                ),
                
                // Images
                img: ({src, alt}) => (
                  <img src={src} alt={alt || ''} className="blog-inline-image" />
                ),

                video: ({children, ...props}: any) => (
                  <video
                    {...props}
                    controls={props.controls ?? true}
                    preload={props.preload ?? 'metadata'}
                    playsInline={props.playsInline ?? true}
                    className="my-8 w-full rounded-2xl border border-gray-200 shadow-sm dark:border-gray-700"
                  >
                    {children}
                  </video>
                ),

                source: ({...props}: any) => <source {...props} />,
                
                // Code blocks
                code: ({className, children}) => {
                  const isInline = !className || !className.includes('language-');
                  if (isInline) {
                    return <code className="bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 rounded text-sm text-red-600 dark:text-red-400 font-mono">{children}</code>;
                  }
                  return (
                    <code className={`${className} block bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto font-mono text-sm my-4`}>
                      {children}
                    </code>
                  );
                },
                
                // Pre blocks (code blocks)
                pre: ({children}) => (
                  <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto my-4">
                    {children}
                  </pre>
                ),
                
                // Tables
                table: ({children}) => (
                  <div className="overflow-x-auto my-6">
                    <table className="blog-table">
                      {children}
                    </table>
                  </div>
                ),
                thead: ({children}) => <thead className="bg-gray-100 dark:bg-gray-800">{children}</thead>,
                tbody: ({children}) => <tbody>{children}</tbody>,
                tr: ({children}) => <tr className="border-b border-gray-200 dark:border-gray-700">{children}</tr>,
                th: ({children}) => <th className="px-4 py-3 text-left font-semibold">{children}</th>,
                td: ({children}) => <td className="px-4 py-3">{children}</td>,
                
                // Horizontal rule
                hr: () => <hr className="my-8 border-gray-300 dark:border-gray-700" />,
                
                // Line breaks
                br: () => <br />,
              }}
            >
              {markdown}
            </ReactMarkdown>
          </div>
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

// 生成静态参数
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
