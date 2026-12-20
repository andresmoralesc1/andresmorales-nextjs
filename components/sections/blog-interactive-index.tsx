'use client';

import { useMemo, useRef, useEffect, useState } from 'react';
import Image from 'next/image';
import { Search, X, Clock, ArrowRight, Bookmark, Terminal } from 'lucide-react';
import { TrackLink } from '@/components/track';
import type { BlogPostSummary } from '@/lib/blog';

type CategoryId = 'all' | 'ai' | 'web' | 'devops' | 'devlog';

interface BlogInteractiveIndexProps {
  posts: BlogPostSummary[];
  lang: 'es' | 'en' | 'pt';
  emptyLabel: string;
}

function isDevlogPost(p: BlogPostSummary): boolean {
  return (
    p.slug.startsWith('devlog-') ||
    p.tags.some((t) => /devlog|build\s*in\s*public/i.test(t))
  );
}

function matchesCategory(p: BlogPostSummary, cat: CategoryId): boolean {
  if (cat === 'all') return true;
  if (cat === 'devlog') return isDevlogPost(p);
  const blob = `${p.title} ${p.description} ${p.tags.join(' ')}`.toLowerCase();
  if (cat === 'ai') {
    return /\b(n8n|ia|ai|automatizaci[oó]n|automação|automation|agent|agente|openai|claude|chatbot|rag|llm)\b/i.test(blob);
  }
  if (cat === 'web') {
    return /\b(next\.?js|nextjs|react|tailwind|ui\/ux|ux|frontend|shopify|woocommerce|saas|typescript)\b/i.test(blob);
  }
  if (cat === 'devops') {
    return /\b(devops|linux|caddy|security|seguridad|docker|ufw|vps|hardening|nginx|fail2ban|backup)\b/i.test(blob);
  }
  return true;
}

function formatDate(dateStr: string, lang: 'es' | 'en' | 'pt'): string {
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString(
    lang === 'es' ? 'es-CO' : lang === 'pt' ? 'pt-BR' : 'en-US',
    { year: 'numeric', month: 'short', day: 'numeric' },
  );
}

export function BlogInteractiveIndex({
  posts,
  lang,
  emptyLabel,
}: BlogInteractiveIndexProps) {
  const [category, setCategory] = useState<CategoryId>('all');
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const inField =
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable;
      if (!inField && e.key === '/') {
        e.preventDefault();
        inputRef.current?.focus();
      } else if (target === inputRef.current && e.key === 'Escape') {
        setQuery('');
        inputRef.current?.blur();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const ui =
    lang === 'en'
      ? {
          all: 'All',
          ai: 'AI & Agents',
          web: 'Next.js & UI/UX',
          devops: 'DevOps & Security',
          devlog: 'DevLogs',
          featuredBadge: 'Latest Article',
          readMore: 'Read article',
          searchPlaceholder: 'Search articles, Claude, Next.js, DevOps...',
          searchAria: 'Search blog articles',
          clearSearch: 'Clear search',
          showing: (n: number, total: number) => `Showing ${n} of ${total} notes`,
          noMatchTitle: 'No articles match that filter',
          noMatchDesc: 'Try a different keyword or switch back to all notes.',
          resetBtn: 'Show all notes',
          minRead: 'min read',
        }
      : lang === 'pt'
      ? {
          all: 'Todos',
          ai: 'IA & Agentes',
          web: 'Next.js & UI/UX',
          devops: 'DevOps & Segurança',
          devlog: 'DevLogs',
          featuredBadge: 'Artigo Recente',
          readMore: 'Ler artigo',
          searchPlaceholder: 'Buscar artigos, Claude, Next.js, DevOps...',
          searchAria: 'Buscar artigos do blog',
          clearSearch: 'Limpar busca',
          showing: (n: number, total: number) => `Mostrando ${n} de ${total} notas`,
          noMatchTitle: 'Nenhum artigo encontrado',
          noMatchDesc: 'Tente outra palavra-chave ou volte para todas as notas.',
          resetBtn: 'Ver todas as notas',
          minRead: 'min de leitura',
        }
      : {
          all: 'Todos',
          ai: 'IA & Agentes',
          web: 'Next.js & UI/UX',
          devops: 'DevOps & Seguridad',
          devlog: 'DevLogs',
          featuredBadge: 'Artículo Destacado',
          readMore: 'Leer artículo',
          searchPlaceholder: 'Buscar artículos, Claude, Next.js, DevOps...',
          searchAria: 'Buscar artículos del blog',
          clearSearch: 'Limpiar búsqueda',
          showing: (n: number, total: number) => `Mostrando ${n} de ${total} notas`,
          noMatchTitle: 'No encontramos artículos con ese filtro',
          noMatchDesc: 'Prueba con otro término o vuelve a ver todas las notas.',
          resetBtn: 'Ver todas las notas',
          minRead: 'min de lectura',
        };

  const categories: Array<{ id: CategoryId; label: string; count: number }> = useMemo(
    () => [
      { id: 'all', label: ui.all, count: posts.length },
      { id: 'ai', label: ui.ai, count: posts.filter((p) => matchesCategory(p, 'ai')).length },
      { id: 'web', label: ui.web, count: posts.filter((p) => matchesCategory(p, 'web')).length },
      { id: 'devops', label: ui.devops, count: posts.filter((p) => matchesCategory(p, 'devops')).length },
      { id: 'devlog', label: ui.devlog, count: posts.filter((p) => matchesCategory(p, 'devlog')).length },
    ],
    [posts, ui.all, ui.ai, ui.web, ui.devops, ui.devlog],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((p) => {
      if (!matchesCategory(p, category)) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [posts, category, query]);

  if (posts.length === 0) {
    return (
      <div className="bg-primary border border-[#E2D8CE] rounded-2xl p-10 text-center">
        <p className="text-text italic">{emptyLabel}</p>
      </div>
    );
  }

  const showFeatured = category === 'all' && !query.trim() && filtered.length > 0;
  const featuredPost = showFeatured ? filtered[0] : null;
  const gridPosts = showFeatured ? filtered.slice(1) : filtered;

  return (
    <div className="space-y-8">
      {/* Control Bar: Topic Pills + Instant Search */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-[#E2D8CE]">
        <div className="flex flex-wrap items-center gap-2">
          {categories.map((cat) => {
            const active = category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[42px] rounded-full text-xs sm:text-sm font-secondary font-bold transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-1 ${
                  active
                    ? 'bg-secondary text-primary shadow-sm'
                    : 'bg-primary text-secondary border border-[#E2D8CE] hover:border-theme-1'
                }`}
              >
                <span>{cat.label}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded-full font-mono font-bold ${
                    active ? 'bg-theme-1 text-secondary' : 'bg-theme-5 text-text'
                  }`}
                >
                  {cat.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-80 shrink-0">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-text pointer-events-none" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label={ui.searchAria}
            placeholder={ui.searchPlaceholder}
            className="w-full pl-10 pr-12 py-2.5 min-h-[44px] text-base sm:text-sm bg-primary border border-[#E2D8CE] rounded-xl text-secondary placeholder:text-text/70 focus:outline-none focus:border-theme-1 focus:ring-2 focus:ring-theme-1/30 transition-all"
          />
          <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center">
            {query ? (
              <button
                type="button"
                onClick={() => setQuery('')}
                title={ui.clearSearch}
                aria-label={ui.clearSearch}
                className="p-1 text-text hover:text-secondary cursor-pointer rounded"
              >
                <X className="w-4 h-4" />
              </button>
            ) : (
              <kbd className="hidden sm:inline-block text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded bg-theme-5 border border-[#E2D8CE] text-text select-none">
                /
              </kbd>
            )}
          </div>
        </div>
      </div>

      {/* Results counter when filtering */}
      {(category !== 'all' || query.trim()) && (
        <div className="flex items-center justify-between text-xs font-mono text-text">
          <span>{ui.showing(filtered.length, posts.length)}</span>
          <button
            type="button"
            onClick={() => {
              setCategory('all');
              setQuery('');
            }}
            className="text-[#c2410c] font-secondary font-bold hover:underline cursor-pointer"
          >
            {ui.resetBtn}
          </button>
        </div>
      )}

      {/* Featured Hero Article */}
      {featuredPost && (
        <article className="group bg-primary rounded-2xl sm:rounded-3xl overflow-hidden border border-[#E2D8CE] hover:border-theme-1 shadow-sm hover:shadow-xl transition-all duration-300">
          <TrackLink
            href={featuredPost.href}
            event="blog_post_clicked"
            label={`blog-featured-${featuredPost.slug}`}
            className="grid grid-cols-1 lg:grid-cols-12 items-stretch"
          >
            {featuredPost.coverImage && (
              <div className="relative lg:col-span-7 aspect-[16/10] lg:aspect-auto lg:min-h-[340px] bg-stone-950 overflow-hidden">
                <Image
                  src={featuredPost.coverImage}
                  alt={featuredPost.coverImageAlt || featuredPost.title}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 58vw"
                  unoptimized={featuredPost.coverImage.startsWith('http')}
                  className="object-cover object-top group-hover:scale-[1.03] transition-transform duration-700"
                />
                <div className="absolute top-4 left-4 flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-theme-1 text-secondary text-[11px] font-secondary font-bold uppercase tracking-wider shadow-md">
                    <Bookmark className="w-3 h-3" />
                    {ui.featuredBadge}
                  </span>
                  {isDevlogPost(featuredPost) && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-secondary/90 text-primary text-[10px] font-mono font-bold uppercase tracking-wider shadow-md">
                      <Terminal className="w-3 h-3 text-[#f96e03]" />
                      DevLog
                    </span>
                  )}
                </div>
              </div>
            )}

            <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between gap-5">
              <div>
                <div className="flex items-center gap-2.5 text-xs font-mono text-text mb-3">
                  <time dateTime={featuredPost.date}>
                    {formatDate(featuredPost.date, lang)}
                  </time>
                  <span>·</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-[#c2410c]" />
                    {featuredPost.readingTime} {ui.minRead}
                  </span>
                </div>

                <h2 className="font-heading text-2xl sm:text-3xl font-bold text-secondary group-hover:text-[#c2410c] transition-colors leading-snug mb-3">
                  {featuredPost.title}
                </h2>
                <p className="text-sm sm:text-base text-text leading-relaxed mb-5 line-clamp-4">
                  {featuredPost.description}
                </p>

                <div className="flex flex-wrap gap-1.5">
                  {featuredPost.tags.slice(0, 4).map((t) => (
                    <span
                      key={t}
                      className="text-[11px] font-mono px-2.5 py-0.5 rounded-md bg-theme-5 text-secondary border border-[#E2D8CE]"
                    >
                      #{t}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-[#E2D8CE] flex items-center justify-between">
                <span className="text-xs font-mono text-text">
                  {featuredPost.author}
                </span>
                <span className="inline-flex items-center gap-1.5 text-sm font-secondary font-bold text-[#c2410c] group-hover:translate-x-0.5 transition-transform">
                  <span>{ui.readMore}</span>
                  <ArrowRight className="w-4 h-4" />
                </span>
              </div>
            </div>
          </TrackLink>
        </article>
      )}

      {/* Empty Filtered State */}
      {filtered.length === 0 && (
        <div className="bg-primary border border-[#E2D8CE] rounded-2xl p-10 text-center max-w-md mx-auto">
          <p className="font-heading text-lg font-bold text-secondary mb-2">
            {ui.noMatchTitle}
          </p>
          <p className="text-sm text-text mb-5">{ui.noMatchDesc}</p>
          <button
            type="button"
            onClick={() => {
              setCategory('all');
              setQuery('');
            }}
            className="px-4 py-2.5 min-h-[42px] rounded-xl bg-theme-1 hover:bg-theme-2 text-secondary font-secondary font-bold text-xs cursor-pointer transition-colors"
          >
            {ui.resetBtn}
          </button>
        </div>
      )}

      {/* Article Cards Grid */}
      {gridPosts.length > 0 && (
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {gridPosts.map((p) => {
            const devlog = isDevlogPost(p);
            return (
              <li
                key={p.slug}
                className="group flex flex-col bg-primary border border-[#E2D8CE] hover:border-theme-1 rounded-2xl overflow-hidden shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
              >
                <TrackLink
                  href={p.href}
                  event="blog_post_clicked"
                  label={`blog-index-${p.slug}`}
                  className="flex flex-col flex-1"
                >
                  {p.coverImage && (
                    <div className="relative aspect-[16/10] bg-stone-950 overflow-hidden">
                      <Image
                        src={p.coverImage}
                        alt={p.coverImageAlt || p.title}
                        fill
                        loading="lazy"
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        unoptimized={p.coverImage.startsWith('http')}
                        className="object-cover object-top group-hover:scale-105 transition-transform duration-700"
                      />
                      {devlog && (
                        <span className="absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-secondary/90 text-primary text-[10px] font-mono font-bold uppercase tracking-wider backdrop-blur-xs">
                          <Terminal className="w-2.5 h-2.5 text-[#f96e03]" />
                          DevLog
                        </span>
                      )}
                    </div>
                  )}

                  <div className="p-5 sm:p-6 flex flex-col flex-1 justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 text-xs font-mono text-text mb-2.5">
                        <time dateTime={p.date}>{formatDate(p.date, lang)}</time>
                        <span>·</span>
                        <span>{p.readingTime} min</span>
                      </div>

                      <h2 className="font-heading text-lg sm:text-xl font-bold text-secondary group-hover:text-[#c2410c] transition-colors leading-snug mb-2 line-clamp-2">
                        {p.title}
                      </h2>

                      <p className="text-sm text-text leading-relaxed line-clamp-3">
                        {p.description}
                      </p>
                    </div>

                    <div className="pt-3.5 border-t border-[#eee7df] flex items-center justify-between gap-2">
                      <div className="flex flex-wrap gap-1.5 min-w-0">
                        {p.tags.slice(0, 2).map((t) => (
                          <span
                            key={t}
                            className="text-[11px] font-mono bg-theme-5 text-secondary border border-[#E2D8CE] px-2 py-0.5 rounded-md truncate max-w-[130px]"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                      <span className="text-xs font-secondary font-bold text-[#c2410c] shrink-0 inline-flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                </TrackLink>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
