import Image from 'next/image';
import Link from 'next/link';
import { getCurrentDictionary, getCurrentLocale } from '@/lib/dictionary';
import { getLocalizedPath } from '@/lib/i18n';
import { ExternalLink, ArrowRight } from 'lucide-react';

// RecentWork — Flagship 4 Projects Showcase.
// Features Barriotech, Kambelleh PMS, ¡Qué Nivel, Maribel!, and El Gato Colectivo.

type FlagshipProject = {
  key: string;
  image: string;
  mobileImage: string;
  liveUrl: string;
  caseStudySlug: string;
  demoUrl?: string;
  demoBadge?: string;
  tags: string[];
};

const FLAGSHIP_PROJECTS: FlagshipProject[] = [
  {
    key: 'proj1',
    image: '/sites/gps_andresmorales_com_co.png',
    mobileImage: '/sites/mobile/barriotech.png',
    liveUrl: 'https://barriotech.com.co/',
    caseStudySlug: 'barriotech',
    tags: ['Next.js', 'PostgreSQL', 'Leaflet', 'Wompi'],
  },
  {
    key: 'proj3',
    image: '/sites/kambelleh_dashboard.png',
    mobileImage: '/sites/mobile/kambelleh_v2.png',
    liveUrl: 'https://dash.andresmorales.com.co/login',
    demoUrl: 'https://dash.andresmorales.com.co/login',
    demoBadge: '1-Click Demo',
    caseStudySlug: 'kambelleh',
    tags: ['Next.js', 'PostgreSQL', 'Prisma', 'Multi-tenant'],
  },
  {
    key: 'proj16',
    image: '/sites/quenivel_home.png',
    mobileImage: '/sites/mobile/quenivel.png',
    liveUrl: 'https://quenivelmaribel.com/',
    caseStudySlug: 'que-nivel-maribel',
    tags: ['Next.js', 'Ticketing', 'CRM', 'Wompi'],
  },
  {
    key: 'proj10',
    image: '/sites/gato_home_v2.png',
    mobileImage: '/sites/mobile/gato_v2.png',
    liveUrl: 'https://gatocolectivo.com/',
    caseStudySlug: 'gato-colectivo',
    tags: ['Next.js', 'Marketplace', 'Wompi', 'Multi-tenant'],
  },
];

export async function RecentWork() {
  const [dict, locale] = await Promise.all([
    getCurrentDictionary(),
    getCurrentLocale(),
  ]);

  const r = dict.homeRecent as unknown as {
    eyebrow: string;
    title: string;
    subtitle: string;
    viewAll: string;
    liveBadge: string;
  };

  const p = dict.portfolio as unknown as Record<string, string>;
  const portfolioHref = getLocalizedPath('/portfolio', locale);
  const ui =
    locale === 'en'
      ? {
          mobileSuffix: 'Mobile',
          demoBadge: '1-Click Demo',
          openDemo: 'Open Demo',
          viewLive: 'View Live',
          caseLabel: 'Case',
          explore3d: 'Explore full 3D Gallery',
        }
      : locale === 'pt'
      ? {
          mobileSuffix: 'Celular',
          demoBadge: 'Demo 1-Clique',
          openDemo: 'Abrir Demo',
          viewLive: 'Ver no Ar',
          caseLabel: 'Caso',
          explore3d: 'Explorar galeria 3D completa',
        }
      : {
          mobileSuffix: 'Móvil',
          demoBadge: 'Demo 1-Clic',
          openDemo: 'Abrir Demo',
          viewLive: 'Ver en Vivo',
          caseLabel: 'Caso',
          explore3d: 'Explorar galería 3D completa',
        };

  return (
    <section className="section bg-theme-5 overflow-hidden relative">
      <div className="container-page">
        {/* Section Header */}
        <div className="text-center mb-10 max-w-3xl mx-auto">
          <p className="text-xs uppercase tracking-widest text-secondary mb-2 font-secondary font-bold">
            {r.eyebrow}
          </p>
          <h2 className="font-heading text-3xl md:text-5xl mb-4 text-secondary leading-tight">
            {r.title}
          </h2>
          <p className="text-text text-base md:text-lg leading-relaxed">
            {r.subtitle}
          </p>
        </div>

        {/* 4 Flagship Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {FLAGSHIP_PROJECTS.map((proj) => {
            const title = p[`${proj.key}Title`];
            const subtitle = p[`${proj.key}Subtitle`];
            const desc = p[`${proj.key}Desc`];
            const metric = p[`${proj.key}Metric`];

            const caseStudyHref = getLocalizedPath(`/work/${proj.caseStudySlug}`, locale);
            const liveHref = proj.demoUrl?.startsWith('/')
              ? getLocalizedPath(proj.demoUrl, locale)
              : proj.liveUrl;
            const isInternalDemo = liveHref.startsWith('/');

            return (
              <div
                key={proj.key}
                className="group flex flex-col bg-primary rounded-3xl overflow-hidden border border-theme-9 hover:border-theme-1 shadow-md hover:shadow-2xl transition-all duration-300 hover:-translate-y-1.5"
              >
                {/* Image Container with Responsive Mobile/Desktop Previews & Badges */}
                <div className="relative aspect-[4/5] md:aspect-[16/10] overflow-hidden bg-theme-9">
                  <Image
                    src={proj.mobileImage}
                    alt={`${title} (${ui.mobileSuffix})`}
                    fill
                    loading="lazy"
                    sizes="(max-width: 768px) 100vw, 25vw"
                    className="md:hidden object-cover object-top group-hover:scale-105 transition-transform duration-700"
                  />
                  <Image
                    src={proj.image}
                    alt={title}
                    fill
                    loading="lazy"
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
                    className="hidden md:block object-cover object-top group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 z-10">
                    <span className="text-[10px] uppercase tracking-wider text-secondary font-secondary font-bold px-2.5 py-1 rounded-full bg-theme-1 shadow-md backdrop-blur">
                      {metric || r.liveBadge}
                    </span>
                    {proj.demoBadge && (
                      <span className="text-[10px] font-mono font-bold px-2.5 py-1 rounded-full bg-secondary text-primary border border-white/15 shadow-sm">
                        {ui.demoBadge}
                      </span>
                    )}
                  </div>
                </div>

                {/* Card Content */}
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] uppercase tracking-widest text-secondary font-secondary font-bold opacity-80 block mb-1.5">
                      {subtitle}
                    </span>
                    <h3 className="font-heading text-lg font-bold mb-2 text-secondary leading-snug group-hover:text-accent transition-colors">
                      {title}
                    </h3>
                    <p className="text-xs text-text leading-relaxed mb-4 line-clamp-3">
                      {desc}
                    </p>

                    {/* Tech Tags */}
                    <div className="flex flex-wrap gap-1.5 mb-5">
                      {proj.tags.map((tag) => (
                        <span
                          key={tag}
                          className="text-[10px] px-2 py-0.5 rounded-md bg-theme-5 border border-theme-9 text-text font-medium"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Actions with >= 44px touch targets for mobile accessibility */}
                  <div className="pt-3 border-t border-theme-9 flex items-center justify-between gap-2">
                    <Link
                      href={liveHref}
                      {...(isInternalDemo ? {} : { target: '_blank', rel: 'noreferrer' })}
                      className="inline-flex items-center justify-center min-h-[44px] gap-1.5 text-xs font-secondary font-bold text-secondary bg-theme-1 hover:bg-theme-2 px-4 py-2 rounded-xl shadow-sm transition-all hover:scale-105 active:scale-95"
                    >
                      <span>{proj.demoBadge ? ui.openDemo : ui.viewLive}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </Link>

                    <Link
                      href={caseStudyHref}
                      className="inline-flex items-center justify-center min-h-[44px] px-3 gap-1 text-xs font-secondary font-bold text-secondary hover:text-accent opacity-80 hover:opacity-100 transition-colors"
                    >
                      <span>{ui.caseLabel}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom CTA to Full Portfolio */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-12">
          <Link
            href={`${portfolioHref}#proyectos`}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-theme-1 text-secondary hover:bg-theme-2 font-secondary font-bold text-sm shadow-lg transition-all hover:scale-105"
          >
            <span>{ui.explore3d}</span>
            <span aria-hidden>↗</span>
          </Link>
          <Link
            href={portfolioHref}
            className="inline-flex items-center gap-2 text-sm font-secondary font-bold text-secondary hover:text-accent transition-colors"
          >
            {r.viewAll}
          </Link>
        </div>
      </div>
    </section>
  );
}

export default RecentWork;
