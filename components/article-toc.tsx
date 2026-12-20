'use client';

import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';

export interface TocItem {
  id: string;
  text: string;
  level: 2 | 3;
}

/**
 * Table of contents for long-form articles (guide + satellites).
 * Highlights the section the reader is currently in via an
 * IntersectionObserver. Reuses the site's `text-text` muted color
 * for the resting state and `text-accent` (theme-1) for the active
 * marker, so it sits with the rest of the design system.
 */
export function ArticleToc({
  items,
  title = 'Contents',
}: {
  items: TocItem[];
  title?: string;
}) {
  const [active, setActive] = useState<string | null>(items[0]?.id ?? null);

  useEffect(() => {
    if (items.length === 0) return;
    const observer = new IntersectionObserver(
      (entries) => {
        // Pick the section closest to the top of the viewport.
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: '-18% 0px -70% 0px', threshold: [0, 1] },
    );
    for (const item of items) {
      const el = document.getElementById(item.id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [items]);

  if (items.length === 0) return null;

  return (
    <nav aria-label={title} className="sticky top-24">
      <p className="text-[11px] uppercase tracking-widest text-secondary font-secondary font-bold mb-3">
        {title}
      </p>
      <ol className="space-y-1.5 border-l border-[#E2D8CE]">
        {items.map((item) => {
          const isActive = active === item.id;
          return (
            <li
              key={item.id}
              className={cn(
                'relative pl-3 -ml-px border-l-2 transition-colors',
                isActive ? 'border-[#f96e03]' : 'border-transparent',
              )}
            >
              <a
                href={`#${item.id}`}
                className={cn(
                  'block text-xs leading-snug py-1 transition-colors',
                  item.level === 3 ? 'pl-2.5 text-[11px]' : 'font-medium',
                  isActive ? 'text-[#c2410c] font-bold' : 'text-text hover:text-secondary',
                )}
              >
                {item.text}
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
