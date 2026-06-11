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
          theme: 'base',
          htmlLabels: false,
          flowchart: {
            curve: 'basis',
            nodeSpacing: 54,
            padding: 18,
            rankSpacing: 68,
          },
          themeVariables: {
            background: resolvedTheme === 'dark' ? '#111827' : '#ffffff',
            clusterBkg: resolvedTheme === 'dark' ? '#111827' : '#f8fafc',
            clusterBorder: resolvedTheme === 'dark' ? '#334155' : '#cbd5e1',
            edgeLabelBackground: resolvedTheme === 'dark' ? '#111827' : '#ffffff',
            fontFamily: 'Inter, ui-sans-serif, system-ui, sans-serif',
            fontSize: '16px',
            lineColor: resolvedTheme === 'dark' ? '#94a3b8' : '#475569',
            mainBkg: resolvedTheme === 'dark' ? '#1f2937' : '#ffffff',
            primaryBorderColor: resolvedTheme === 'dark' ? '#60a5fa' : '#2563eb',
            primaryColor: resolvedTheme === 'dark' ? '#1e3a8a' : '#dbeafe',
            primaryTextColor: resolvedTheme === 'dark' ? '#eff6ff' : '#172554',
            textColor: resolvedTheme === 'dark' ? '#e5e7eb' : '#0f172a',
          },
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
      <div
        role="status"
        aria-label="Rendering diagram"
        className="my-8 h-44 animate-pulse rounded-2xl border border-gray-200 bg-gray-100 shadow-sm dark:border-gray-700 dark:bg-gray-800"
      >
        <span className="sr-only">Rendering diagram</span>
      </div>
    );
  }

  return (
    <figure
      aria-label="Rendered Mermaid architecture diagram"
      className="my-10 overflow-x-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-950"
    >
      <div
        className="min-w-[56rem] [&>svg]:h-auto [&>svg]:max-w-none [&>svg]:min-w-full"
        dangerouslySetInnerHTML={{ __html: svg }}
      />
    </figure>
  );
}
