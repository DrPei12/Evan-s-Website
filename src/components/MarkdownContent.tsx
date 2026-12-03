import React from 'react';
import ReactMarkdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import rehypeSanitize, { defaultSchema } from 'rehype-sanitize';
import remarkGfm from 'remark-gfm';
import MermaidDiagram from './MermaidDiagram';
import AnimatedDiagram from './AnimatedDiagram';

interface GitHubContext {
  owner: string;
  repo: string;
  branch: string;
  readmePath: string;
}

interface MarkdownContentProps {
  markdown: string;
  githubContext?: GitHubContext;
  className?: string;
}

type MarkdownTreeNode = {
  children?: unknown[];
  properties?: {
    className?: string | string[];
  };
  value?: unknown;
};

type MarkdownDivProps = React.HTMLAttributes<HTMLDivElement> & {
  align?: string;
};

type MarkdownVideoProps = React.VideoHTMLAttributes<HTMLVideoElement> & {
  children?: React.ReactNode;
};

const sanitizeSchema = {
  ...defaultSchema,
  tagNames: [...(defaultSchema.tagNames ?? []), 'video', 'source'],
  attributes: {
    ...defaultSchema.attributes,
    a: [
      ...(defaultSchema.attributes?.a ?? []),
      'target',
      'rel',
    ],
    code: [
      ...(defaultSchema.attributes?.code ?? []),
      ['className', /^language-[\w-]+$/],
    ],
    div: [...(defaultSchema.attributes?.div ?? []), 'align'],
    img: [
      ...(defaultSchema.attributes?.img ?? []),
      'src',
      'alt',
      'title',
      'width',
      'height',
    ],
    video: ['controls', 'preload', 'playsInline', 'src', 'title', 'width', 'height'],
    source: ['src', 'type'],
  },
  protocols: {
    ...defaultSchema.protocols,
    src: ['http', 'https'],
  },
};

function isAbsoluteUrl(url: string) {
  return /^(https?:|mailto:|tel:)/i.test(url);
}

function getPosixDirectory(value: string) {
  const normalized = value.replace(/\\/g, '/');
  const lastSlashIndex = normalized.lastIndexOf('/');

  return lastSlashIndex === -1 ? '' : normalized.slice(0, lastSlashIndex);
}

function normalizePosixPath(value: string) {
  const parts: string[] = [];

  value.replace(/\\/g, '/').split('/').forEach((part) => {
    if (!part || part === '.') {
      return;
    }

    if (part === '..') {
      parts.pop();
      return;
    }

    parts.push(part);
  });

  return parts.join('/');
}

function resolveGitHubUrl(url: string, githubContext: GitHubContext, useRaw: boolean) {
  if (!url || isAbsoluteUrl(url) || url.startsWith('#')) {
    return url;
  }

  const readmeDirectory = getPosixDirectory(githubContext.readmePath);
  const relativePath = url.startsWith('/')
    ? normalizePosixPath(url.slice(1))
    : normalizePosixPath(`${readmeDirectory}/${url}`);

  if (useRaw) {
    return `https://raw.githubusercontent.com/${githubContext.owner}/${githubContext.repo}/${githubContext.branch}/${relativePath}`;
  }

  return `https://github.com/${githubContext.owner}/${githubContext.repo}/blob/${githubContext.branch}/${relativePath}`;
}

function toMarkdownTreeNode(node: unknown): MarkdownTreeNode | null {
  if (!node || typeof node !== 'object') {
    return null;
  }

  return node as MarkdownTreeNode;
}

export default function MarkdownContent({ markdown, githubContext, className }: MarkdownContentProps) {
  const getMermaidChartFromPreNode = (node: unknown) => {
    const preNode = toMarkdownTreeNode(node);
    const codeNode = toMarkdownTreeNode(preNode?.children?.[0]);
    const classNames = codeNode?.properties?.className;
    const normalizedClassNames = Array.isArray(classNames)
      ? classNames
      : typeof classNames === 'string'
        ? [classNames]
        : [];

    if (!normalizedClassNames.some((name) => typeof name === 'string' && name.includes('language-mermaid'))) {
      return null;
    }

    const value = codeNode?.children
      ?.map((child) => {
        const childNode = toMarkdownTreeNode(child);
        return typeof childNode?.value === 'string' ? childNode.value : '';
      })
      .join('')
      .replace(/\n$/, '');

    return value || null;
  };

  return (
    <div className={['markdown-content text-gray-700 dark:text-gray-300', className].filter(Boolean).join(' ')}>
      <ReactMarkdown
        rehypePlugins={[rehypeRaw, [rehypeSanitize, sanitizeSchema]]}
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children }) => <h1 className="text-3xl font-bold mt-10 mb-4 text-gray-900 dark:text-white">{children}</h1>,
          h2: ({ children }) => <h2 className="text-2xl font-bold mt-10 mb-4 text-gray-900 dark:text-white">{children}</h2>,
          h3: ({ children }) => <h3 className="text-xl font-semibold mt-8 mb-3 text-gray-900 dark:text-white">{children}</h3>,
          h4: ({ children }) => <h4 className="text-lg font-semibold mt-6 mb-2 text-gray-900 dark:text-white">{children}</h4>,
          p: ({ children }) => <p className="mb-5 leading-8">{children}</p>,
          div: ({ children, align, className, ...props }: MarkdownDivProps) => {
            const normalizedAlign = typeof align === 'string' ? align : '';

            return (
              <div
                {...props}
                className={['my-6', className, normalizedAlign === 'center' ? 'text-center' : '']
                  .filter(Boolean)
                  .join(' ')}
              >
                {children}
              </div>
            );
          },
          strong: ({ children }) => <strong className="font-semibold text-gray-900 dark:text-white">{children}</strong>,
          em: ({ children }) => <em className="italic">{children}</em>,
          ul: ({ children }) => <ul className="mb-6 ml-6 list-disc space-y-2">{children}</ul>,
          ol: ({ children }) => <ol className="mb-6 ml-6 list-decimal space-y-2">{children}</ol>,
          li: ({ children }) => <li className="leading-8">{children}</li>,
          blockquote: ({ children }) => (
            <blockquote className="my-6 rounded-2xl border border-gray-200 bg-gray-50 px-6 py-4 italic text-gray-700 dark:border-gray-700 dark:bg-gray-800/80 dark:text-gray-200">
              {children}
            </blockquote>
          ),
          a: ({ href = '', children }) => {
            const resolvedHref = typeof href === 'string' ? href : String(href);

            return (
            <a
              href={githubContext ? resolveGitHubUrl(resolvedHref, githubContext, false) : resolvedHref}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-accent-600 underline decoration-accent-200 underline-offset-4 transition-colors hover:text-accent-700 dark:text-accent-400 dark:decoration-accent-700 dark:hover:text-accent-300"
            >
              {children}
            </a>
            );
          },
          img: ({ src = '', alt = '' }) => {
            const resolvedSrc = typeof src === 'string' ? src : String(src);
            const isWideArchitectureDiagram = [
              '/images/blog/harness-engineering/harness-architecture-diagram.png',
              '/images/blog/lidar-causal-world-model/causal-lidar-world-model-architecture.svg',
            ].some((imagePath) => resolvedSrc.includes(imagePath));

            if (isWideArchitectureDiagram) {
              return (
                <span className="my-10 block overflow-hidden rounded-2xl border border-gray-200 bg-white p-3 shadow-sm dark:border-gray-700 dark:bg-gray-900">
                  <span className="block overflow-x-auto">
                    <img
                      src={githubContext ? resolveGitHubUrl(resolvedSrc, githubContext, true) : resolvedSrc}
                      alt={alt}
                      className="block h-auto min-w-[48rem] rounded-xl sm:min-w-0 sm:w-full"
                    />
                  </span>
                </span>
              );
            }

            // Inline SVG diagrams so their animation can be scroll-triggered (plays on
            // enter-viewport, not on page load). Skip in GitHub-preview mode where the
            // asset lives on a cross-origin raw URL that client fetch can't read.
            if (!githubContext && resolvedSrc.toLowerCase().endsWith('.svg')) {
              return <AnimatedDiagram src={resolvedSrc} alt={alt} />;
            }

            return (
              <img
                src={githubContext ? resolveGitHubUrl(resolvedSrc, githubContext, true) : resolvedSrc}
                alt={alt}
                className="my-8 mx-auto block h-auto max-h-[28rem] max-w-full rounded-2xl border border-gray-200 shadow-sm dark:border-gray-700"
              />
            );
          },
          video: ({ children, controls, preload, playsInline, ...props }: MarkdownVideoProps) => (
            <video
              {...props}
              controls={controls ?? true}
              preload={preload ?? 'metadata'}
              playsInline={playsInline ?? true}
              className="my-8 w-full rounded-2xl border border-gray-200 shadow-sm dark:border-gray-700"
            >
              {children}
            </video>
          ),
          source: (props: React.SourceHTMLAttributes<HTMLSourceElement>) => <source {...props} />,
          code: ({ className, children }) => {
            const isInline = !className || !className.includes('language-');

            if (isInline) {
              return (
                <code className="rounded-md bg-gray-100 px-1.5 py-0.5 font-mono text-sm text-pink-700 dark:bg-gray-800 dark:text-pink-300">
                  {children}
                </code>
              );
            }

            return (
              <code className={`${className} block overflow-x-auto rounded-2xl bg-gray-950 p-4 font-mono text-sm text-gray-100`}>
                {children}
              </code>
            );
          },
          pre: ({ children, node }) => {
            const mermaidChart = getMermaidChartFromPreNode(node);

            if (mermaidChart) {
              return <MermaidDiagram chart={mermaidChart} />;
            }

            return (
              <pre className="my-6 overflow-x-auto rounded-2xl bg-gray-950 p-4 text-sm text-gray-100 shadow-sm">
                {children}
              </pre>
            );
          },
          table: ({ children }) => (
            <div className="my-8 overflow-x-auto rounded-2xl border border-gray-200 dark:border-gray-700">
              <table className="min-w-full divide-y divide-gray-200 text-left text-sm dark:divide-gray-700">
                {children}
              </table>
            </div>
          ),
          thead: ({ children }) => <thead className="bg-gray-50 dark:bg-gray-800">{children}</thead>,
          tbody: ({ children }) => <tbody className="divide-y divide-gray-200 dark:divide-gray-700">{children}</tbody>,
          tr: ({ children }) => <tr>{children}</tr>,
          th: ({ children }) => <th className="px-4 py-3 font-semibold text-gray-900 dark:text-white">{children}</th>,
          td: ({ children }) => <td className="px-4 py-3 align-top">{children}</td>,
          hr: () => <hr className="my-10 border-gray-200 dark:border-gray-700" />,
        }}
      >
        {markdown}
      </ReactMarkdown>
    </div>
  );
}
