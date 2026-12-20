'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  Workflow,
  LayoutGrid,
  Code2,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const SQRT_5000 = Math.sqrt(5000);

export type StaggerServiceIcon = 'ai' | 'ui' | 'web';

export interface StaggerServiceItem {
  id: string;
  indexLabel: string;
  title: string;
  desc: string;
  href: string;
  tags: string[];
  icon: StaggerServiceIcon;
}

interface StaggerServicesProps {
  items: StaggerServiceItem[];
  exploreLabel: string;
  prevLabel: string;
  nextLabel: string;
}

const ICON_MAP: Record<StaggerServiceIcon, React.ReactNode> = {
  ai: <Workflow className="w-6 h-6" aria-hidden="true" />,
  ui: <LayoutGrid className="w-6 h-6" aria-hidden="true" />,
  web: <Code2 className="w-6 h-6" aria-hidden="true" />,
};

interface ServiceCardProps {
  position: number;
  item: StaggerServiceItem;
  handleMove: (steps: number) => void;
  cardSize: number;
  exploreLabel: string;
}

const ServiceCard: React.FC<ServiceCardProps> = ({
  position,
  item,
  handleMove,
  cardSize,
  exploreLabel,
}) => {
  const isCenter = position === 0;

  return (
    <div
      role="button"
      tabIndex={0}
      aria-pressed={isCenter}
      onClick={() => {
        if (!isCenter) handleMove(position);
      }}
      onKeyDown={(e) => {
        if (!isCenter && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          handleMove(position);
        }
      }}
      className={cn(
        'absolute left-1/2 top-1/2 border-2 p-6 sm:p-8 transition-all duration-500 ease-in-out flex flex-col justify-between select-none',
        isCenter
          ? 'z-20 bg-[#1E1810] text-[#F8F5F4] border-[#f96e03] cursor-default'
          : 'z-10 bg-white text-[#1E1810] border-[#1E1810]/15 hover:border-[#f96e03]/60 cursor-pointer opacity-90 hover:opacity-100'
      )}
      style={{
        width: cardSize,
        height: cardSize,
        clipPath:
          'polygon(50px 0%, calc(100% - 50px) 0%, 100% 50px, 100% 100%, calc(100% - 50px) 100%, 50px 100%, 0 100%, 0 0)',
        transform: `
          translate(-50%, -50%)
          translateX(${(cardSize / 1.38) * position}px)
          translateY(${isCenter ? -42 : 14}px)
          rotate(${isCenter ? 0 : position > 0 ? 2.5 : -2.5}deg)
        `,
        boxShadow: isCenter
          ? '0px 10px 0px 4px rgba(249, 110, 3, 0.22)'
          : '0px 6px 20px -8px rgba(30, 24, 16, 0.12)',
      }}
    >
      {/* Diagonal corner fold line */}
      <span
        className={cn(
          'absolute block origin-top-right rotate-45 pointer-events-none',
          isCenter ? 'bg-[#f96e03]' : 'bg-[#1E1810]/15'
        )}
        style={{
          right: -2,
          top: 48,
          width: SQRT_5000,
          height: 2,
        }}
      />

      {/* Top: Icon + Step Index */}
      <div>
        <div className="flex items-center justify-between mb-4 pr-8">
          <div
            className={cn(
              'w-12 h-12 flex items-center justify-center border-2 transition-colors',
              isCenter
                ? 'bg-[#f96e03] text-[#1E1810] border-[#f96e03]'
                : 'bg-[#F8F5F4] text-[#f96e03] border-[#1E1810]/12'
            )}
            style={{
              boxShadow: isCenter
                ? '3px 3px 0px rgba(248, 245, 244, 0.25)'
                : '3px 3px 0px rgba(30, 24, 16, 0.08)',
            }}
          >
            {ICON_MAP[item.icon]}
          </div>

          <span
            className={cn(
              'font-mono text-xs font-bold tracking-widest',
              isCenter ? 'text-[#f96e03]' : 'text-[#575250]'
            )}
          >
            {item.indexLabel}
          </span>
        </div>

        <h3
          className={cn(
            'font-heading text-xl sm:text-2xl font-bold mb-2.5 leading-snug',
            isCenter ? 'text-[#F8F5F4]' : 'text-[#1E1810]'
          )}
        >
          {item.title}
        </h3>

        <p
          className={cn(
            'text-xs sm:text-sm leading-relaxed line-clamp-4',
            isCenter ? 'text-[#F8F5F4]/80' : 'text-[#575250]'
          )}
        >
          {item.desc}
        </p>
      </div>

      {/* Bottom: Tech tags + Explore link */}
      <div>
        <div
          className={cn(
            'flex flex-wrap gap-1.5 pt-3 mb-3.5 border-t',
            isCenter ? 'border-white/15' : 'border-[#1E1810]/10'
          )}
        >
          {item.tags.map((tag) => (
            <span
              key={tag}
              className={cn(
                'text-[10px] font-mono px-2 py-0.5 border',
                isCenter
                  ? 'bg-white/10 text-[#F8F5F4] border-white/15'
                  : 'bg-[#F8F5F4] text-[#575250] border-[#1E1810]/10'
              )}
            >
              {tag}
            </span>
          ))}
        </div>

        <Link
          href={item.href}
          onClick={(e) => e.stopPropagation()}
          className={cn(
            'inline-flex items-center gap-1.5 text-xs font-secondary font-bold transition-all group/link',
            isCenter
              ? 'text-[#f96e03] hover:text-white'
              : 'text-[#1E1810] hover:text-[#f96e03]'
          )}
        >
          <span>{exploreLabel}</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover/link:translate-x-1 transition-transform" />
        </Link>
      </div>
    </div>
  );
};

export function StaggerServices({
  items,
  exploreLabel,
  prevLabel,
  nextLabel,
}: StaggerServicesProps) {
  const [cardSize, setCardSize] = useState(365);
  const [activeIndex, setActiveIndex] = useState(0); // Start with flagship service (AI Automation) centered

  const count = items.length;

  const handleMove = (steps: number) => {
    setActiveIndex((prev) => (((prev + steps) % count) + count) % count);
  };

  useEffect(() => {
    const updateSize = () => {
      const { matches } = window.matchMedia('(min-width: 640px)');
      setCardSize(matches ? 365 : 295);
    };

    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  // Compute signed shortest circular offset in [-1, 0, +1] for 3 cards
  const getRelativePosition = (index: number) => {
    let diff = index - activeIndex;
    const half = Math.floor(count / 2);
    if (diff > half) diff -= count;
    if (diff < -half) diff += count;
    return diff;
  };

  return (
    <div className="relative w-full overflow-hidden rounded-3xl bg-theme-5/60 border border-theme-9/60 h-[470px] sm:h-[520px]">
      {items.map((item, idx) => (
        <ServiceCard
          key={item.id}
          item={item}
          position={getRelativePosition(idx)}
          handleMove={handleMove}
          cardSize={cardSize}
          exploreLabel={exploreLabel}
        />
      ))}

      {/* Bottom Navigation Controls */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-3 z-30">
        <button
          type="button"
          onClick={() => handleMove(-1)}
          className="flex h-11 w-11 items-center justify-center bg-white text-[#1E1810] border-2 border-[#1E1810]/15 hover:bg-[#1E1810] hover:text-[#F8F5F4] hover:border-[#f96e03] transition-colors shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f96e03]"
          aria-label={prevLabel}
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-0.5 px-1">
          {items.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-label={item.title}
              aria-current={idx === activeIndex ? 'true' : undefined}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center cursor-pointer rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f96e03]"
            >
              <span
                className={cn(
                  'h-2 rounded-full transition-all duration-300 block',
                  idx === activeIndex
                    ? 'w-7 bg-[#f96e03]'
                    : 'w-2.5 bg-[#1E1810]/25 hover:bg-[#1E1810]/50'
                )}
              />
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => handleMove(1)}
          className="flex h-11 w-11 items-center justify-center bg-white text-[#1E1810] border-2 border-[#1E1810]/15 hover:bg-[#1E1810] hover:text-[#F8F5F4] hover:border-[#f96e03] transition-colors shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f96e03]"
          aria-label={nextLabel}
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
