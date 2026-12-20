import type { MetadataRoute } from 'next';

const SITE_URL = 'https://andresmorales.com.co';

const COMMON_DISALLOW = [
  '/api/',
  '/*/admin/',
  '/admin/',
  '/amart/',
  '/brief/thanks',
  '/*/brief/thanks',
  '/unsubscribe',
  '/*/unsubscribe',
  '/delete-my-data',
  '/*/delete-my-data',
  '/drafts',
  '/*/drafts',
  '/playground',
  '/*/playground',
  '/cumple-2025',
  '/*/cumple-2025',
  '/p/', // Enlaces privados de cotizaciones
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: COMMON_DISALLOW,
      },
      // Permitir a los principales agentes y motores de IA (ChatGPT, Gemini, Claude, Perplexity, Meta, Apple)
      {
        userAgent: [
          'GPTBot',
          'ChatGPT-User',
          'OAI-SearchBot',
          'ClaudeBot',
          'Claude-Web',
          'anthropic-ai',
          'Google-Extended',
          'PerplexityBot',
          'Applebot-Extended',
          'Meta-ExternalAgent',
          'cohere-ai',
          'MistralAI-Crawler',
        ],
        allow: '/',
        disallow: COMMON_DISALLOW,
      },
      // Bloquear scrapers masivos de datos que no aportan tráfico ni citas de búsqueda
      {
        userAgent: ['Bytespider', 'CCBot'],
        disallow: '/',
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
