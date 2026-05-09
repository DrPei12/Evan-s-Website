'use client';

import { useEffect, useMemo, useState } from 'react';
import { useTheme } from 'next-themes';

interface MermaidDiagramProps {
  chart: string;
}

function sanitizeSvg(svgMarkup: string) {
  const document = new DOMParser().parseFromString(svgMarkup, 'image/svg+xml');

  document
    .querySelectorAll('script, foreignObject, iframe, object, embed')
    .forEach((element) => element.remove());

  document.querySelectorAll('*').forEach((element) => {
    for (const attribute of Array.from(element.attributes)) {
      const value = attribute.value.trim().toLowerCase();

      if (
        attribute.name.toLowerCase().startsWith('on') ||
        value.startsWith('javascript:')
      ) {
        element.removeAttribute(attribute.name);
      }
    }
  });

  return new XMLSerializer().serializeToString(document.documentElement);
}

export default function MermaidDiagram({ chart }: MermaidDiagramProps) {
  const { resolvedTheme } = useTheme();
  const [svg, setSvg] = useState('');
  const [error, setError] = useState('');
  const diagramId = useMemo(() => `mermaid-${Math.random().toString(36).slice(2, 10)}`, []);

  useEffect(() => {
    let isActive = true;

    async function renderDiagram() {
      try {
        const mermaid = (await import('mermaid')).default;

        mermaid.initialize({
          startOnLoad: false,
          securityLevel: 'strict',
          theme: resolvedTheme === 'dark' ? 'dark' : 'default',
        });

        const { svg: renderedSvg } = await mermaid.render(diagramId, chart);

        if (isActive) {
          setSvg(sanitizeSvg(renderedSvg));
          setError('');
        }
      } catch (renderError) {
        if (isActive) {
          setError(renderError instanceof Error ? renderError.message : 'Unable to render Mermaid diagram.');
          setSvg('');
        }
      }
    }

    renderDiagram();

    return () => {
      isActive = false;
    };
  }, [chart, diagramId, resolvedTheme]);

  if (error) {
    return (
      <div className="my-8 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-100">
        Mermaid diagram failed to render: {error}
      </div>
    );
  }

  if (!svg) {
    return (
      <div className="my-8 rounded-2xl border border-gray-200 bg-white p-6 text-sm text-gray-500 shadow-sm dark:border-gray-700 dark:bg-gray-900 dark:text-gray-400">
        Rendering architecture diagram...
      </div>
    );
  }

  return (
    <div className="my-8 overflow-x-auto rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-900">
      <div
        className="min-w-[42rem] [&>svg]:h-auto [&>svg]:max-w-none [&>svg]:min-w-full"
        dangerouslySetInnerHTML={{ __html: svg }}
      />
    </div>
  );
}
