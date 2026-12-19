'use client';

import React, { useState, useEffect, useRef, useCallback, HTMLAttributes } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  ExternalLink,
  Lock,
  Smartphone,
  Monitor,
  Globe,
} from 'lucide-react';

const cn = (...classes: (string | undefined | null | false)[]) => {
  return classes.filter(Boolean).join(' ');
};

export interface GalleryItem {
  common: string;
  binomial?: string;
  category?: string;
  tags?: string[];
  href?: string;
  caseStudyHref?: string;
  liveUrl?: string;
  photo: {
    url: string;
    mobileUrl?: string;
    text: string;
    pos?: string;
    by?: string;
  };
}

export interface CircularGalleryProps extends HTMLAttributes<HTMLDivElement> {
  items: GalleryItem[];
  lang?: string;
  autoRotateSpeed?: number;
  interactiveDrag?: boolean;
  showControls?: boolean;
  byLabel?: string;
  viewCaseLabel?: string;
  rotateLeftTitle?: string;
  rotateRightTitle?: string;
  resetRotationTitle?: string;
}

const CircularGallery = React.forwardRef<HTMLDivElement, CircularGalleryProps>(
  (
    {
      items,
      lang = 'es',
      className,
      autoRotateSpeed = 0,
      interactiveDrag = true,
      showControls = true,
      byLabel = 'Métrica',
      viewCaseLabel = 'Ver caso',
      rotateLeftTitle = 'Proyecto anterior',
      rotateRightTitle = 'Proyecto siguiente',
      resetRotationTitle = 'Volver al inicio',
      ...props
    },
    ref
  ) => {
    const [activeIndex, setActiveIndex] = useState(0);
    const [dragOffset, setDragOffset] = useState(0);
    const [isDragging, setIsDragging] = useState(false);
    const [viewportIsMobile, setViewportIsMobile] = useState(false);
    const [deviceOverride, setDeviceOverride] = useState<'auto' | 'mobile' | 'desktop'>('auto');
    const [dimensions, setDimensions] = useState({
      cardWidth: 780,
      cardHeight: 480,
      perspective: 1600,
    });

    const isDraggingRef = useRef(false);
    const startXRef = useRef(0);
    const hasMovedRef = useRef(false);
    const dragOffsetRef = useRef(0);

    const total = items.length;
    const isPhoneFrame =
      deviceOverride === 'mobile' ? true : deviceOverride === 'desktop' ? false : viewportIsMobile;

    useEffect(() => {
      if (activeIndex >= total) {
        setActiveIndex(0);
      }
    }, [total, activeIndex]);

    useEffect(() => {
      const updateDimensions = () => {
        const w = window.innerWidth;
        const smallViewport = w < 640;
        setViewportIsMobile(smallViewport);

        const renderPhone =
          deviceOverride === 'mobile'
            ? true
            : deviceOverride === 'desktop'
            ? false
            : smallViewport;

        let cardW = 780;
        let cardH = 480;
        let perspective = 1600;

        if (renderPhone) {
          cardW = smallViewport ? Math.min(w - 56, 304) : 296;
          cardH = Math.round(cardW * 1.66);
          perspective = smallViewport ? 1200 : 1400;
        } else if (w < 1024) {
          cardW = Math.min(w - 80, 620);
          cardH = Math.round(cardW * 0.64);
          perspective = 1400;
        } else {
          cardW = Math.min(w - 180, 820);
          cardH = Math.round(cardW * 0.62);
          perspective = 1600;
        }

        setDimensions({
          cardWidth: cardW,
          cardHeight: cardH,
          perspective,
        });
      };

      updateDimensions();
      window.addEventListener('resize', updateDimensions);
      return () => window.removeEventListener('resize', updateDimensions);
    }, [deviceOverride]);

    const goToPrev = useCallback(() => {
      if (total <= 1) return;
      setActiveIndex((prev) => (prev - 1 + total) % total);
    }, [total]);

    const goToNext = useCallback(() => {
      if (total <= 1) return;
      setActiveIndex((prev) => (prev + 1) % total);
    }, [total]);

    const resetToFirst = useCallback(() => {
      setActiveIndex(0);
    }, []);

    useEffect(() => {
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
          return;
        }
        if (e.key === 'ArrowLeft') {
          goToPrev();
        } else if (e.key === 'ArrowRight') {
          goToNext();
        }
      };

      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }, [goToPrev, goToNext]);

    useEffect(() => {
      if (!autoRotateSpeed || autoRotateSpeed <= 0 || isDragging || total <= 1) return;
      const interval = setInterval(() => {
        goToNext();
      }, 7000);
      return () => clearInterval(interval);
    }, [autoRotateSpeed, isDragging, total, goToNext]);

    const handlePointerDown = (e: React.PointerEvent) => {
      if (!interactiveDrag || total <= 1) return;
      isDraggingRef.current = true;
      hasMovedRef.current = false;
      startXRef.current = e.clientX;
      dragOffsetRef.current = 0;
      setIsDragging(true);
      setDragOffset(0);
    };

    const handlePointerMove = (e: React.PointerEvent) => {
      if (!isDraggingRef.current) return;
      const currentDelta = e.clientX - startXRef.current;
      if (Math.abs(currentDelta) > 6) {
        hasMovedRef.current = true;
      }
      dragOffsetRef.current = currentDelta;
      setDragOffset(currentDelta);
    };

    const handlePointerUp = () => {
      if (!isDraggingRef.current) return;
      isDraggingRef.current = false;
      setIsDragging(false);

      const threshold = Math.min(55, dimensions.cardWidth * 0.16);
      const finalOffset = dragOffsetRef.current;

      if (finalOffset > threshold) {
        goToPrev();
      } else if (finalOffset < -threshold) {
        goToNext();
      }

      setDragOffset(0);
      dragOffsetRef.current = 0;
    };

    const { cardWidth, cardHeight, perspective } = dimensions;
    const uiLabels =
      lang === 'en'
        ? { mobile: 'Mobile', desktop: 'Desktop', live: 'Live', visitSite: 'Visit site', view: 'View', goTo: 'Go to project' }
        : lang === 'pt'
        ? { mobile: 'Celular', desktop: 'Desktop', live: 'No ar', visitSite: 'Visitar site', view: 'Ver', goTo: 'Ir ao projeto' }
        : { mobile: 'Móvil', desktop: 'Escritorio', live: 'En vivo', visitSite: 'Visitar sitio', view: 'Ver', goTo: 'Ir al proyecto' };

    return (
      <div
        ref={ref}
        role="region"
        aria-label="3D Portfolio Spotlight Showcase"
        className={cn(
          'relative w-full flex flex-col items-center justify-center select-none overflow-hidden touch-pan-y py-1',
          interactiveDrag ? 'cursor-grab active:cursor-grabbing' : '',
          className
        )}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        {...props}
      >
        {/* Subtle Warm Spotlight Behind Active Card */}
        <div
          className="absolute inset-0 pointer-events-none z-0"
          style={{
            background:
              'radial-gradient(ellipse 65% 55% at 50% 48%, rgba(249, 110, 3, 0.10), transparent 72%)',
          }}
        />

        {/* Responsive Device Indicator + Switcher (auto-matches device, switchable anytime) */}
        <div
          className="relative z-30 mb-3 inline-flex items-center gap-1 p-1 rounded-full bg-white/95 border border-[#E2D8CE] shadow-2xs"
          onPointerDown={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => setDeviceOverride('mobile')}
            className={cn(
              'inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-full text-[11px] font-mono font-semibold transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-1',
              isPhoneFrame
                ? 'bg-secondary text-primary shadow-2xs'
                : 'text-secondary/70 hover:text-secondary'
            )}
            aria-pressed={isPhoneFrame}
          >
            <Smartphone className={cn('w-3.5 h-3.5', isPhoneFrame ? 'text-[#f96e03]' : '')} />
            <span>{uiLabels.mobile}</span>
          </button>
          <button
            type="button"
            onClick={() => setDeviceOverride('desktop')}
            className={cn(
              'inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-full text-[11px] font-mono font-semibold transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-1',
              !isPhoneFrame
                ? 'bg-secondary text-primary shadow-2xs'
                : 'text-secondary/70 hover:text-secondary'
            )}
            aria-pressed={!isPhoneFrame}
          >
            <Monitor className={cn('w-3.5 h-3.5', !isPhoneFrame ? 'text-[#f96e03]' : '')} />
            <span>{uiLabels.desktop}</span>
          </button>
        </div>

        {/* 3D Stage Container */}
        <div
          className="relative z-10 w-full flex items-center justify-center pointer-events-none"
          style={{
            height: `${cardHeight + 12}px`,
            perspective: `${perspective}px`,
            perspectiveOrigin: '50% 50%',
            transformStyle: 'preserve-3d',
          }}
        >
          {items.map((item, i) => {
            let diff = i - activeIndex;
            if (diff > total / 2) diff -= total;
            if (diff < -total / 2) diff += total;

            const dragRatio = isDragging && cardWidth > 0 ? dragOffset / cardWidth : 0;
            const d = diff + dragRatio;
            const absD = Math.abs(d);

            if (absD > 2.2) {
              return null;
            }

            const isCenter = absD < 0.25;
            const isNeighbor = !isCenter && absD <= 1.25;

            let translateX = 0;
            let translateZ = 0;
            let rotateY = 0;
            let scale = 1.0;
            let opacity = 1.0;
            let zIndex = 30;

            if (viewportIsMobile) {
              // On mobile viewports, use a clean horizontal slide without peeking 3D side slabs
              const slideGap = cardWidth + 28;
              translateX = d * slideGap;
              translateZ = 0;
              rotateY = 0;
              scale = Math.max(0.9, 1.0 - Math.min(absD, 1) * 0.08);
              opacity = Math.max(0, 1.0 - absD * 1.35);
              zIndex = absD < 0.5 ? 30 : 20;
            } else {
              const flankSpacing = isPhoneFrame
                ? cardWidth * 1.12 + 34
                : cardWidth * 0.54 + 42;
              const maxAngle = isPhoneFrame ? 18 : 30;

              if (d > 0) {
                translateX = Math.min(d, 2.2) * flankSpacing;
                translateZ = -Math.min(d, 2) * (isPhoneFrame ? 140 : 190);
                rotateY = -Math.min(d, 1) * maxAngle;
                scale = Math.max(0.76, 1.0 - Math.min(d, 2) * 0.13);
                opacity = Math.max(0, 1.0 - Math.min(d, 2) * 0.46);
                zIndex = Math.round(30 - Math.min(d, 2) * 10);
              } else if (d < 0) {
                translateX = Math.max(d, -2.2) * flankSpacing;
                translateZ = -Math.min(-d, 2) * (isPhoneFrame ? 140 : 190);
                rotateY = Math.min(-d, 1) * maxAngle;
                scale = Math.max(0.76, 1.0 - Math.min(-d, 2) * 0.13);
                opacity = Math.max(0, 1.0 - Math.min(-d, 2) * 0.46);
                zIndex = Math.round(30 - Math.min(-d, 2) * 10);
              }
            }

            const activeImageUrl =
              isPhoneFrame && item.photo.mobileUrl ? item.photo.mobileUrl : item.photo.url;

            const hasCaseStudy = Boolean(item.caseStudyHref);
            const primaryHref = item.caseStudyHref || item.href || item.liveUrl;
            const primaryIsExternal = Boolean(primaryHref && primaryHref.startsWith('http'));
            const primaryLabel = hasCaseStudy ? viewCaseLabel : uiLabels.visitSite;
            const liveIsExternal = Boolean(
              item.liveUrl && item.liveUrl.startsWith('http') && item.liveUrl !== primaryHref
            );

            const domainDisplay = (item.liveUrl || primaryHref)
              ? (item.liveUrl || primaryHref || '').replace(/^https?:\/\//, '').replace(/\/$/, '')
              : `${item.common.toLowerCase().replace(/[^a-z0-9]/g, '')}.com`;

            const imageSizes = isPhoneFrame ? '320px' : '(max-width: 768px) 92vw, 820px';
            const shouldPrioritize = isCenter && i === 0;

            const cardFrame = (
              <div
                className={cn(
                  'relative w-full h-full overflow-hidden flex flex-col bg-[#161310] transition-all duration-300',
                  isPhoneFrame ? 'rounded-[30px] p-[5px]' : 'rounded-2xl md:rounded-3xl',
                  isCenter
                    ? isPhoneFrame
                      ? 'ring-2 ring-[#f96e03]/85 shadow-[0_24px_56px_-12px_rgba(20,17,14,0.42),0_10px_28px_-6px_rgba(249,110,3,0.18)]'
                      : 'border-2 border-[#f96e03] shadow-[0_22px_50px_-12px_rgba(30,24,16,0.34),0_8px_24px_-6px_rgba(249,110,3,0.22)]'
                    : 'border border-stone-700/40 shadow-[0_14px_30px_-8px_rgba(30,24,16,0.20)] brightness-[0.80]'
                )}
                style={{
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden',
                }}
              >
                <div
                  className={cn(
                    'relative w-full h-full overflow-hidden flex flex-col bg-stone-900',
                    isPhoneFrame ? 'rounded-[25px]' : ''
                  )}
                >
                {/* Device Header Chrome */}
                {isPhoneFrame ? (
                  <div className="bg-[#18130E] border-b border-white/10 px-3.5 py-2 flex items-center justify-between gap-2 shrink-0">
                    <span className="text-[10px] font-mono font-semibold text-stone-300 tracking-tight">
                      9:41
                    </span>
                    <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-black/80 border border-white/10">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                      <span className="text-[9px] font-mono text-stone-200 max-w-[115px] truncate">
                        {domainDisplay}
                      </span>
                    </div>
                    {item.category ? (
                      <span className="text-[8px] uppercase tracking-wider font-secondary font-bold px-1.5 py-0.5 rounded-full bg-[#f96e03]/20 text-[#ff9340] border border-[#f96e03]/35">
                        {item.category}
                      </span>
                    ) : (
                      <span className="w-6" />
                    )}
                  </div>
                ) : (
                  <div className="bg-[#FAF7F2] border-b border-[#E5DDD5] px-4 py-2.5 flex items-center justify-between gap-2.5 shrink-0">
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#ff5f56] border border-[#e0443e]/40" />
                      <span className="w-2.5 h-2.5 rounded-full bg-[#ffbd2e] border border-[#dea123]/40" />
                      <span className="w-2.5 h-2.5 rounded-full bg-[#27c93f] border border-[#1aab29]/40" />
                    </div>

                    <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#E5DDD5] text-[11px] font-mono text-secondary/80 shadow-2xs flex-1 min-w-0 max-w-xs md:max-w-sm truncate">
                      <Lock className="w-2.5 h-2.5 text-[#c2410c] shrink-0" />
                      <span className="truncate">{domainDisplay}</span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {item.category && (
                        <span className="text-[9px] uppercase tracking-wider font-secondary font-bold px-2 py-0.5 rounded-full bg-[#f96e03]/12 text-secondary border border-[#f96e03]/35">
                          {item.category}
                        </span>
                      )}
                      {liveIsExternal && isCenter && (
                        <a
                          href={item.liveUrl}
                          target="_blank"
                          rel="noreferrer"
                          onPointerDown={(e) => e.stopPropagation()}
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1 text-[11px] font-secondary font-bold px-2.5 py-1 rounded-full bg-white border border-[#E2D8CE] text-secondary hover:border-[#f96e03] transition-colors shadow-2xs"
                        >
                          <Globe className="w-3 h-3 text-[#c2410c]" />
                          <span>{uiLabels.live}</span>
                        </a>
                      )}
                      {primaryHref && isCenter && (
                        primaryIsExternal ? (
                          <a
                            href={primaryHref}
                            target="_blank"
                            rel="noreferrer"
                            onPointerDown={(e) => e.stopPropagation()}
                            onClick={(e) => {
                              if (hasMovedRef.current) e.preventDefault();
                            }}
                            className="inline-flex items-center gap-1 text-[11px] font-secondary font-bold px-3 py-1 rounded-full bg-[#f96e03] text-stone-950 hover:bg-[#ff5100] transition-colors shadow-xs"
                          >
                            <span>{primaryLabel}</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        ) : (
                          <Link
                            href={primaryHref}
                            onPointerDown={(e) => e.stopPropagation()}
                            onClick={(e) => {
                              if (hasMovedRef.current) e.preventDefault();
                            }}
                            className="inline-flex items-center gap-1 text-[11px] font-secondary font-bold px-3 py-1 rounded-full bg-[#f96e03] text-stone-950 hover:bg-[#ff5100] transition-colors shadow-xs"
                          >
                            <span>{primaryLabel}</span>
                            <ExternalLink className="w-3 h-3" />
                          </Link>
                        )
                      )}
                    </div>
                  </div>
                )}

                {/* Screenshot Viewport */}
                <div className="relative w-full flex-1 overflow-hidden bg-stone-950 group">
                  {(() => {
                    const renderMedia = (interactive: boolean) =>
                      isPhoneFrame && !item.photo.mobileUrl ? (
                        <>
                          <Image
                            src={item.photo.url}
                            alt=""
                            aria-hidden="true"
                            fill
                            sizes={imageSizes}
                            unoptimized={item.photo.url.startsWith('http')}
                            loading={shouldPrioritize ? undefined : 'lazy'}
                            priority={shouldPrioritize}
                            className="object-cover object-top scale-110 blur-md opacity-40"
                          />
                          <Image
                            src={item.photo.url}
                            alt={item.photo.text}
                            fill
                            sizes={imageSizes}
                            unoptimized={item.photo.url.startsWith('http')}
                            loading={shouldPrioritize ? undefined : 'lazy'}
                            priority={shouldPrioritize}
                            className={cn(
                              'relative z-[1] object-contain object-center px-2',
                              interactive && 'transition-transform duration-700 group-hover:scale-[1.03]'
                            )}
                          />
                        </>
                      ) : (
                        <Image
                          src={activeImageUrl}
                          alt={item.photo.text}
                          fill
                          sizes={imageSizes}
                          unoptimized={activeImageUrl.startsWith('http')}
                          loading={shouldPrioritize ? undefined : 'lazy'}
                          priority={shouldPrioritize}
                          className={cn(
                            'object-cover object-top',
                            interactive && 'transition-transform duration-700 group-hover:scale-[1.03]'
                          )}
                        />
                      );

                    if (isCenter && primaryHref) {
                      return primaryIsExternal ? (
                        <a
                          href={primaryHref}
                          target="_blank"
                          rel="noreferrer"
                          className="relative block w-full h-full focus:outline-none"
                          aria-label={`${primaryLabel}: ${item.common}`}
                          onClick={(e) => {
                            if (hasMovedRef.current) e.preventDefault();
                          }}
                        >
                          {renderMedia(true)}
                        </a>
                      ) : (
                        <Link
                          href={primaryHref}
                          className="relative block w-full h-full focus:outline-none"
                          aria-label={`${primaryLabel}: ${item.common}`}
                          onClick={(e) => {
                            if (hasMovedRef.current) e.preventDefault();
                          }}
                        >
                          {renderMedia(true)}
                        </Link>
                      );
                    }

                    return renderMedia(false);
                  })()}

                  {/* Desktop bottom info overlay */}
                  {!isPhoneFrame && (
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 text-white bg-gradient-to-t from-stone-950/95 via-stone-950/80 to-transparent p-5 pt-12">
                      <div className="flex items-end justify-between gap-2.5">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap mb-1">
                            <h3 className="font-heading font-bold text-white truncate drop-shadow-sm text-xl md:text-2xl">
                              {item.common}
                            </h3>
                            {item.photo.by && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#f96e03]/25 border border-[#f96e03]/55 text-xs text-[#ff9340] font-semibold">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#f96e03]" />
                                <span className="truncate">{item.photo.by}</span>
                              </span>
                            )}
                          </div>

                          {item.binomial && (
                            <p className="text-stone-300 line-clamp-1 text-sm mb-2">
                              {item.binomial}
                            </p>
                          )}

                          {item.tags && item.tags.length > 0 && (
                            <div className="flex items-center gap-1 flex-wrap">
                              {item.tags.slice(0, 4).map((tag) => (
                                <span
                                  key={tag}
                                  className="text-xs font-mono px-2 py-0.5 rounded-md bg-white/15 text-stone-100 border border-white/10"
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Phone bottom solid caption bar (keeps 100% of screenshot unobstructed) */}
                {isPhoneFrame && (
                  <div className="shrink-0 bg-[#18130E] border-t border-white/10 px-3 py-2.5 text-white">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <h3 className="font-heading font-bold text-white truncate text-sm leading-tight">
                          {item.common}
                        </h3>
                        {item.photo.by && (
                          <span className="inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded-full bg-[#f96e03]/20 border border-[#f96e03]/45 text-[10px] text-[#ff9340] font-semibold">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#f96e03]" />
                            <span className="truncate">{item.photo.by}</span>
                          </span>
                        )}
                      </div>
                      {liveIsExternal && isCenter && (
                        <a
                          href={item.liveUrl}
                          target="_blank"
                          rel="noreferrer"
                          onPointerDown={(e) => e.stopPropagation()}
                          onClick={(e) => e.stopPropagation()}
                          className="shrink-0 inline-flex items-center justify-center w-7 h-7 rounded-full bg-white/10 border border-white/15 text-stone-200 hover:bg-white/20 transition-colors"
                          aria-label={`${uiLabels.live}: ${item.common}`}
                          title={uiLabels.live}
                        >
                          <Globe className="w-3.5 h-3.5 text-[#ff9340]" />
                        </a>
                      )}
                      {primaryHref && isCenter && (
                        primaryIsExternal ? (
                          <a
                            href={primaryHref}
                            target="_blank"
                            rel="noreferrer"
                            onPointerDown={(e) => e.stopPropagation()}
                            onClick={(e) => {
                              if (hasMovedRef.current) e.preventDefault();
                            }}
                            className="shrink-0 inline-flex items-center gap-1 text-[10px] font-secondary font-bold px-2.5 py-1.5 rounded-full bg-[#f96e03] text-stone-950 shadow-sm hover:bg-[#ff5100] transition-colors"
                          >
                            <span>{primaryLabel}</span>
                            <ExternalLink className="w-2.5 h-2.5" />
                          </a>
                        ) : (
                          <Link
                            href={primaryHref}
                            onPointerDown={(e) => e.stopPropagation()}
                            onClick={(e) => {
                              if (hasMovedRef.current) e.preventDefault();
                            }}
                            className="shrink-0 inline-flex items-center gap-1 text-[10px] font-secondary font-bold px-2.5 py-1.5 rounded-full bg-[#f96e03] text-stone-950 shadow-sm hover:bg-[#ff5100] transition-colors"
                          >
                            <span>{primaryLabel}</span>
                            <ExternalLink className="w-2.5 h-2.5" />
                          </Link>
                        )
                      )}
                    </div>
                  </div>
                )}
                </div>
              </div>
            );

            return (
              <div
                key={item.common + '-' + i}
                role="group"
                aria-label={item.common}
                className="absolute"
                style={{
                  width: `${cardWidth}px`,
                  height: `${cardHeight}px`,
                  left: '50%',
                  top: '50%',
                  marginLeft: `-${cardWidth / 2}px`,
                  marginTop: `-${cardHeight / 2}px`,
                  transform: `translateX(${translateX}px) translateZ(${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
                  opacity: opacity,
                  zIndex: zIndex,
                  pointerEvents: isCenter || isNeighbor ? 'auto' : 'none',
                  transition: isDragging
                    ? 'none'
                    : 'transform 0.35s cubic-bezier(0.2, 0.9, 0.3, 1), opacity 0.3s ease',
                }}
              >
                {!isCenter ? (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveIndex(i);
                    }}
                    className="w-full h-full text-left cursor-pointer focus:outline-none rounded-2xl"
                    aria-label={`${uiLabels.view} ${item.common}`}
                  >
                    {cardFrame}
                  </button>
                ) : (
                  cardFrame
                )}
              </div>
            );
          })}
        </div>

        {/* Floating Controls */}
        {showControls && total > 1 && (
          <div className="relative z-30 mt-5 sm:mt-6 flex items-center gap-1.5 sm:gap-2 bg-primary border border-[#E2D8CE] px-2.5 sm:px-4 py-1.5 rounded-full shadow-sm">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goToPrev();
              }}
              className="p-2 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full hover:bg-theme-5 active:bg-theme-1/20 text-secondary hover:text-[#c2410c] transition-all motion-reduce:transition-none cursor-pointer active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-1"
              aria-label={rotateLeftTitle}
              title={rotateLeftTitle}
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <span className="text-xs sm:text-sm font-mono font-bold text-secondary px-2">
              <span className="text-[#c2410c] font-bold">
                {String(activeIndex + 1).padStart(2, '0')}
              </span>
              {' / '}
              <span className="text-secondary/70">{String(total).padStart(2, '0')}</span>
            </span>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goToNext();
              }}
              className="p-2 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full hover:bg-theme-5 active:bg-theme-1/20 text-secondary hover:text-[#c2410c] transition-all motion-reduce:transition-none cursor-pointer active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-1"
              aria-label={rotateRightTitle}
              title={rotateRightTitle}
            >
              <ChevronRight className="w-5 h-5" />
            </button>

            <div className="w-px h-4 bg-[#E2D8CE] mx-0.5" />

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                resetToFirst();
              }}
              className="p-2 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full hover:bg-theme-5 active:bg-theme-1/20 text-secondary/70 hover:text-[#c2410c] transition-all motion-reduce:transition-none cursor-pointer active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-1"
              aria-label={resetRotationTitle}
              title={resetRotationTitle}
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Mobile sleek progress bar + Desktop sleek progress dots */}
        {total > 1 && (
          <>
            <div className="relative z-30 mt-3 flex sm:hidden items-center gap-2 w-48">
              <div className="h-1 flex-1 rounded-full bg-secondary/15 overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#f96e03] transition-all duration-300"
                  style={{ width: `${((activeIndex + 1) / total) * 100}%` }}
                />
              </div>
            </div>
            <div className="relative z-30 mt-2 hidden sm:flex items-center gap-0.5 max-w-full overflow-x-auto no-scrollbar px-4">
              {items.map((_, dotIdx) => (
                <button
                  key={dotIdx}
                  type="button"
                  onClick={() => setActiveIndex(dotIdx)}
                  className="p-2 min-h-[36px] flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-theme-1 rounded-full shrink-0"
                  aria-label={`${uiLabels.goTo} ${dotIdx + 1}`}
                  aria-current={dotIdx === activeIndex ? 'true' : undefined}
                >
                  <span
                    className={cn(
                      'transition-all duration-300 motion-reduce:transition-none rounded-full block',
                      dotIdx === activeIndex
                        ? 'w-5 h-1.5 bg-[#f96e03]'
                        : 'w-1.5 h-1.5 bg-secondary/25 hover:bg-secondary/50'
                    )}
                  />
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    );
  }
);

CircularGallery.displayName = 'CircularGallery';

export { CircularGallery };
