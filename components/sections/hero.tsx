import CoreHero, { type HeroLocaleData } from '@/components/ui/syntra-hero';
import { getCurrentDictionary, getCurrentLocale } from '@/lib/dictionary';
import { CALENDAR_BOOKING_URL } from '@/lib/constants';

// Section 1 of home — Syntra 3D Hero:
// Isometric 3D core with AM monogram logo, interactive level exploration,
// localized copy, former CTAs (Hablemos calendar booking & Auditoría anchor),
// contact badges, and authority metrics strip.
export async function Hero() {
  const [dict, locale] = await Promise.all([
    getCurrentDictionary(),
    getCurrentLocale(),
  ]);

  const availableText =
    locale === 'en'
      ? 'Available for new projects'
      : locale === 'pt'
      ? 'Disponível para novos projetos'
      : 'Disponible para nuevos proyectos';

  const stages =
    locale === 'en'
      ? [
          { title: 'E-commerce & Stores', apps: ['Shopify', 'WooCommerce', 'Airbnb'] },
          { title: 'Web Development & Edge', apps: ['Next.js', 'GitHub', 'PostgreSQL'] },
          { title: 'Artificial Intelligence', apps: ['Claude', 'Antigravity', 'OpenAI', 'Gemini'] },
          { title: 'Agents & Integrations', apps: ['WhatsApp', 'APIs', 'n8n', 'Instagram'] },
          { title: 'Data & Outcomes', apps: ['Excel', 'Google', 'Notion'] },
        ]
      : locale === 'pt'
      ? [
          { title: 'E-commerce & Lojas', apps: ['Shopify', 'WooCommerce', 'Airbnb'] },
          { title: 'Desenvolvimento Web & Edge', apps: ['Next.js', 'GitHub', 'PostgreSQL'] },
          { title: 'Inteligência Artificial', apps: ['Claude', 'Antigravity', 'OpenAI', 'Gemini'] },
          { title: 'Agentes & Integrações', apps: ['WhatsApp', 'APIs', 'n8n', 'Instagram'] },
          { title: 'Dados & Resultados', apps: ['Excel', 'Google', 'Notion'] },
        ]
      : [
          { title: 'E-commerce & Tiendas', apps: ['Shopify', 'WooCommerce', 'Airbnb'] },
          { title: 'Desarrollo Web & Edge', apps: ['Next.js', 'GitHub', 'PostgreSQL'] },
          { title: 'Inteligencia Artificial', apps: ['Claude', 'Antigravity', 'OpenAI', 'Gemini'] },
          { title: 'Agentes & Integraciones', apps: ['WhatsApp', 'APIs', 'n8n', 'Instagram'] },
          { title: 'Datos & Resultados', apps: ['Excel', 'Google', 'Notion'] },
        ];

  const metrics = [
    {
      value: '+500 hrs/m',
      label:
        locale === 'en'
          ? 'Saved in manual tasks'
          : locale === 'pt'
          ? 'Economizadas / mês'
          : 'Ahorro en tareas',
    },
    {
      value: '32+ Apps',
      label:
        locale === 'en'
          ? 'Live in production'
          : locale === 'pt'
          ? 'Em produção ativa'
          : 'En producción real',
    },
    {
      value: '100 / 100',
      label:
        locale === 'en'
          ? 'Google PageSpeed'
          : locale === 'pt'
          ? 'Pontuação PageSpeed'
          : 'Google PageSpeed',
    },
  ];

  const heroData: HeroLocaleData = {
    locale,
    name: dict.homeHero.name,
    role1: dict.homeHero.role1,
    role2: dict.homeHero.role2,
    cta: dict.homeHero.cta,
    auditCta: dict.homeHero.auditCta || (locale === 'en' ? 'Audit' : locale === 'pt' ? 'Auditoria' : 'Auditoría'),
    availableText,
    email: 'info@andresmorales.com.co',
    whatsapp: 'https://wa.me/573161482507',
    calendarUrl: CALENDAR_BOOKING_URL,
    levelsText: locale === 'en' ? 'Levels:' : locale === 'pt' ? 'Níveis:' : 'Niveles:',
    closeText: locale === 'en' ? 'Close' : locale === 'pt' ? 'Fechar' : 'Cerrar',
    hintHover:
      locale === 'en'
        ? 'Hover or select an architectural level'
        : locale === 'pt'
        ? 'Passe o cursor ou selecione um nível'
        : 'Pasa el cursor o selecciona un nivel',
    hintTap:
      locale === 'en'
        ? 'Tap to select an architectural level'
        : locale === 'pt'
        ? 'Toque para selecionar um nível'
        : 'Toca para seleccionar un nivel',
    stages,
    metrics,
  };

  return <CoreHero withNavbar={false} heroData={heroData} />;
}
