import type { Metadata, Viewport } from 'next';
import { Onest } from 'next/font/google';
import Script from 'next/script';
import { headers } from 'next/headers';
import { LOCALE_HTML_LANG, type Locale } from '@/lib/i18n';
import { WebMcpRegistrar } from '@/components/WebMcpRegistrar';
import { ConsentScripts } from '@/components/cookie-banner';
import './globals.css';

const onest = Onest({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
  variable: '--font-onest',
});

export const metadata: Metadata = {
  // Title parent — each page uses `title: 'Home'` and the layout converts it to
  // "Home — Andrés Morales". The name stays as proper noun / brand spelling.
  //
  // SEO focus: surface as an "AI Consultant" (the role the user is searching
  // for) and make the value prop explicit ("automate business operations" +
  // the specific tools that buyers actually search: n8n, AI agents). The
  // previous title led with "AI Automation Consultant" — that string doesn't
  // match what real users type into Google, who search "AI consultant" +
  // "business automation" far more often.
  title: {
    default: 'Andrés Morales — AI Consultant for Business Automation',
    template: '%s — Andrés Morales',
  },
  description:
    'We build custom Next.js web software and autonomous AI agents powered by Claude and Antigravity, plus targeted n8n integrations when visual workflows fit.',
  // Google Search Console verification. After verifying your domain at
  // https://search.google.com/search-console/, GSC gives you a meta tag
  // value like "abc123xyz...". Paste it into NEXT_PUBLIC_GSC_VERIFICATION
  // in .env.local. Leave empty until you verify.
  verification: {
    google: process.env.NEXT_PUBLIC_GSC_VERIFICATION || '',
    // Facebook Business Manager domain verification. Token is hardcoded
    // (not env-driven) — Meta issues one tag per domain and it doesn't
    // rotate. Remove the line if the domain is ever transferred out of
    // this Business Manager.
    other: {
      'facebook-domain-verification': 'a13hez2xszu69soo8ubtc7ta9fcd1x',
    },
  },
  metadataBase: new URL('https://andresmorales.com.co'),
  // Per-page `alternates.canonical` overrides this default. The site root
  // canonical must be the absolute URL with NO trailing slash. Next 16
  // emits a double slash (`/.com.co/`) when you give it a bare path
  // (`'/'`) here on certain locales, which Google treats as a soft
  // duplicate against the middleware-rewritten bare-host version. Use
  // the absolute URL string instead.
  alternates: {
    canonical: 'https://andresmorales.com.co',
    languages: {
      en: '/',
      es: '/es',
      'pt-BR': '/pt',
      'x-default': '/',
    },
  },
  // PWA manifest. Generated from app/manifest.ts and served at /manifest.webmanifest.
  manifest: '/manifest.webmanifest',
  // Icons. apple-touch-icon must be declared explicitly here — browsers
  // do NOT auto-discover /apple-touch-icon.png like they do for /favicon.ico.
  icons: {
    icon: [
      { url: '/favicon-32x32.png?v=20261019', sizes: '32x32', type: 'image/png' },
      { url: '/favicon-16x16.png?v=20261019', sizes: '16x16', type: 'image/png' },
      { url: '/favicon.ico?v=20261019' },
    ],
    apple: [{ url: '/apple-touch-icon.png?v=20261019', sizes: '180x180' }],
  },
  // Default OG image points to the dynamic generator. The endpoint
  // renders the same card per (lang, path) tuple, so when a page sets
  // its own generateMetadata we override this with a path-specific URL.
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://andresmorales.com.co',
    siteName: 'Andrés Morales · Portfolio',
    title: 'Andrés Morales — AI Consultant for Business Automation',
    description:
      'I help companies automate their operations with AI. I design and ship n8n workflows, AI agents, and internal tools that replace manual work — so your team can focus on growth, not busywork.',
    images: [
      {
        url: '/api/og?lang=en&path=%2F',
        width: 1200,
        height: 630,
        alt: 'Andrés Morales — AI Consultant for Business Automation',
      },
    ],
  },
  // OG profile links + Twitter handles. Next 16's `openGraph.profile`
  // requires `type: 'profile'` which would override `type: 'website'`,
  // and the `other` field only emits `name=` (not `property=`). Emitted
  // directly in `<head>` below as raw `<meta>` tags. LinkedIn / Facebook
  // scrapers parse `property="og:profile"` and X parses `name="twitter:*`
  // exactly the same regardless of how Next emits them.
  // Keep in sync with SOCIAL_URLS in components/social.tsx.
  other: {},
  twitter: {
    card: 'summary_large_image',
    title: 'Andrés Morales — AI Consultant for Business Automation',
    description:
      'I help companies automate their operations with AI. n8n workflows, AI agents, and internal tools — shipped, not slides.',
    images: ['/api/og?lang=en&path=%2F'],
    // `creator` + `site` are emitted as raw <meta> in <head> below because
    // Next's typed metadata can't represent them in the current layout.
  },
};

// Brand color (#f96e03) for browser chrome on Android/ChromeOS — matches
// the orange CTA and accent palette. Light-mode + dark-mode declarations
// cover browsers that swap the chrome color based on the OS color scheme.
// In Next.js 14+ themeColor must live in the `viewport` export, not `metadata`.
export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f96e03' },
    { media: '(prefers-color-scheme: dark)', color: '#1E1810' },
  ],
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Note: locale-dependent UI lives in `app/[lang]/layout.tsx` so it
  // re-renders when the user switches between `/` ↔ `/es` ↔ `/pt`. The
  // root layout in App Router is shared across all routes and does NOT
  // re-render on segment changes — keeping <Header /> here would freeze
  // its labels on the first-render locale.
  //
  // GA4 measurement ID. Set NEXT_PUBLIC_GA_MEASUREMENT_ID in .env.local
  // to override the hardcoded default. The gtag.js loader is no longer
  // emitted unconditionally here — it lives in <ConsentScripts /> which
  // checks the visitor's stored consent before loading gtag.js. Until
  // the visitor accepts analytics, NO request is made to
  // googletagmanager.com (strict GDPR posture, not just consent-mode v2
  // denied defaults).
  const h = await headers();
  const rawLocale = h.get('x-locale');
  const resolvedLocale: Locale =
    rawLocale === 'es' || rawLocale === 'pt' ? rawLocale : 'en';
  const htmlLang = LOCALE_HTML_LANG[resolvedLocale];
  const localePrefix = resolvedLocale === 'en' ? '' : `/${resolvedLocale}`;

  const offerCatalogByLocale: Record<
    Locale,
    {
      businessName: string;
      businessDesc: string;
      catalogName: string;
      aiName: string;
      aiDesc: string;
      uiuxName: string;
      uiuxDesc: string;
      webName: string;
      webDesc: string;
    }
  > = {
    en: {
      businessName: 'Andrés Morales — AI Automation & Systems Studio',
      businessDesc:
        'AI automation and systems engineering studio led by Andrés Morales alongside a multidisciplinary technical team. Engagements typically run $2,000 – $50,000+ USD.',
      catalogName: 'Services',
      aiName: 'AI Agents & Automation (Claude & Antigravity)',
      aiDesc:
        'Custom AI agents built with Claude, Antigravity, and production TypeScript/Python, wired into WhatsApp, CRMs, ERPs, and n8n when needed.',
      uiuxName: 'UI/UX Design',
      uiuxDesc:
        'Product design for SaaS dashboards, e-commerce storefronts, and internal tools. Wireframes, prototypes, and design systems in Figma.',
      webName: 'Full-Stack Web Development (Next.js)',
      webDesc:
        'Full-stack web applications and multi-tenant SaaS on Next.js, React, TypeScript, and PostgreSQL with Docker and Cloudflare.',
    },
    es: {
      businessName: 'Andrés Morales — Estudio de Automatización IA y Sistemas',
      businessDesc:
        'Estudio de automatización con IA e ingeniería de software liderado por Andrés Morales en Colombia para empresas en LATAM y EE. UU.',
      catalogName: 'Servicios',
      aiName: 'Agentes de IA y Automatización (Claude y Antigravity)',
      aiDesc:
        'Agentes de IA a medida con Claude, Antigravity y código propio conectados a WhatsApp, CRM y ERP, apoyados con n8n cuando aplica.',
      uiuxName: 'Diseño UI/UX para SaaS y E-commerce',
      uiuxDesc:
        'Diseño de producto digital, dashboards SaaS, tiendas e-commerce y sistemas de diseño en Figma enfocados en conversión.',
      webName: 'Desarrollo Web Full-Stack en Next.js',
      webDesc:
        'Plataformas web, marketplaces multi-tenant y apps SaaS en Next.js, TypeScript y PostgreSQL optimizadas para velocidad y SEO.',
    },
    pt: {
      businessName: 'Andrés Morales — Estúdio de Automação IA e Sistemas',
      businessDesc:
        'Estúdio de automação com IA e engenharia de software liderado por Andrés Morales para empresas no Brasil, LATAM e EUA.',
      catalogName: 'Serviços',
      aiName: 'Agentes de IA e Automação (Claude e Antigravity)',
      aiDesc:
        'Agentes de IA sob medida com Claude, Antigravity e código próprio integrados a WhatsApp, CRM e ERP, com n8n quando necessário.',
      uiuxName: 'Design UI/UX para SaaS e E-commerce',
      uiuxDesc:
        'Design de produto digital, dashboards SaaS, lojas e-commerce e design systems no Figma focados em conversão.',
      webName: 'Desenvolvimento Web Full-Stack em Next.js',
      webDesc:
        'Aplicações web, marketplaces multi-tenant e plataformas SaaS em Next.js, TypeScript e PostgreSQL com alto desempenho.',
    },
  };
  const localizedBiz = offerCatalogByLocale[resolvedLocale];

  // JSON-LD Person + ProfessionalService + WebSite schema for knowledge graph / rich results.
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        '@id': 'https://andresmorales.com.co/#person',
        name: 'Andrés Morales',
        givenName: 'Andrés',
        familyName: 'Morales',
        jobTitle: 'AI Automation Consultant',
        description:
          'AI & web consultant. Designs and ships AI automations, UI/UX, and production-grade web for LATAM SMBs and US startups. Founder of Andrés Morales Automation since June 2022.',
        url: 'https://andresmorales.com.co',
        image: 'https://andresmorales.com.co/uploads/IMG_20220702_142658.jpg',
        sameAs: [
          'https://www.linkedin.com/in/andresmoralesc1/',
          'https://github.com/andresmoralesc1/',
          'https://x.com/andresmoralesc1',
          'https://www.instagram.com/andres_morales_automation/',
          'https://www.facebook.com/andresmoralesautomation/',
        ],
        knowsAbout: [
          'Claude',
          'Antigravity',
          'AI Agents',
          'AI Automation',
          'Next.js',
          'Web Development',
          'UI/UX Design',
          'n8n',
        ],
        knowsLanguage: ['es', 'en', 'pt-BR'],
      },
      {
        '@type': 'ProfessionalService',
        '@id': 'https://andresmorales.com.co/#business',
        name: localizedBiz.businessName,
        image: 'https://andresmorales.com.co/uploads/IMG_20220702_142658.jpg',
        url: `https://andresmorales.com.co${localePrefix}`,
        description: localizedBiz.businessDesc,
        founder: { '@id': 'https://andresmorales.com.co/#person' },
        areaServed: [
          { '@type': 'Country', name: 'Colombia' },
          { '@type': 'Country', name: 'Mexico' },
          { '@type': 'Country', name: 'Chile' },
          { '@type': 'Country', name: 'Spain' },
          { '@type': 'Country', name: 'United States' },
          { '@type': 'Country', name: 'Brazil' },
        ],
        priceRange: '$$',
        hasOfferCatalog: {
          '@type': 'OfferCatalog',
          name: localizedBiz.catalogName,
          itemListElement: [
            {
              '@type': 'Offer',
              itemOffered: {
                '@type': 'Service',
                name: localizedBiz.aiName,
                description: localizedBiz.aiDesc,
                url: `https://andresmorales.com.co${localePrefix}/services/ai-automation`,
              },
            },
            {
              '@type': 'Offer',
              itemOffered: {
                '@type': 'Service',
                name: localizedBiz.uiuxName,
                description: localizedBiz.uiuxDesc,
                url: `https://andresmorales.com.co${localePrefix}/services/ui-ux-design`,
              },
            },
            {
              '@type': 'Offer',
              itemOffered: {
                '@type': 'Service',
                name: localizedBiz.webName,
                description: localizedBiz.webDesc,
                url: `https://andresmorales.com.co${localePrefix}/services/web-development`,
              },
            },
          ],
        },
      },
      {
        '@type': 'WebSite',
        '@id': 'https://andresmorales.com.co/#website',
        url: 'https://andresmorales.com.co',
        name: 'Andrés Morales — Portfolio',
        dateModified: '2026-12-19',
        inLanguage: htmlLang,
        publisher: { '@id': 'https://andresmorales.com.co/#person' },
      },
    ],
  };

  return (
    <html lang={htmlLang} className={onest.variable}>
      <head>
        {/* Raw OG/Twitter meta. Next's typed metadata API can't emit
            `property="og:profile"` without changing `type` to 'profile',
            and its `other` field only emits `name=` attributes. Emit the
            tags directly. LinkedIn, Facebook, and X all parse these. */}
        <meta property="og:profile" content="https://www.linkedin.com/in/andresmoralesc1/,https://www.instagram.com/andres_morales_automation/,https://www.facebook.com/andresmoralesautomation/" />
        <meta name="twitter:creator" content="@andresmoralesc1" />
        <meta name="twitter:site" content="@andresmoralesc1" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {/* Umami analytics (self-hosted at umami.andresmorales.com.co, no
            cookies, GDPR-safe). Only loaded if NEXT_PUBLIC_UMAMI_WEBSITE_ID
            is set in the environment. To enable:
              1. Self-host Umami (docker-compose in /home/telchar/umami)
              2. Add your site in the Umami admin panel
              3. Copy the website-id from Settings → Websites → Tracking code
              4. Set NEXT_PUBLIC_UMAMI_WEBSITE_ID in .env.local
            When set, the script registers `window.umami` so `track()` calls
            in lib/analytics.ts forward automatically.

            Strategy is `lazyOnload` — fires after the browser is idle, well
            past LCP. Removes the cost of a render-blocking analytics script
            and keeps the LCP image as the only critical-path request. */}
        {process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID && (
          <Script
            src="https://umami.andresmorales.com.co/script.js"
            data-website-id={process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID}
            strategy="lazyOnload"
          />
        )}

        {/* Google Analytics 4 — opt-in. Set NEXT_PUBLIC_GA_MEASUREMENT_ID
            in .env.local (e.g. G-XXXXXXXXXX) to load gtag.js. The
            loader is rendered by <ConsentScripts /> which checks the
            visitor's stored consent before fetching gtag.js. Until
            consent is granted, no request is made to
            googletagmanager.com — strict GDPR posture (not just consent
            mode v2). If the env var is unset, the loader is omitted
            entirely — useful when you're only running Umami. */}
        <ConsentScripts />
      </head>
      <body className="flex flex-col min-h-screen">
        {/* a11y: keyboard users can skip past the nav. Hidden until focused.
            Pair with id="main" on the content wrapper below. */}
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:bg-theme-1 focus:text-secondary focus:px-4 focus:py-2 focus:rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-theme-1"
        >
          Skip to main content
        </a>
        {children}
        {/* WebMCP tool registrar — exposes submit_contact / submit_brief /
            schedule_call to AI agents via document.modelContext. No UI. */}
        <WebMcpRegistrar />
      </body>
    </html>
  );
}