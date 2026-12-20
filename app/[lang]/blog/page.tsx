import Link from 'next/link';
import { Rss, BookOpen } from 'lucide-react';
import { getCurrentDictionary } from '@/lib/dictionary';
import type { Locale } from '@/lib/i18n';
import { listPosts } from '@/lib/blog';
import { JsonLd, breadcrumbSchema } from '@/lib/json-ld';
import { BlogInteractiveIndex } from '@/components/sections/blog-interactive-index';

export async function generateStaticParams() {
  return [{ lang: 'en' }, { lang: 'es' }, { lang: 'pt' }];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: Locale }>;
}) {
  const { lang } = await params;
  const dict = await getCurrentDictionary();
  const m = dict.metadata;
  const path = lang === 'en' ? '/blog' : `/${lang}/blog`;
  const ogImage = `/api/og?lang=${lang}&path=${encodeURIComponent(path)}&title=${encodeURIComponent(m.blogTitle)}`;
  return {
    title: m.blogTitle,
    description: m.blogDescription,
    openGraph: {
      title: m.blogTitle,
      description: m.blogDescription,
      type: 'website',
      url: `https://andresmorales.com.co${path}`,
      siteName: 'Andrés Morales',
      locale: lang === 'es' ? 'es_CO' : lang === 'pt' ? 'pt_BR' : 'en_US',
      images: [{ url: ogImage, width: 1200, height: 630, alt: m.blogTitle }],
    },
    twitter: {
      card: 'summary_large_image',
      title: m.blogTitle,
      description: m.blogDescription,
      images: [ogImage],
    },
    alternates: {
      canonical: `https://andresmorales.com.co${path}`,
      languages: {
        en: '/blog',
        es: '/es/blog',
        'pt-BR': '/pt/blog',
        'x-default': '/blog',
      },
    },
  };
}

export default async function BlogIndexPage({
  params,
}: {
  params: Promise<{ lang: Locale }>;
}) {
  const { lang } = await params;
  const posts = listPosts(lang);
  const dict = await getCurrentDictionary();
  const m = dict.metadata;

  const siteUrl = 'https://andresmorales.com.co';
  const blogPath = lang === 'en' ? '/blog' : `/${lang}/blog`;
  const homeLabel = lang === 'es' ? 'Inicio' : lang === 'pt' ? 'Início' : 'Home';

  const collectionSchema = {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    name: m.blogTitle,
    description: m.blogDescription,
    url: `${siteUrl}${blogPath}`,
    inLanguage: lang === 'es' ? 'es' : lang === 'pt' ? 'pt-BR' : 'en',
    publisher: { '@id': `${siteUrl}/#person` },
  };

  const breadcrumbs = breadcrumbSchema([
    { name: homeLabel, path: lang === 'en' ? '/' : `/${lang}` },
    { name: m.blogH1, path: blogPath },
  ]);

  const eyebrow =
    lang === 'en'
      ? `Engineering & AI Field Notes · ${posts.length} Articles`
      : lang === 'pt'
      ? `Notas de Engenharia & IA · ${posts.length} Artigos`
      : `Notas de Ingeniería & IA · ${posts.length} Artículos`;

  const rssLabel = lang === 'en' ? 'RSS Feed' : lang === 'pt' ? 'Feed RSS' : 'Feed RSS';
  const guideLabel =
    lang === 'en'
      ? 'Read 2026 AI Guide →'
      : lang === 'pt'
      ? 'Ler Guia IA 2026 →'
      : 'Leer Guía IA 2026 →';
  const guideHref =
    lang === 'en'
      ? '/guide/ai-automation-latam-2026'
      : `/${lang}/guide/ai-automation-latam-2026`;

  return (
    <>
      <JsonLd data={[collectionSchema, breadcrumbs]} />
      <main className="bg-background min-h-[70vh] py-12 md:py-16">
        <div className="container-page">
          <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-theme-1/15 border border-theme-1/35 text-[11px] font-mono font-bold text-secondary uppercase tracking-wider mb-3">
                <BookOpen className="w-3.5 h-3.5 text-[#c2410c]" />
                <span>{eyebrow}</span>
              </div>
              <h1 className="font-heading text-3xl sm:text-4xl md:text-5xl font-bold text-secondary tracking-tight mb-3">
                {m.blogH1}
              </h1>
              <p className="text-base sm:text-lg text-text leading-relaxed">
                {m.blogIntro}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <Link
                href={guideHref}
                className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-full bg-primary border border-[#E2D8CE] hover:border-theme-1 text-xs font-secondary font-bold text-secondary hover:text-[#c2410c] transition-colors shadow-2xs"
              >
                {guideLabel}
              </Link>
              <a
                href={`/feed.xml?lang=${lang}`}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-full bg-primary border border-[#E2D8CE] hover:border-theme-1 text-xs font-mono font-bold text-text hover:text-secondary transition-colors shadow-2xs"
                title={rssLabel}
              >
                <Rss className="w-3.5 h-3.5 text-[#c2410c]" />
                <span>{rssLabel}</span>
              </a>
            </div>
          </header>

          <BlogInteractiveIndex
            posts={posts}
            lang={lang}
            emptyLabel={m.blogEmpty}
          />
        </div>
      </main>
    </>
  );
}
