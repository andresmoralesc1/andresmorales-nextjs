import { getCurrentDictionary, getCurrentLocale } from '@/lib/dictionary';
import { getLocalizedPath } from '@/lib/i18n';
import { Reveal } from '@/components/reveal';
import { StaggerServices, type StaggerServiceItem } from '@/components/ui/stagger-services';

// "What we do" — 3 staggered interactive service cards. Server component wrapper
// passing localized dictionary content to the client StaggerServices carousel.
export async function ServicesIcons() {
  const [dict, locale] = await Promise.all([
    getCurrentDictionary(),
    getCurrentLocale(),
  ]);

  const services: StaggerServiceItem[] = [
    {
      id: 'ai-automation',
      indexLabel: '01',
      title: dict.homeServicesIcons.aiTitle,
      desc: dict.homeServicesIcons.aiDesc,
      href: getLocalizedPath('/services/ai-automation', locale),
      tags: ['Claude', 'Antigravity', 'AI Agents', 'n8n'],
      icon: 'ai',
    },
    {
      id: 'ui-ux-design',
      indexLabel: '02',
      title: dict.homeServicesIcons.uiTitle,
      desc: dict.homeServicesIcons.uiDesc,
      href: getLocalizedPath('/services/ui-ux-design', locale),
      tags: [
        'Figma',
        'Design Systems',
        'Microcopy',
        locale === 'en' ? 'Conversion' : locale === 'pt' ? 'Conversão' : 'Conversión',
      ],
      icon: 'ui',
    },
    {
      id: 'ai-powered-web',
      indexLabel: '03',
      title: dict.homeServicesIcons.webTitle,
      desc: dict.homeServicesIcons.webDesc,
      href: getLocalizedPath('/services/web-development', locale),
      tags: ['Next.js 16', 'TypeScript', 'PostgreSQL', 'Tailwind'],
      icon: 'web',
    },
  ];

  const exploreLabel =
    locale === 'en'
      ? 'Explore service'
      : locale === 'pt'
      ? 'Explorar serviço'
      : 'Ver detalles del servicio';

  const prevLabel =
    locale === 'en'
      ? 'Previous service'
      : locale === 'pt'
      ? 'Serviço anterior'
      : 'Servicio anterior';

  const nextLabel =
    locale === 'en'
      ? 'Next service'
      : locale === 'pt'
      ? 'Próximo serviço'
      : 'Siguiente servicio';

  return (
    <section className="section bg-background border-t border-theme-9/50">
      <Reveal className="container-page">
        <div className="text-center mb-10 max-w-2xl mx-auto">
          <p className="text-xs uppercase tracking-widest text-secondary mb-2 font-secondary font-bold">
            {dict.homeServicesIcons.eyebrow}
          </p>
          <h2 className="font-heading text-3xl md:text-5xl mb-3 text-secondary leading-tight">
            {dict.homeServicesIcons.title}
          </h2>
          <p className="text-text leading-relaxed text-sm sm:text-base">
            {dict.homeServicesIcons.subtitle}
          </p>
        </div>

        <StaggerServices
          items={services}
          exploreLabel={exploreLabel}
          prevLabel={prevLabel}
          nextLabel={nextLabel}
        />
      </Reveal>
    </section>
  );
}
