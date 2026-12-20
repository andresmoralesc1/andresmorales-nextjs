import { TrackLink } from '@/components/track';
import { CALENDAR_BOOKING_URL } from '@/lib/constants';

interface BlogCtaBoxProps {
  lang: 'es' | 'en' | 'pt';
}

export function BlogCtaBox({ lang }: BlogCtaBoxProps) {
  const content = {
    es: {
      badge: 'CONSULTORÍA & ARQUITECTURA',
      title: '¿Quieres automatizar tu operación o acelerar tu producto digital?',
      desc: 'Diseñamos pipelines con IA y n8n, apps full-stack en Next.js y servidores blindados en producción. Hablemos de números y arquitectura.',
      cta: 'Agendar llamada técnica de 30 min gratis',
      portfolioBtn: 'Explorar 32+ proyectos en vivo',
      briefBtn: 'Enviar brief rápido',
    },
    en: {
      badge: 'CONSULTING & ARCHITECTURE',
      title: 'Need to automate operations or ship a production web platform?',
      desc: 'We architect n8n & AI pipelines, full-stack Next.js platforms, and hardened Linux infrastructure. Let’s talk architecture and measurable ROI.',
      cta: 'Book a free 30-min architecture call',
      portfolioBtn: 'Explore 32+ live projects',
      briefBtn: 'Send a quick brief',
    },
    pt: {
      badge: 'CONSULTORIA & ARQUITETURA',
      title: 'Quer automatizar sua operação ou acelerar sua plataforma digital?',
      desc: 'Construímos pipelines com IA e n8n, apps full-stack em Next.js e infraestrutura Linux segura com foco em ROI real.',
      cta: 'Agendar reunião técnica de 30 min grátis',
      portfolioBtn: 'Explorar 32+ projetos no ar',
      briefBtn: 'Enviar briefing rápido',
    },
  }[lang];

  const portfolioHref = lang === 'en' ? '/portfolio' : `/${lang}/portfolio`;
  const briefHref = lang === 'en' ? '/brief-web' : `/${lang}/brief-web`;

  return (
    <section className="my-14 relative overflow-hidden rounded-2xl border border-[#2d261f] bg-gradient-to-br from-[#1E1810] via-[#1a1510] to-[#120f0c] p-6 sm:p-8 md:p-10 shadow-xl">
      {/* Subtle warm radial glow */}
      <div className="absolute -top-24 -right-24 w-72 h-72 bg-[#f96e03]/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-7">
        <div className="max-w-xl space-y-3">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono font-bold tracking-wider uppercase bg-[#f96e03]/15 text-[#ff9340] border border-[#f96e03]/30">
            <span className="w-1.5 h-1.5 rounded-full bg-[#f96e03] animate-pulse" />
            {content.badge}
          </span>
          <h2 className="font-heading text-2xl md:text-3xl font-bold text-white tracking-tight leading-snug">
            {content.title}
          </h2>
          <p className="text-sm text-stone-300 leading-relaxed">
            {content.desc}
          </p>
        </div>

        <div className="flex flex-col gap-2.5 min-w-[240px] shrink-0">
          <a
            href={CALENDAR_BOOKING_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-xl text-xs sm:text-sm font-secondary font-bold bg-theme-1 hover:bg-theme-2 text-secondary shadow-[0_6px_20px_rgba(249,110,3,0.3)] transition-all text-center"
          >
            <span>{content.cta}</span>
            <span aria-hidden="true">↗</span>
          </a>

          <div className="grid grid-cols-2 gap-2">
            <TrackLink
              href={portfolioHref}
              event="cta_clicked"
              label="blog-cta-box-portfolio"
              className="inline-flex items-center justify-center px-3 py-2 min-h-[40px] rounded-xl text-[11px] font-secondary font-bold text-stone-200 hover:text-white bg-white/10 hover:bg-white/15 border border-white/10 transition-colors text-center"
            >
              {content.portfolioBtn}
            </TrackLink>
            <TrackLink
              href={briefHref}
              event="cta_clicked"
              label="blog-cta-box-brief"
              className="inline-flex items-center justify-center px-3 py-2 min-h-[40px] rounded-xl text-[11px] font-secondary font-bold text-stone-200 hover:text-white bg-white/10 hover:bg-white/15 border border-white/10 transition-colors text-center"
            >
              {content.briefBtn}
            </TrackLink>
          </div>
        </div>
      </div>
    </section>
  );
}
