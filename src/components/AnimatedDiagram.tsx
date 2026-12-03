'use client';

import React, { useEffect, useRef } from 'react';

interface AnimatedDiagramProps {
  src: string;
  alt: string;
}

/**
 * Renders an architecture-diagram SVG so its internal CSS animation plays
 * only when the diagram scrolls into view — not on page load.
 *
 * An `<img src="...svg">` is a sandbox: the SVG can't see the page scroll, so its
 * CSS keyframes start the moment the image renders. To scroll-gate it we inline the
 * SVG inside a Shadow DOM (isolating its styles so multiple diagrams can't collide on
 * shared class/keyframe names) and disable all animation until an IntersectionObserver
 * marks the host as `.playing`.
 *
 * Safety: the gate only toggles `animation` on/off. Because every diagram SVG's base
 * (non-animated) state is the complete, fully-visible figure, the pre-play / no-JS /
 * reduced-motion state always shows the whole diagram — never a blank.
 */
export default function AnimatedDiagram({ src, alt }: AnimatedDiagramProps) {
  const hostRef = useRef<HTMLSpanElement>(null);
  const shadowRef = useRef<ShadowRoot | null>(null);
  const wrapRef = useRef<HTMLElement | null>(null);

  // Fetch the SVG markup and inline it into an isolated shadow root.
  useEffect(() => {
    const host = hostRef.current;
    if (!host || typeof host.attachShadow !== 'function') return;

    if (!shadowRef.current) {
      try {
        shadowRef.current = host.attachShadow({ mode: 'open' });
      } catch {
        return; // already attached or unsupported — keep the <img> fallback
      }
    }
    const shadow = shadowRef.current;
    let cancelled = false;

    fetch(src)
      .then((res) => (res.ok ? res.text() : Promise.reject(new Error(String(res.status)))))
      .then((svgText) => {
        if (cancelled || !shadow || !svgText.includes('<svg')) return;
        shadow.innerHTML = `<style>
          :host { display: block; }
          .wrap { width: 100%; }
          .wrap svg { width: 100%; height: auto; display: block; }
          /* Until .playing: no animation -> elements rest at their complete base state. */
          .wrap:not(.playing) svg * { animation: none !important; }
          @media (prefers-reduced-motion: reduce) {
            .wrap svg * { animation: none !important; }
          }
        </style><div class="wrap">${svgText}</div>`;
        wrapRef.current = shadow.querySelector('.wrap');
      })
      .catch(() => {
        /* network/parse failure — the light-DOM <img> fallback stays visible */
      });

    return () => {
      cancelled = true;
    };
  }, [src]);

  // Play (and replay) the animation when the diagram enters the viewport.
  useEffect(() => {
    const host = hostRef.current;
    if (!host || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const wrap = wrapRef.current;
        if (!wrap) return;
        for (const entry of entries) {
          if (entry.isIntersecting) {
            // Restart from 0%: drop the class, force reflow, re-add it.
            wrap.classList.remove('playing');
            void (wrap as HTMLElement).offsetWidth;
            wrap.classList.add('playing');
          } else {
            wrap.classList.remove('playing');
          }
        }
      },
      { threshold: 0.25 }
    );
    observer.observe(host);
    return () => observer.disconnect();
  }, []);

  return (
    <span className="my-8 block w-full overflow-hidden rounded-2xl border border-gray-200 bg-white p-2 shadow-sm dark:border-gray-700 dark:bg-gray-900">
      <span ref={hostRef} className="block" role="img" aria-label={alt}>
        {/* SSR / no-JS / pre-hydration fallback — hidden once the shadow root mounts. */}
        <img src={src} alt={alt} className="block h-auto w-full" />
      </span>
    </span>
  );
}
