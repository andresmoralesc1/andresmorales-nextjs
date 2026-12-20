import Image from 'next/image';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { join } from 'node:path';
import { existsSync, readdirSync } from 'node:fs';
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  Calendar,
  List,
  Terminal,
} from 'lucide-react';
import { getCurrentDictionary } from '@/lib/dictionary';
import { getDictionary, DEFAULT_LOCALE, LOCALES, type Locale } from '@/lib/i18n';
import {
  getPost,
  listPosts,
  postMtime,
  type BlogLocale,
  listSlugsByLocale,
} from '@/lib/blog';
import { TrackLink } from '@/components/track';
import { Reveal } from '@/components/reveal';
import { JsonLd, articleSchema, breadcrumbSchema } from '@/lib/json-ld';
import { BlogReadingProgress } from '@/components/ui/blog-reading-progress';
import { BlogCodeEnhancer } from '@/components/ui/blog-code-enhancer';
import { BlogCtaBox } from '@/components/ui/blog-cta-box';
import { BlogShareBar } from '@/components/ui/blog-share-bar';
import { ArticleToc, type TocItem } from '@/components/article-toc';
import { CALENDAR_BOOKING_URL } from '@/lib/constants';
import styles from './blog-prose.module.css';

const CONTENT_DIR = join(process.cwd(), 'content', 'blog');
const SITE_URL = 'https://andresmorales.com.co';

const HREFLANG_TAG: Record<Locale, string> = {
  en: 'en',
  es: 'es',
  pt: 'pt-BR',
};

function clampSeoText(text: string, maxLen: number): string {
  if (text.length <= maxLen) return text;
  const cut = text.slice(0, maxLen - 1);
  const lastSpace = cut.lastIndexOf(' ');
  return `${(lastSpace > maxLen * 0.6 ? cut.slice(0, lastSpace) : cut).replace(/[,:;—–-]+$/, '').trim()}…`;
}

function extractTocItems(html: string): TocItem[] {
  const items: TocItem[] = [];
  const re = /<h([23])\b[^>]*\bid="([^"]+)"[^>]*>([\s\S]*?)<\/h\1>/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html)) !== null) {
    const level = Number(m[1]) as 2 | 3;
    const id = m[2];
    const text = m[3]
      .replace(/<[^>]+>/g, '')
      .replace(/&amp;/g, '&')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .trim();
    if (id && text) items.push({ id, text, level });
  }
  return items;
}

function findAvailableLocale(slug: string, requested: Locale): Locale | undefined {
  for (const loc of LOCALES) {
    if (loc === requested) continue;
    if (getPost(slug, loc)) return loc;
  }
  return undefined;
}

export async function generateStaticParams() {
  if (!existsSync(CONTENT_DIR)) return [];
  const files = readdirSync(CONTENT_DIR);
  const slugsByLocale: Record<BlogLocale, Set<string>> = {
    en: new Set(),
    es: new Set(),
    pt: new Set(),
  };
  for (const f of files) {
    const m = /^(.+?)\.(en|es|pt)\.md$/.exec(f);
    if (!m) continue;
    const [, slug, locale] = m;
    slugsByLocale[locale as BlogLocale].add(slug);
  }
  return (['en', 'es', 'pt'] as const).flatMap((lang) =>
    [...slugsByLocale[lang]].map((slug) => ({ lang, slug })),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: Locale; slug: string }>;
}) {
  const { lang, slug } = await params;
  const post = getPost(slug, lang);
  if (!post) {
    const fallback = findAvailableLocale(slug, lang);
    if (fallback) {
      const prefix = fallback === DEFAULT_LOCALE ? '' : `/${fallback}`;
      redirect(`${prefix}/blog/${slug}`);
    }
    return {};
  }

  const dict = await getDictionary(lang);
  const blogMeta = (dict.seoMeta?.blog as Record<string, Record<string, string>> | undefined)?.[slug]?.[lang];
  const seoTitle = clampSeoText(post.title, 46);
  const description = clampSeoText(blogMeta ?? post.description, 155);

  const slugsByLocale = listSlugsByLocale();
  const existingLocales = (['en', 'es', 'pt'] as const).filter((l) =>
    slugsByLocale[l].has(slug),
  );

  const canonicalPath = `${lang === 'en' ? '' : `/${lang}`}/blog/${slug}`;
  const canonicalUrl = `${SITE_URL}${canonicalPath}`;
  const languages: Record<string, string> = Object.fromEntries(
    existingLocales.map((l) => [
      HREFLANG_TAG[l],
      `${l === 'en' ? '' : `/${l}`}/blog/${slug}`,
    ]),
  );
  if (existingLocales.includes('en')) {
    languages['x-default'] = `/blog/${slug}`;
  }

  const ogImageUrl = `/api/og?lang=${lang}&path=${encodeURIComponent(`/blog/${slug}`)}&title=${encodeURIComponent(post.title)}`;

  return {
    title: seoTitle,
    description,
    alternates: {
      canonical: canonicalUrl,
      languages,
    },
    openGraph: {
      title: post.title,
      description,
      type: 'article',
      url: canonicalUrl,
      siteName: 'Andrés Morales',
      locale: lang === 'es' ? 'es_CO' : lang === 'pt' ? 'pt_BR' : 'en_US',
      publishedTime: post.date,
      authors: [post.author],
      tags: post.tags,
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: post.title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description,
      images: [ogImageUrl],
    },
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ lang: Locale; slug: string }>;
}) {
  const { lang, slug } = await params;
  const post = getPost(slug, lang);
  if (!post) {
    const fallback = findAvailableLocale(slug, lang);
    if (fallback) {
      const prefix = fallback === DEFAULT_LOCALE ? '' : `/${fallback}`;
      redirect(`${prefix}/blog/${slug}`);
    }
    notFound();
  }

  const dict = await getCurrentDictionary();

  const mtime = postMtime(slug, lang);
  const publishedDate = new Date(post.date);
  const oneDay = 24 * 60 * 60 * 1000;
  const showUpdated =
    mtime && mtime.getTime() - publishedDate.getTime() > oneDay;
  const dateLocale = lang === 'es' ? 'es-CO' : lang === 'pt' ? 'pt-BR' : 'en-US';
  const formattedPubDate = publishedDate.toLocaleDateString(dateLocale, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
  const updatedDateStr = showUpdated
    ? mtime!.toLocaleDateString(dateLocale, {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : '';

  const allLocalePosts = listPosts(lang);
  const currentIdx = allLocalePosts.findIndex((p) => p.slug === slug);
  const newerPost = currentIdx > 0 ? allLocalePosts[currentIdx - 1] : null;
  const olderPost =
    currentIdx >= 0 && currentIdx < allLocalePosts.length - 1
      ? allLocalePosts[currentIdx + 1]
      : null;

  const candidates = allLocalePosts.filter((p) => p.slug !== slug);
  const scored = candidates
    .map((p) => ({
      post: p,
      score: p.tags.filter((t) => post.tags.includes(t)).length,
    }))
    .sort((a, b) =>
      b.score !== a.score ? b.score - a.score : b.post.date.localeCompare(a.post.date),
    );
  const related = scored.slice(0, 3).map((s) => s.post);

  const blogIndexPath = lang === 'en' ? '/blog' : `/${lang}/blog`;
  const postPath = `${blogIndexPath}/${slug}`;
  const postUrl = `${SITE_URL}${postPath}`;
  const homePath = lang === 'en' ? '/' : `/${lang}`;
  const homeLabel = lang === 'es' ? 'Inicio' : lang === 'pt' ? 'Início' : 'Home';
  const blogLabel = lang === 'es' ? 'Notas & Blog' : lang === 'pt' ? 'Notas & Blog' : 'Notes & Blog';

  const tocItems = extractTocItems(post.content);
  const isDevlog =
    slug.startsWith('devlog-') ||
    post.tags.some((t) => /devlog|build\s*in\s*public/i.test(t));

  const ui =
    lang === 'en'
      ? {
          backToBlog: 'Back to all notes',
          tocTitle: 'On this page',
          minRead: 'min read',
          role: 'AI & Full-Stack Systems Architect',
          newer: 'Newer note',
          older: 'Previous note',
          sidebarCtaTitle: 'Need this in production?',
          sidebarCtaDesc: 'Book a free 30-min architecture & automation call.',
          sidebarCtaBtn: 'Book 30 min call ↗',
          editPost: 'Edit post',
        }
      : lang === 'pt'
      ? {
          backToBlog: 'Voltar às notas',
          tocTitle: 'Neste artigo',
          minRead: 'min de leitura',
          role: 'Arquiteto de IA e Sistemas Full-Stack',
          newer: 'Nota mais recente',
          older: 'Nota anterior',
          sidebarCtaTitle: 'Quer isso em produção?',
          sidebarCtaDesc: 'Agende uma chamada técnica gratuita de 30 min.',
          sidebarCtaBtn: 'Agendar 30 min ↗',
          editPost: 'Editar nota',
        }
      : {
          backToBlog: 'Volver a todas las notas',
          tocTitle: 'En este artículo',
          minRead: 'min de lectura',
          role: 'Arquitecto de IA y Sistemas Full-Stack',
          newer: 'Nota más reciente',
          older: 'Nota anterior',
          sidebarCtaTitle: '¿Quieres esto en producción?',
          sidebarCtaDesc: 'Agenda una llamada técnica gratis de 30 min.',
          sidebarCtaBtn: 'Agendar 30 min ↗',
          editPost: 'Editar nota',
        };

  const breadcrumbLdItems = [
    { name: homeLabel, path: homePath },
    { name: blogLabel, path: blogIndexPath },
    { name: post.title, path: postPath },
  ];

  const articleLd = articleSchema({
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    dateModified: mtime ? mtime.toISOString().split('T')[0] : undefined,
    author: post.author,
    url: postUrl,
    image: post.coverImage
      ? post.coverImage.startsWith('http')
        ? post.coverImage
        : `${SITE_URL}${post.coverImage}`
      : undefined,
  });

  return (
    <>
      <BlogReadingProgress />
      <BlogCodeEnhancer lang={lang as 'es' | 'en' | 'pt'} />
      <JsonLd data={articleLd} />
      <JsonLd data={breadcrumbSchema(breadcrumbLdItems)} />

      <main className="bg-background min-h-[70vh] py-10 md:py-14">
        <div className="container-page max-w-6xl">
          {/* Top Bar: Breadcrumb / Back Link + DevLog pill */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-7">
            <TrackLink
              href={blogIndexPath}
              event="nav_link_clicked"
              label="blog-back"
              className="inline-flex items-center gap-2 text-xs uppercase tracking-widest font-secondary font-bold text-secondary/80 hover:text-[#c2410c] transition-colors min-h-[36px]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{ui.backToBlog}</span>
            </TrackLink>

            {isDevlog && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-mono font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                <Terminal className="w-3 h-3 text-emerald-700" />
                <span>DEVLOG // BUILD IN PUBLIC</span>
              </span>
            )}
          </div>

          {/* 2-Column Editorial Grid: Reading Column + Sticky TOC Sidebar */}
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_250px] gap-10 xl:gap-14 items-start">
            <article className="min-w-0">
              {/* Article Header */}
              <Reveal className="mb-8">
                <h1 className="font-heading text-3xl sm:text-4xl md:text-[2.75rem] font-bold text-secondary mb-4 leading-[1.14] tracking-tight">
                  {post.title}
                </h1>

                {post.description && (
                  <p className="text-base sm:text-lg text-text leading-relaxed mb-6 max-w-2xl">
                    {post.description}
                  </p>
                )}

                {/* Author, Date, Reading Time & Share Card */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-primary border border-[#E2D8CE] shadow-2xs mb-5">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#f96e03] to-amber-400 p-[2px] shrink-0">
                      <div className="w-full h-full rounded-full bg-secondary flex items-center justify-center text-xs font-bold text-white">
                        AM
                      </div>
                    </div>
                    <div>
                      <p className="text-sm font-bold text-secondary leading-tight">
                        {post.author}
                      </p>
                      <p className="text-[11px] text-text font-mono mt-0.5">
                        {ui.role}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-text font-mono">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[#c2410c]" />
                      <time dateTime={post.date}>{formattedPubDate}</time>
                    </span>
                    <span aria-hidden>·</span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-[#c2410c]" />
                      <span>
                        {post.readingTime} {ui.minRead}
                      </span>
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap gap-1.5">
                    {post.tags.map((t) => (
                      <span
                        key={t}
                        className="text-[11px] font-mono font-medium bg-primary text-secondary border border-[#E2D8CE] px-2.5 py-1 rounded-md"
                      >
                        #{t}
                      </span>
                    ))}
                  </div>
                  <BlogShareBar
                    url={postUrl}
                    title={post.title}
                    lang={lang as 'es' | 'en' | 'pt'}
                  />
                </div>

                {showUpdated && (
                  <p className="text-xs text-emerald-800 font-mono mt-4 flex items-center gap-1.5 font-semibold">
                    <span className="w-2 h-2 rounded-full bg-emerald-600 inline-block" />
                    <span>{dict.blog.updatedOn.replace('{date}', updatedDateStr)}</span>
                  </p>
                )}
              </Reveal>

              {/* Hero Cover Image */}
              {post.coverImage && (
                <figure className="mb-9 overflow-hidden rounded-2xl border border-[#E2D8CE] bg-primary shadow-md">
                  <div className="relative w-full aspect-[16/9] bg-stone-950">
                    <Image
                      src={post.coverImage}
                      alt={post.coverImageAlt || post.title}
                      fill
                      priority
                      sizes="(max-width: 1024px) 100vw, 820px"
                      unoptimized={post.coverImage.startsWith('http')}
                      className="object-cover object-top"
                    />
                  </div>
                  {post.coverImageCredit && (
                    <figcaption className="text-xs text-text px-4 py-2.5 border-t border-[#eee7df]">
                      {post.coverImageCredit}
                    </figcaption>
                  )}
                </figure>
              )}

              {/* Mobile Collapsible Table of Contents */}
              {tocItems.length >= 2 && (
                <details className="lg:hidden mb-8 rounded-2xl bg-primary border border-[#E2D8CE] shadow-2xs group">
                  <summary className="px-4 py-3.5 min-h-[44px] flex items-center justify-between gap-2 cursor-pointer text-xs uppercase tracking-widest font-secondary font-bold text-secondary list-none">
                    <span className="inline-flex items-center gap-2">
                      <List className="w-4 h-4 text-[#c2410c]" />
                      {ui.tocTitle}
                    </span>
                    <span className="text-text group-open:rotate-180 transition-transform">▾</span>
                  </summary>
                  <ol className="px-4 pb-4 pt-1 space-y-1.5 border-t border-[#eee7df]">
                    {tocItems.map((item) => (
                      <li key={item.id} className={item.level === 3 ? 'pl-4' : ''}>
                        <a
                          href={`#${item.id}`}
                          className="block py-1 text-sm text-text hover:text-[#c2410c] transition-colors"
                        >
                          {item.text}
                        </a>
                      </li>
                    ))}
                  </ol>
                </details>
              )}

              {/* Article Body */}
              <div
                data-blog-prose
                className={`${styles.prose} max-w-none`}
                dangerouslySetInnerHTML={{ __html: post.content }}
              />

              {/* Bottom Share + Edit Strip */}
              <div className="mt-10 pt-6 border-t border-[#E2D8CE] flex flex-wrap items-center justify-between gap-4">
                <BlogShareBar
                  url={postUrl}
                  title={post.title}
                  lang={lang as 'es' | 'en' | 'pt'}
                />
                <a
                  href={`/${lang}/blog/${slug}/edit`}
                  className="text-xs uppercase tracking-widest text-text/70 hover:text-[#c2410c] transition-colors font-mono"
                  aria-label={ui.editPost}
                >
                  ✏ {ui.editPost}
                </a>
              </div>

              {/* Prev / Next Article Navigation */}
              {(newerPost || olderPost) && (
                <nav
                  aria-label="Article navigation"
                  className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4"
                >
                  {olderPost ? (
                    <Link
                      href={olderPost.href}
                      className="group p-4 rounded-2xl bg-primary border border-[#E2D8CE] hover:border-theme-1 shadow-2xs transition-all flex flex-col justify-between"
                    >
                      <span className="text-[11px] font-mono uppercase tracking-wider text-text inline-flex items-center gap-1 mb-1.5">
                        <ArrowLeft className="w-3 h-3" />
                        {ui.older}
                      </span>
                      <span className="font-heading text-sm sm:text-base font-bold text-secondary group-hover:text-[#c2410c] transition-colors line-clamp-2">
                        {olderPost.title}
                      </span>
                    </Link>
                  ) : (
                    <div />
                  )}
                  {newerPost && (
                    <Link
                      href={newerPost.href}
                      className="group p-4 rounded-2xl bg-primary border border-[#E2D8CE] hover:border-theme-1 shadow-2xs transition-all flex flex-col justify-between sm:text-right"
                    >
                      <span className="text-[11px] font-mono uppercase tracking-wider text-text inline-flex items-center sm:justify-end gap-1 mb-1.5">
                        {ui.newer}
                        <ArrowRight className="w-3 h-3" />
                      </span>
                      <span className="font-heading text-sm sm:text-base font-bold text-secondary group-hover:text-[#c2410c] transition-colors line-clamp-2">
                        {newerPost.title}
                      </span>
                    </Link>
                  )}
                </nav>
              )}

              {/* High-Converting Editorial CTA Box */}
              <BlogCtaBox lang={lang as 'es' | 'en' | 'pt'} />
            </article>

            {/* Desktop Sticky Sidebar: TOC + Mini CTA */}
            <aside className="hidden lg:block sticky top-24 space-y-6">
              {tocItems.length >= 2 && (
                <div className="p-5 rounded-2xl bg-primary border border-[#E2D8CE] shadow-2xs">
                  <ArticleToc items={tocItems} title={ui.tocTitle} />
                </div>
              )}

              <div className="p-5 rounded-2xl bg-secondary text-primary border border-white/10 shadow-md space-y-3">
                <p className="font-heading text-base font-bold leading-snug text-white">
                  {ui.sidebarCtaTitle}
                </p>
                <p className="text-xs text-stone-300 leading-relaxed">
                  {ui.sidebarCtaDesc}
                </p>
                <a
                  href={CALENDAR_BOOKING_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center w-full px-4 py-2.5 min-h-[40px] rounded-xl bg-theme-1 hover:bg-theme-2 text-secondary font-secondary font-bold text-xs transition-colors"
                >
                  {ui.sidebarCtaBtn}
                </a>
              </div>
            </aside>
          </div>

          {/* Related Posts Cards */}
          {related.length > 0 && (
            <section
              className="mt-14 pt-10 border-t border-[#E2D8CE]"
              aria-labelledby="related-posts"
            >
              <h2
                id="related-posts"
                className="text-xs uppercase tracking-widest text-[#c2410c] font-secondary font-bold mb-6"
              >
                {dict.blog.relatedPosts}
              </h2>
              <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {related.map((r) => (
                  <li
                    key={r.slug}
                    className="group bg-primary border border-[#E2D8CE] hover:border-theme-1 rounded-2xl overflow-hidden shadow-2xs hover:shadow-lg hover:-translate-y-0.5 transition-all"
                  >
                    <TrackLink
                      href={r.href}
                      event="blog_post_clicked"
                      label={`blog-related-${r.slug}`}
                      className="flex flex-col h-full"
                    >
                      {r.coverImage && (
                        <div className="relative aspect-[16/9] bg-stone-950 overflow-hidden">
                          <Image
                            src={r.coverImage}
                            alt={r.coverImageAlt || r.title}
                            fill
                            loading="lazy"
                            sizes="(max-width: 640px) 100vw, 33vw"
                            unoptimized={r.coverImage.startsWith('http')}
                            className="object-cover object-top group-hover:scale-105 transition-transform duration-500"
                          />
                        </div>
                      )}
                      <div className="p-4 sm:p-5 flex flex-col flex-1 justify-between gap-2">
                        <div>
                          <p className="text-xs font-mono text-text mb-1.5">
                            <time dateTime={r.date}>
                              {new Date(r.date).toLocaleDateString(dateLocale, {
                                year: 'numeric',
                                month: 'short',
                                day: 'numeric',
                              })}
                            </time>
                            {' · '}
                            {r.readingTime} min
                          </p>
                          <h3 className="font-heading text-base font-bold text-secondary group-hover:text-[#c2410c] transition-colors leading-snug line-clamp-2">
                            {r.title}
                          </h3>
                        </div>
                      </div>
                    </TrackLink>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </main>
    </>
  );
}
