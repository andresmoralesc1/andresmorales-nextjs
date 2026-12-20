import { existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import type { MetadataRoute } from 'next';
import { listSlugsByLocale, listGuideSlugsByLocale, postMtime } from '@/lib/blog';
import { CASE_STUDIES } from '@/data/case-studies';

// Routes as of Next.js portfolio rebuild — keep in sync with app/*/page.tsx
const SITE_URL = 'https://andresmorales.com.co';

interface RouteEntry {
  path: string;
  changeFrequency: 'weekly' | 'monthly';
  priority: number;
  // ISO date of the route's last meaningful content edit (page file).
  // Set per route so the sitemap doesn't advertise "modified now" on
  // every Next.js rebuild — Google downweights those signals.
  lastModified: string;
}

const ROUTES: RouteEntry[] = [
  { path: '/',                                          changeFrequency: 'weekly',  priority: 1.0, lastModified: '2026-12-19' },
  { path: '/services',                                  changeFrequency: 'weekly',  priority: 0.9, lastModified: '2026-11-24' },
  { path: '/process',                                   changeFrequency: 'monthly', priority: 0.8, lastModified: '2026-09-24' },
  { path: '/about',                                     changeFrequency: 'monthly', priority: 0.8, lastModified: '2026-11-24' },
  { path: '/services/ai-automation',                    changeFrequency: 'monthly', priority: 0.9, lastModified: '2026-12-19' },
  { path: '/services/ui-ux-design',                     changeFrequency: 'monthly', priority: 0.8, lastModified: '2026-12-19' },
  { path: '/services/web-development',                  changeFrequency: 'monthly', priority: 0.9, lastModified: '2026-12-19' },
  { path: '/portfolio',                                 changeFrequency: 'weekly',  priority: 0.95, lastModified: '2026-12-19' },
  { path: '/audit',                                     changeFrequency: 'monthly', priority: 0.8, lastModified: '2026-11-18' },
  { path: '/blog',                                      changeFrequency: 'weekly',  priority: 0.8, lastModified: '2026-12-19' },
  { path: '/contact',                                   changeFrequency: 'monthly', priority: 0.7, lastModified: '2026-10-12' },
  { path: '/brief',                                     changeFrequency: 'monthly', priority: 0.6, lastModified: '2026-08-26' },
  { path: '/brief-web',                                 changeFrequency: 'monthly', priority: 0.7, lastModified: '2026-10-12' },
  { path: '/sneakers',                                  changeFrequency: 'weekly',  priority: 0.8, lastModified: '2026-10-13' },
  { path: '/joyerias',                                  changeFrequency: 'weekly',  priority: 0.8, lastModified: '2026-10-13' },
  { path: '/invest-in-people-inspire-the-future',       changeFrequency: 'monthly', priority: 0.4, lastModified: '2026-08-26' },
  { path: '/privacy',                                   changeFrequency: 'monthly', priority: 0.3, lastModified: '2026-08-21' },
  { path: '/terms',                                     changeFrequency: 'monthly', priority: 0.3, lastModified: '2026-08-21' },
  { path: '/vs/make-vs-n8n',                            changeFrequency: 'monthly', priority: 0.8, lastModified: '2026-09-26' },
  { path: '/vs/ai-consultant-vs-agency',                changeFrequency: 'monthly', priority: 0.8, lastModified: '2026-11-18' },
  { path: '/vs/vercel-vs-aws-amplify',                  changeFrequency: 'monthly', priority: 0.8, lastModified: '2026-09-26' },
];

// Locale → URL prefix. EN is the canonical (no prefix); ES and PT get /es and /pt.
// Keep in sync with middleware.ts LOCALE_TO_PREFIX / PREFIX_TO_LOCALE and lib/metadata.ts.
const LOCALES = ['en', 'es', 'pt'] as const;
type Locale = (typeof LOCALES)[number];

const HREFLANG_TAG: Record<Locale, string> = {
  en: 'en',
  es: 'es',
  pt: 'pt-BR',
};

function urlFor(locale: Locale, path: string): string {
  // Match canonical URLs exactly (no trailing slash on /es or /pt -> avoids 308 redirects).
  const prefix = locale === 'en' ? '' : `/${locale}`;
  if (path === '/') return `${SITE_URL}${prefix}`;
  return `${SITE_URL}${prefix}${path}`;
}

function safeMtime(fullPath: string, fallbackIso: string): Date {
  try {
    if (existsSync(fullPath)) return statSync(fullPath).mtime;
  } catch {
    // ignore fs errors and use stable fallback
  }
  return new Date(fallbackIso);
}

export default function sitemap(): MetadataRoute.Sitemap {
  // Emit a <url> entry for every (route × locale) with full bidirectional
  // hreflang alternates using the exact same BCP 47 codes as lib/metadata.ts.
  const staticEntries: MetadataRoute.Sitemap = ROUTES.flatMap((route) => {
    const languages: Record<string, string> = {
      ...Object.fromEntries(
        LOCALES.map((alt) => [HREFLANG_TAG[alt], urlFor(alt, route.path)]),
      ),
      'x-default': urlFor('en', route.path),
    };
    const lastModified = new Date(route.lastModified);
    return LOCALES.map((locale) => ({
      url: urlFor(locale, route.path),
      lastModified,
      changeFrequency: route.changeFrequency,
      priority: route.priority,
      alternates: { languages },
    }));
  });

  // Blog entries — one entry per (slug × locale) where a body actually exists.
  const slugsByLocale = listSlugsByLocale();
  const blogEntries: MetadataRoute.Sitemap = LOCALES.flatMap((locale) =>
    [...slugsByLocale[locale]].map((slug) => {
      const blogPath = `/blog/${slug}`;
      const existingLocales = LOCALES.filter((alt) =>
        slugsByLocale[alt].has(slug),
      );
      const postDate = postMtime(slug, locale) ?? new Date('2026-11-01');
      const languages: Record<string, string> = Object.fromEntries(
        existingLocales.map((alt) => [HREFLANG_TAG[alt], urlFor(alt, blogPath)]),
      );
      if (existingLocales.includes('en')) {
        languages['x-default'] = urlFor('en', blogPath);
      }
      return {
        url: urlFor(locale, blogPath),
        lastModified: postDate,
        changeFrequency: 'monthly' as const,
        priority: 0.7,
        alternates: { languages },
      };
    }),
  );

  // Case study entries — use real mtime of data/case-studies.ts (never new Date()).
  const caseStudiesMtime = safeMtime(
    join(process.cwd(), 'data', 'case-studies.ts'),
    '2026-12-19',
  );
  const caseStudySlugs = CASE_STUDIES.map((c) => c.slug);
  const caseStudyEntries: MetadataRoute.Sitemap = LOCALES.flatMap((locale) =>
    caseStudySlugs.map((slug) => {
      const workPath = `/work/${slug}`;
      const languages: Record<string, string> = {
        ...Object.fromEntries(
          LOCALES.map((alt) => [HREFLANG_TAG[alt], urlFor(alt, workPath)]),
        ),
        'x-default': urlFor('en', workPath),
      };
      return {
        url: urlFor(locale, workPath),
        lastModified: caseStudiesMtime,
        changeFrequency: 'monthly' as const,
        priority: 0.8,
        alternates: { languages },
      };
    }),
  );

  // Guide entries — use real mtime of each markdown guide file.
  const guideSlugsByLocale = listGuideSlugsByLocale();
  const guideEntries: MetadataRoute.Sitemap = LOCALES.flatMap((locale) =>
    [...guideSlugsByLocale[locale]].map((slug) => {
      const guidePath = `/guide/${slug}`;
      const existingLocales = LOCALES.filter((alt) =>
        guideSlugsByLocale[alt].has(slug),
      );
      const languages: Record<string, string> = Object.fromEntries(
        existingLocales.map((alt) => [HREFLANG_TAG[alt], urlFor(alt, guidePath)]),
      );
      if (existingLocales.includes('en')) {
        languages['x-default'] = urlFor('en', guidePath);
      }
      const guideDate = safeMtime(
        join(process.cwd(), 'content', 'guide', `${slug}.${locale}.md`),
        '2026-09-25',
      );
      return {
        url: urlFor(locale, guidePath),
        lastModified: guideDate,
        changeFrequency: 'monthly' as const,
        priority: 0.85,
        alternates: { languages },
      };
    }),
  );

  return [...staticEntries, ...blogEntries, ...caseStudyEntries, ...guideEntries];
}
