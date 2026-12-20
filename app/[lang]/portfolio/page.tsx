import { pageMetadata } from '@/lib/metadata';
import { wpImage } from '@/lib/theme';
import { YoutubeEmbed } from '@/components/YoutubeEmbed';
import { LazyParticles } from '@/components/lazy-particles';
import { Cta } from '@/components/sections/cta';
import { PortfolioInteractiveGrid, type ProjectItem, type AutomationItem } from '@/components/sections/portfolio-interactive-grid';
import { PortfolioFloatingDock } from '@/components/sections/portfolio-floating-dock';
import { PortfolioRoiCalculator } from '@/components/sections/portfolio-roi-calculator';
import { PortfolioFaq } from '@/components/sections/portfolio-faq';
import { DeveloperTerminalModal } from '@/components/ui/developer-terminal-modal';
import Image from 'next/image';
import Link from 'next/link';
import { getCurrentDictionary, getCurrentLocale } from '@/lib/dictionary';
import { LOCALES, isLocale, getDictionary } from '@/lib/i18n';
import { Reveal } from '@/components/reveal';
import { JsonLd, breadcrumbSchema } from '@/lib/json-ld';
import { CALENDAR_BOOKING_URL } from '@/lib/constants';
import { Zap, Layers, ShoppingBag, Quote, Store, ExternalLink } from 'lucide-react';
import type { Metadata } from 'next';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const safeLang = isLocale(lang) ? lang : 'en';
  const dict = await getDictionary(safeLang);
  return pageMetadata({
    title: dict.metadata.portfolioTitle,
    description: dict.metadata.portfolioDescription,
    locale: safeLang,
    path: '/portfolio',
    type: 'website',
  });
}

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

type ProjectDefinition = {
  key: string;
  image: string;
  mobileImage?: string;
  href?: string;
  caseStudySlug?: string;
  category: 'saas' | 'ecommerce' | 'ai';
  tags: string[];
  status?: 'live' | 'archived';
  access?: {
    email: string;
    password: string;
  };
};

const FEATURED_PROJECTS: ProjectDefinition[] = [
  {
    key: 'proj1',
    image: '/sites/gps_andresmorales_com_co.png',
    mobileImage: '/sites/mobile/barriotech.png',
    href: 'https://barriotech.com.co/',
    caseStudySlug: 'barriotech',
    category: 'saas',
    tags: ['Next.js', 'PostgreSQL', 'Leaflet', 'Wompi'],
  },
  {
    key: 'proj3',
    image: '/sites/kambelleh_dashboard.png',
    mobileImage: '/sites/mobile/kambelleh_v2.png',
    href: 'https://dash.andresmorales.com.co/login',
    caseStudySlug: 'kambelleh',
    category: 'saas',
    tags: ['Next.js', 'PostgreSQL', 'Prisma', 'Multi-tenant'],
    access: {
      email: 'admin@kambelleh.com',
      password: 'Kambelleh2026!',
    },
  },
  {
    key: 'projCms',
    image: '/sites/cms_demo_preview.png',
    mobileImage: '/sites/mobile/cms.png',
    href: '/demo/cms',
    caseStudySlug: 'cms-andres-morales',
    category: 'saas',
    tags: ['Next.js 16', 'TypeScript', 'n8n', 'Mailcow', 'CRM Sandbox'],
  },
  {
    key: 'proj10',
    image: '/sites/gato_home_v2.png',
    mobileImage: '/sites/mobile/gato_v2.png',
    href: 'https://gatocolectivo.com/',
    caseStudySlug: 'gato-colectivo',
    category: 'saas',
    tags: ['Next.js', 'Marketplace', 'Wompi', 'Leaflet', 'Multi-tenant'],
  },
  {
    key: 'proj2',
    image: '/sites/juanbecerra_co.png',
    mobileImage: '/sites/mobile/juanbecerra.png',
    href: 'https://www.juanbecerra.co/',
    caseStudySlug: 'juan-becerra',
    category: 'ecommerce',
    tags: ['Next.js', 'Shopify Storefront', 'TypeScript'],
  },
  {
    key: 'proj4',
    image: '/sites/temptum_home.png',
    mobileImage: '/sites/mobile/temptum.png',
    href: 'https://temptum.io/',
    caseStudySlug: 'temptum',
    category: 'ai',
    tags: ['Next.js 16', 'TypeScript', 'Brevo API'],
  },
  {
    key: 'proj5',
    image: '/sites/superllantas_co.png',
    mobileImage: '/sites/mobile/superllantas.png',
    href: 'https://superllantas.co/',
    caseStudySlug: 'superllantas',
    category: 'ecommerce',
    tags: ['Next.js', 'Catálogo 4x4', 'PostgreSQL'],
  },
  {
    key: 'proj21',
    image: '/sites/property-pms.png',
    mobileImage: '/sites/mobile/property-pms.png',
    href: 'https://property.andresmorales.com.co',
    category: 'saas',
    tags: ['Next.js', 'AI Booking', 'PMS', 'PostgreSQL'],
  },
  {
    key: 'proj22',
    image: '/sites/warriorscolombia.png',
    mobileImage: '/sites/mobile/warriorscolombia.png',
    href: 'https://warriorscolombia.com',
    category: 'ecommerce',
    tags: ['E-commerce', 'Táctico', 'Sistecredito', 'Colombia'],
  },
  {
    key: 'proj23',
    image: '/sites/arquicons.png',
    mobileImage: '/sites/mobile/arquicons.png',
    href: 'https://arquicons-six.vercel.app',
    category: 'saas',
    tags: ['Next.js', 'BIM 3D', 'Calculadora Costos', 'Arquitectura'],
  },
  {
    key: 'proj24',
    image: '/sites/kinky-finger-picker.png',
    mobileImage: '/sites/mobile/kinky-finger-picker.png',
    href: 'https://kinky-finger-picker.vercel.app',
    category: 'saas',
    tags: ['React Native', 'Expo', 'Multijugador', 'Gamificación'],
  },
  {
    key: 'proj6',
    image: '/sites/soapartesana_vercel_app.png',
    mobileImage: '/sites/mobile/soapartesana.png',
    href: 'https://soapartesana.vercel.app/',
    caseStudySlug: 'soapartesana',
    category: 'ecommerce',
    tags: ['Next.js', 'Shopify Headless', 'Tailwind'],
  },
  {
    key: 'proj7',
    image: '/sites/carmen-job-search_vercel_app.png',
    mobileImage: '/sites/mobile/carmen-job-search.png',
    href: 'https://carmen-job-search.vercel.app/',
    caseStudySlug: 'carmen-job-search',
    category: 'ai',
    tags: ['Next.js', 'OpenAI API', 'Agentes IA'],
  },
  {
    key: 'proj8',
    image: '/sites/talobot_vercel_app_es.png',
    mobileImage: '/sites/mobile/talobot.png',
    href: 'https://talobot.vercel.app/es',
    caseStudySlug: 'talobot',
    category: 'ai',
    tags: ['Next.js', 'Claude API', 'Chatbot'],
  },
  {
    key: 'proj9',
    image: '/sites/cleida_home.png',
    mobileImage: '/sites/mobile/cleida.png',
    href: 'https://cleida.com.co/',
    caseStudySlug: 'cleida',
    category: 'ai',
    tags: ['Next.js', 'Mailcow', 'Infraestructura'],
  },
];

const MORE_PROJECTS: ProjectDefinition[] = [
  {
    key: 'proj11',
    image: '/sites/mecca_home.png',
    caseStudySlug: 'mecca',
    category: 'ecommerce',
    tags: ['Next.js', 'Mastershop API', '568 SKUs'],
    status: 'archived',
  },
  {
    key: 'proj13',
    image: '/sites/hubiagency_vercel_app.png',
    mobileImage: '/sites/mobile/hubiagency.png',
    href: 'https://hubiagency.vercel.app/',
    caseStudySlug: 'hubiagency',
    category: 'ai',
    tags: ['Next.js', 'Tailwind', 'Vercel'],
  },
  {
    key: 'proj14',
    image: '/sites/impresos_americana.png',
    mobileImage: '/sites/mobile/impresos-americana.png',
    href: 'https://impresos-americana.vercel.app',
    caseStudySlug: 'impresos-americana',
    category: 'ecommerce',
    tags: ['Next.js', 'Cotizador 3D', 'Tailwind', 'Material POP'],
  },
  {
    key: 'proj15',
    image: '/sites/embryoglass_home.png',
    mobileImage: '/sites/mobile/embryoglass.png',
    caseStudySlug: 'embryoglass',
    category: 'saas',
    tags: ['Next.js 16', 'TypeScript', 'White Glass', 'HealthTech'],
  },
  {
    key: 'proj16',
    image: '/sites/quenivel_home.png',
    mobileImage: '/sites/mobile/quenivel.png',
    href: 'https://quenivelmaribel.com',
    caseStudySlug: 'que-nivel-maribel',
    category: 'saas',
    tags: ['Next.js 15', 'Prisma', 'CRM Cultural', 'Eventos'],
  },
  {
    key: 'proj17',
    image: '/sites/liz_candelo.png',
    mobileImage: '/sites/mobile/liz-candelo.png',
    href: 'https://liz-candelo-poeta.vercel.app',
    caseStudySlug: 'liz-candelo',
    category: 'saas',
    tags: ['Next.js', 'TypeScript', 'Archivo Poético', 'Editorial'],
  },
  {
    key: 'proj18',
    image: '/sites/toryskateshop_com.png',
    href: 'https://github.com/andresmoralesc1/Tory_chatbot',
    category: 'ecommerce',
    tags: ['WooCommerce', 'Chatbot IA', 'Streetwear', 'E-commerce'],
  },
];

// Multi-tenant storefronts powered by the El Gato Colectivo platform (proj10).
// Kept separate from the main 3D gallery so flagship SaaS/AI/E-commerce projects
// stay sharp while still showcasing the 13 live tenant deployments.
const GATO_ECOSYSTEM_STORES: ProjectDefinition[] = [
  {
    key: 'proj25',
    image: '/sites/fitjswellbeing.png',
    mobileImage: '/sites/mobile/fitjswellbeing.png',
    href: 'https://fitjswellbeing.gatocolectivo.com',
    category: 'ecommerce',
    tags: ['Next.js', 'E-commerce', 'Tailwind', 'Bienestar'],
  },
  {
    key: 'proj26',
    image: '/sites/luzdeluna.png',
    mobileImage: '/sites/mobile/luzdeluna.png',
    href: 'https://luzdeluna.gatocolectivo.com',
    category: 'ecommerce',
    tags: ['Next.js', 'Joyería', 'TypeScript', 'Editorial'],
  },
  {
    key: 'proj27',
    image: '/sites/raicesvivasbykim.png',
    mobileImage: '/sites/mobile/raicesvivasbykim.png',
    href: 'https://raicesvivasbykim.gatocolectivo.com',
    category: 'ecommerce',
    tags: ['Next.js', 'Botánica', 'Tailwind', 'E-commerce'],
  },
  {
    key: 'proj28',
    image: '/sites/laartistabakery.png',
    mobileImage: '/sites/mobile/laartistabakery.png',
    href: 'https://laartistabakery.gatocolectivo.com',
    category: 'ecommerce',
    tags: ['Next.js', 'Repostería', 'Pedidos Online', 'Tailwind'],
  },
  {
    key: 'proj29',
    image: '/sites/zealebraacrochet.png',
    mobileImage: '/sites/mobile/zealebraacrochet.png',
    href: 'https://zealebraacrochet.gatocolectivo.com',
    category: 'ecommerce',
    tags: ['Next.js', 'Artesanal', 'Catálogo', 'TypeScript'],
  },
  {
    key: 'proj30',
    image: '/sites/velascandi.png',
    mobileImage: '/sites/mobile/velascandi.png',
    href: 'https://velascandi.gatocolectivo.com',
    category: 'ecommerce',
    tags: ['Next.js', 'E-commerce', 'Velas Botánicas', 'Tailwind'],
  },
  {
    key: 'proj31',
    image: '/sites/opuamesa.png',
    mobileImage: '/sites/mobile/opuamesa.png',
    href: 'https://opuamesa.gatocolectivo.com',
    category: 'ecommerce',
    tags: ['Next.js', 'Interactivo', 'Artesanía', 'TypeScript'],
  },
  {
    key: 'proj32',
    image: '/sites/accesorioslejen.png',
    mobileImage: '/sites/mobile/accesorioslejen.png',
    href: 'https://accesorioslejen.gatocolectivo.com',
    category: 'ecommerce',
    tags: ['Next.js', 'Joyería 316L', 'Modo Luz/Noche', 'Tailwind'],
  },
  {
    key: 'proj33',
    image: '/sites/personalizatusideas.png',
    mobileImage: '/sites/mobile/personalizatusideas.png',
    href: 'https://personalizatusideas.gatocolectivo.com',
    category: 'ecommerce',
    tags: ['Next.js', 'Personalización DTF', 'Catálogo', 'Tailwind'],
  },
  {
    key: 'proj34',
    image: '/sites/gaiadescubre.png',
    mobileImage: '/sites/mobile/gaiadescubre.png',
    href: 'https://gaiadescubre.gatocolectivo.com',
    category: 'ecommerce',
    tags: ['Next.js', 'Diseño Textil', 'WhatsApp', 'Tailwind'],
  },
  {
    key: 'proj35',
    image: '/sites/figaratto.png',
    mobileImage: '/sites/mobile/figaratto.png',
    href: 'https://figaratto.gatocolectivo.com',
    category: 'ecommerce',
    tags: ['Next.js', 'Pastelería de Autor', 'Pedidos', 'Tailwind'],
  },
  {
    key: 'proj36',
    image: '/sites/clepsidravioleta.png',
    mobileImage: '/sites/mobile/clepsidravioleta.png',
    href: 'https://clepsidravioleta.gatocolectivo.com',
    category: 'ecommerce',
    tags: ['Next.js', 'Boutique Gótica', 'Acero 316L', 'Tailwind'],
  },
  {
    key: 'proj37',
    image: '/sites/afrobella.png',
    mobileImage: '/sites/mobile/afrobella.png',
    href: 'https://afrobella.gatocolectivo.com',
    category: 'ecommerce',
    tags: ['Next.js', 'Cosmética Capilar', 'Asesoría', 'Tailwind'],
  },
];

const TAG_TRANSLATIONS: Record<string, { en: string; pt: string }> = {
  'Catálogo 4x4': { en: '4x4 Catalog', pt: 'Catálogo 4x4' },
  'Táctico': { en: 'Tactical', pt: 'Tático' },
  'Calculadora Costos': { en: 'Cost Estimator', pt: 'Calculadora de Custos' },
  'Arquitectura': { en: 'Architecture', pt: 'Arquitetura' },
  'Multijugador': { en: 'Multiplayer', pt: 'Multijogador' },
  'Gamificación': { en: 'Gamification', pt: 'Gamificação' },
  'Agentes IA': { en: 'AI Agents', pt: 'Agentes de IA' },
  'Infraestructura': { en: 'Infrastructure', pt: 'Infraestrutura' },
  'Cotizador 3D': { en: '3D Quoter', pt: 'Orçador 3D' },
  'Eventos': { en: 'Events', pt: 'Eventos' },
  'Archivo Poético': { en: 'Poetry Archive', pt: 'Arquivo Poético' },
  'Chatbot IA': { en: 'AI Chatbot', pt: 'Chatbot IA' },
  'PMS Tiempo Real': { en: 'Real-Time PMS', pt: 'PMS Tempo Real' },
  'Multicanal': { en: 'Omnichannel', pt: 'Multicanal' },
  'Bienestar': { en: 'Wellness', pt: 'Bem-estar' },
  'Joyería': { en: 'Jewelry', pt: 'Joalheria' },
  'Botánica': { en: 'Botanical', pt: 'Botânica' },
  'Repostería': { en: 'Bakery', pt: 'Confeitaria' },
  'Pedidos Online': { en: 'Online Orders', pt: 'Pedidos Online' },
  'Artesanal': { en: 'Handcrafted', pt: 'Artesanal' },
  'Catálogo': { en: 'Catalog', pt: 'Catálogo' },
  'Velas Botánicas': { en: 'Botanical Candles', pt: 'Velas Botânicas' },
  'Interactivo': { en: 'Interactive', pt: 'Interativo' },
  'Artesanía': { en: 'Crafts', pt: 'Artesanato' },
  'Joyería 316L': { en: '316L Jewelry', pt: 'Joias 316L' },
  'Modo Luz/Noche': { en: 'Light/Dark Mode', pt: 'Modo Claro/Escuro' },
  'Personalización DTF': { en: 'DTF Custom Print', pt: 'Personalização DTF' },
  'Diseño Textil': { en: 'Textile Design', pt: 'Design Têxtil' },
  'Pastelería de Autor': { en: 'Artisan Pastry', pt: 'Confeitaria Autoral' },
  'Pedidos': { en: 'Orders', pt: 'Pedidos' },
  'Boutique Gótica': { en: 'Gothic Boutique', pt: 'Boutique Gótica' },
  'Acero 316L': { en: '316L Steel', pt: 'Aço 316L' },
  'Cosmética Capilar': { en: 'Haircare', pt: 'Cosmética Capilar' },
  'Asesoría': { en: 'Advisory', pt: 'Consultoria' },
};

function localizeTag(tag: string, lang: string): string {
  if (lang === 'en') return TAG_TRANSLATIONS[tag]?.en || tag;
  if (lang === 'pt') return TAG_TRANSLATIONS[tag]?.pt || tag;
  return tag;
}

const AUTOMATION_CASES = ['case1', 'case2', 'case3', 'case4'] as const;

const AUTOMATION_TAGS: Record<(typeof AUTOMATION_CASES)[number], string[]> = {
  case1: ['WhatsApp API', 'n8n', 'PMS Tiempo Real'],
  case2: ['WhatsApp Bot', 'OpenAI Audio', 'ERP Sync'],
  case3: ['ERP Sync', 'Webhooks', 'PostgreSQL'],
  case4: ['Next.js', 'n8n', 'Multicanal'],
};

const AUTOMATION_PIPELINES: Record<
  'es' | 'en' | 'pt',
  Record<(typeof AUTOMATION_CASES)[number], { from: string; mid: string; to: string }>
> = {
  es: {
    case1: { from: 'Chat WhatsApp', mid: 'Agente IA + PMS', to: 'Pago & Reserva' },
    case2: { from: 'Audio / Foto Obra', mid: 'IA Extracción', to: 'ERP Central' },
    case3: { from: 'ERP Almacén', mid: 'Sync Bidireccional', to: '0 Quiebres' },
    case4: { from: '1 Clic Admin', mid: 'Orquestador n8n', to: '5 Canales' },
  },
  en: {
    case1: { from: 'WhatsApp Chat', mid: 'AI Agent + PMS', to: 'Payment & Booking' },
    case2: { from: 'Site Audio / Photo', mid: 'AI Extraction', to: 'Central ERP' },
    case3: { from: 'Warehouse ERP', mid: '2-Way Sync', to: '0 Stockouts' },
    case4: { from: '1-Click Admin', mid: 'n8n Orchestrator', to: '5 Channels' },
  },
  pt: {
    case1: { from: 'Chat WhatsApp', mid: 'Agente IA + PMS', to: 'Pagamento & Reserva' },
    case2: { from: 'Áudio / Foto Obra', mid: 'Extração IA', to: 'ERP Central' },
    case3: { from: 'ERP Estoque', mid: 'Sync Bidirecional', to: '0 Rupturas' },
    case4: { from: '1 Clique Admin', mid: 'Orquestrador n8n', to: '5 Canais' },
  },
};

function parseAutomationDesc(raw: string): {
  bullets: Array<{ label?: string; body: string }>;
  quote?: { author: string; text: string };
} {
  const quoteMatch = raw.match(
    /\[(?:TESTIMONIO REAL DEL CLIENTE|REAL CLIENT TESTIMONIAL|DEPOIMENTO REAL DO CLIENTE):\s*([^\]]+)\]/i
  );
  let quote: { author: string; text: string } | undefined;
  let cleaned = raw;

  if (quoteMatch) {
    cleaned = raw.replace(quoteMatch[0], '').trim();
    const inner = quoteMatch[1].trim();
    const colonIdx = inner.indexOf(':');
    if (colonIdx > 0) {
      const author = inner.slice(0, colonIdx).trim();
      const text = inner.slice(colonIdx + 1).trim().replace(/^["“]|["”]$/g, '');
      quote = { author, text };
    } else {
      quote = { author: '', text: inner };
    }
  }

  const lines = cleaned
    .split('\n')
    .map((l) => l.replace(/^•\s*/, '').trim())
    .filter(Boolean);

  const bullets = lines.map((line) => {
    const idx = line.indexOf(':');
    if (idx > 0 && idx < 32) {
      return {
        label: line.slice(0, idx).trim(),
        body: line.slice(idx + 1).trim(),
      };
    }
    return { body: line };
  });

  return { bullets, quote };
}

const PORTFOLIO_FAQS: Record<
  'en' | 'es' | 'pt',
  Array<{ question: string; answer: string }>
> = {
  es: [
    {
      question: '¿Qué tipo de proyectos y automatizaciones desarrollas?',
      answer:
        'Diseño y construyo soluciones digitales de alto impacto: desde plataformas web y aplicaciones SaaS en Next.js 16 y PostgreSQL, hasta arquitecturas de automatización con n8n, Make y agentes de IA autónomos que eliminan tareas operativas manuales en e-commerce, logística y servicios.',
    },
    {
      question: '¿Cuánto tiempo toma implementar un flujo de automatización o una web app?',
      answer:
        'Los flujos de automatización e integraciones de IA suelen completarse en 1 a 2 semanas. Plataformas web completas y aplicaciones SaaS a medida toman habitualmente entre 3 y 6 semanas con entregas funcionales semanales.',
    },
    {
      question: '¿Cómo se integran las automatizaciones con las herramientas que ya uso?',
      answer:
        'No necesitas cambiar tu software actual. Nos conectamos directamente mediante Webhooks, APIs REST y bases de datos a herramientas como Shopify, WooCommerce, Mercado Libre, Google Sheets, WhatsApp, CRM (HubSpot, Brevo) y ERPs existentes.',
    },
    {
      question: '¿Qué retorno de inversión (ROI) promedio tienen estos desarrollos?',
      answer:
        'Nuestros clientes logran recuperar más del 70% del tiempo operativo invertido en tareas repetitivas, ahorrando en promedio entre $1,000 y $3,500 USD al mes, además de reducir a cero las comisiones a plataformas intermediarias al contar con infraestructura propia.',
    },
    {
      question: '¿Quién es el dueño del código fuente y los accesos?',
      answer:
        'Tú eres el dueño al 100%. Todo el código fuente en GitHub, los contenedores, las bases de datos y las cuentas de despliegue se entregan documentados y bajo tu propiedad directa.',
    },
  ],
  en: [
    {
      question: 'What kind of systems and automations do you build?',
      answer:
        'I build full-stack web platforms and SaaS on Next.js 16 + PostgreSQL, alongside autonomous automation architectures using n8n, Make, and custom AI agents that eliminate operational bottlenecks in e-commerce, logistics, and private business workflows.',
    },
    {
      question: 'How long does implementation take?',
      answer:
        'Automation workflows and API integrations typically ship in 1 to 2 weeks. Full custom web apps and production platforms take 3 to 6 weeks with weekly working deployments.',
    },
    {
      question: 'How do you integrate with my existing tools?',
      answer:
        'You do not need to replace your stack. We connect seamlessly via Webhooks, REST APIs, and direct database sync with Shopify, WooCommerce, PostgreSQL, WhatsApp Business, CRMs, and custom ERPs.',
    },
    {
      question: 'What is the expected ROI of operational automation?',
      answer:
        'Clients typically reclaim over 70% of manual operating hours, saving between $1,000 and $3,500 USD monthly, while removing third-party fees through self-owned infrastructure.',
    },
    {
      question: 'Who owns the code and intellectual property?',
      answer:
        'You own 100% of the code, GitHub repositories, databases, and infrastructure accounts. Everything is handed over with zero lock-in.',
    },
  ],
  pt: [
    {
      question: 'Que tipos de projetos e automações você desenvolve?',
      answer:
        'Desenvolvo plataformas web completas e SaaS em Next.js 16 e PostgreSQL, além de arquiteturas de automação com n8n, Make e agentes de IA que eliminam tarefas repetitivas em e-commerce e operações empresariais.',
    },
    {
      question: 'Quanto tempo leva a implementação?',
      answer:
        'Fluxos de automação e integrações de IA levam de 1 a 2 semanas. Plataformas web completas e SaaS sob medida são entregues entre 3 e 6 semanas.',
    },
    {
      question: 'Como as automações se conectam às ferramentas que já uso?',
      answer:
        'Conectamos diretamente via APIs e Webhooks ao Shopify, WooCommerce, WhatsApp, Google Sheets, bancos de dados PostgreSQL e ERPs sem trocar seus sistemas atuais.',
    },
    {
      question: 'Qual é o ROI esperado dessas soluções?',
      answer:
        'Recuperação média de mais de 70% do tempo operacional manual, com economia média de $1.000 a $3.500 USD por mês e zero comissões para terceiros.',
    },
    {
      question: 'Quem é dono do código e da propriedade intelectual?',
      answer:
        'Você é o proprietário de 100% do código-fonte, repositórios GitHub e bancos de dados entregues.',
    },
  ],
};

// AI Creative in Action — videos migrated from the legacy WP portfolio.
// Shorts are 9:16 (portrait); landscape videos are 16:9.
const CREATIVE_VIDEOS = [
  { id: 'fRkb3zK9k-o', key: 'vid1', orientation: 'landscape' as const },
  { id: 'mL5cogF4oAw', key: 'vid2', orientation: 'landscape' as const },
  { id: '3_fOS-UILJ8', key: 'vid3', orientation: 'portrait' as const },
  { id: '6fcPRr3VVTc', key: 'vid4', orientation: 'portrait' as const },
  { id: 'ml5SfgmmDbw', key: 'vid5', orientation: 'portrait' as const },
  { id: 'ZfxnA1rrcd4', key: 'vid6', orientation: 'portrait' as const },
];

const SERVICE_CATEGORIES = [
  {
    key: 'cat1',
    images: [
      wpImage('/wp-content/uploads/2025/06/Captura-de-pantalla-2025-06-12-112222.png'),
      wpImage('/wp-content/uploads/2025/06/Captura-de-pantalla-2025-06-12-122124.png'),
      wpImage('/wp-content/uploads/2025/06/Captura-de-pantalla-2025-06-12-122107.png'),
      wpImage('/wp-content/uploads/2025/06/Captura-de-pantalla-2024-10-28-144057.png'),
    ],
  },
  {
    key: 'cat3',
    images: [
      wpImage('/wp-content/uploads/2025/06/Captura-de-pantalla-2025-06-11-205339.png'),
      wpImage('/wp-content/uploads/2023/04/13.png'),
      wpImage('/wp-content/uploads/2023/04/15.png'),
      wpImage('/wp-content/uploads/2023/04/17.png'),
    ],
  },
];

type AutomationMedia =
  | { type: 'video'; src: string; poster: string }
  | { type: 'image'; src: string };

const AUTOMATION_MEDIA: Record<(typeof AUTOMATION_CASES)[number], AutomationMedia> = {
  case1: {
    type: 'video',
    src: '/uploads/2025/09/Untitled-design-1.mp4',
    poster: '/uploads/2025/09/Untitled-design-1-poster.webp',
  },
  case2: {
    type: 'video',
    src: '/uploads/2025/09/Untitled-design.mp4',
    poster: '/uploads/2025/09/Untitled-design-poster.webp',
  },
  case3: { type: 'image', src: '/uploads/2025/06/pexels-photos-scaled.jpg' },
  case4: { type: 'image', src: '/uploads/2025/06/pexels-multi-scaled.jpg' },
};

type PortfolioDict = Record<string, string>;

export default async function PortfolioPage() {
  const [dict, lang] = await Promise.all([getCurrentDictionary(), getCurrentLocale()]);
  const p = dict.portfolio as unknown as PortfolioDict;

  // CollectionPage (portfolio) + ItemList of the 9 featured projects +
  // BreadcrumbList. Each project becomes a `ListItem` with a CreativeWork
  // body (provider = the Person entity in the root layout) so Google can
  // surface portfolio work as a structured list in branded searches.
  const portfolioUrl = `https://andresmorales.com.co${lang === 'en' ? '' : `/${lang}`}/portfolio`;

  const collectionSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: dict.metadata.portfolioTitle,
    description: dict.metadata.portfolioDescription,
    url: portfolioUrl,
    inLanguage: lang === 'es' ? 'es-CO' : lang === 'pt' ? 'pt-BR' : 'en-US',
    publisher: { '@id': 'https://andresmorales.com.co/#person' },
    isPartOf: { '@id': 'https://andresmorales.com.co/#website' },
  };

  const itemList = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: p.featuredTitle,
    description: p.featuredSubtitle,
    numberOfItems: FEATURED_PROJECTS.length,
    itemListElement: FEATURED_PROJECTS.map((proj, idx) => {
      const title = p[`${proj.key}Title`] || proj.key;
      const desc = p[`${proj.key}Desc`] || '';
      const resolvedUrl = proj.href
        ? proj.href.startsWith('/')
          ? `https://andresmorales.com.co${proj.href}`
          : proj.href
        : proj.caseStudySlug
        ? `https://andresmorales.com.co${lang === 'en' ? '' : `/${lang}`}/work/${proj.caseStudySlug}`
        : portfolioUrl;
      return {
        '@type': 'ListItem',
        position: idx + 1,
        name: title,
        description: desc,
        url: resolvedUrl,
        item: {
          '@type': 'CreativeWork',
          name: title,
          description: desc,
          url: resolvedUrl,
          creator: { '@id': 'https://andresmorales.com.co/#person' },
          provider: { '@id': 'https://andresmorales.com.co/#person' },
        },
      };
    }),
  };

  // Second ItemList — More work + Gato Colectivo ecosystem (preserves full SEO structured data)
  const additionalProjectsForSchema = [...MORE_PROJECTS, ...GATO_ECOSYSTEM_STORES];
  const moreItemList = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: p.moreTitle,
    description: p.moreSubtitle,
    numberOfItems: additionalProjectsForSchema.length,
    itemListElement: additionalProjectsForSchema.map((proj, idx) => {
      const title = p[`${proj.key}Title`] || proj.key;
      const desc = p[`${proj.key}Desc`] || '';
      const resolvedUrl =
        proj.href ||
        (proj.caseStudySlug
          ? `https://andresmorales.com.co${lang === 'en' ? '' : `/${lang}`}/work/${proj.caseStudySlug}`
          : portfolioUrl);
      return {
        '@type': 'ListItem',
        position: idx + 1,
        name: title,
        description: desc,
        url: resolvedUrl,
        item: {
          '@type': 'CreativeWork',
          name: title,
          description: desc,
          url: resolvedUrl,
          creator: { '@id': 'https://andresmorales.com.co/#person' },
          provider: { '@id': 'https://andresmorales.com.co/#person' },
        },
      };
    }),
  };

  const breadcrumbs = breadcrumbSchema([
    {
      name: lang === 'es' ? 'Inicio' : lang === 'pt' ? 'Início' : 'Home',
      path: lang === 'en' ? '/' : `/${lang}`,
    },
    { name: dict.metadata.portfolioTitle, path: lang === 'en' ? '/portfolio' : `/${lang}/portfolio` },
  ]);

  const coreProjects: ProjectItem[] = [
    ...FEATURED_PROJECTS,
    ...MORE_PROJECTS,
  ].map((proj) => ({
    key: proj.key,
    image: proj.image,
    mobileImage: proj.mobileImage,
    href: proj.href,
    caseStudySlug: proj.caseStudySlug,
    category: proj.category,
    tags: proj.tags.map((t) => localizeTag(t, lang)),
    status: proj.status || 'live',
    access: proj.access,
    title: p[`${proj.key}Title`] || proj.key,
    subtitle: p[`${proj.key}Subtitle`] || '',
    metric: p[`${proj.key}Metric`] || '',
    desc: p[`${proj.key}Desc`] || '',
  }));

  const liveProductionCount = [
    ...FEATURED_PROJECTS,
    ...MORE_PROJECTS,
    ...GATO_ECOSYSTEM_STORES,
  ].filter(
    (proj) =>
      proj.status !== 'archived' &&
      Boolean(proj.href) &&
      !proj.href?.includes('github.com')
  ).length;

  const currentPipelines =
    AUTOMATION_PIPELINES[lang as 'es' | 'en' | 'pt'] || AUTOMATION_PIPELINES.es;

  const automationItems: AutomationItem[] = AUTOMATION_CASES.map((key) => ({
    key,
    image: AUTOMATION_MEDIA[key].type === 'video' ? AUTOMATION_MEDIA[key].poster : AUTOMATION_MEDIA[key].src,
    title: p[`${key}Title`] || '',
    subtitle: p[`${key}Subtitle`] || '',
    metric: p[`${key}Metric`] || '',
    desc: p[`${key}Desc`] || '',
    badge: p[`${key}Badge`] || '',
    tags: (AUTOMATION_TAGS[key] || []).map((t) => localizeTag(t, lang)),
  }));

  const currentFaqs = PORTFOLIO_FAQS[lang as 'en' | 'es' | 'pt'] || PORTFOLIO_FAQS.es;
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: currentFaqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };

  const videoSchemas = CREATIVE_VIDEOS.map((v) => ({
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    name: p[`${v.key}Title`] || v.key,
    description: p[`${v.key}Caption`] || p[`${v.key}Title`] || '',
    thumbnailUrl: [`https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`],
    uploadDate: '2025-09-01T00:00:00Z',
    embedUrl: `https://www.youtube-nocookie.com/embed/${v.id}`,
    contentUrl: `https://www.youtube.com/watch?v=${v.id}`,
    publisher: { '@id': 'https://andresmorales.com.co/#person' },
  }));

  return (
    <>
      <JsonLd data={[collectionSchema, itemList, moreItemList, breadcrumbs, faqSchema, ...videoSchemas]} />
      {/* Hero — pitch + triple CTA + Bento Intent Selector + Live Metric Strip */}
      <section className="pt-14 md:pt-20 pb-10 md:pb-14 bg-background relative overflow-hidden">
        <LazyParticles id="hero-particles-portfolio" variant="soft" />
        <div className="container-page text-center max-w-4xl relative z-10">
          <p className="text-xs uppercase tracking-widest text-secondary mb-3 font-secondary font-bold">
            {p.heroEyebrow}
          </p>
          <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl mb-4 text-secondary leading-tight">
            {dict.metadata.portfolioH1}
          </h1>
          <p className="text-secondary text-base sm:text-lg md:text-xl mb-8 max-w-2xl mx-auto leading-relaxed">
            {p.heroSubtitle}
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-8">
            <a
              href={lang === 'en' ? '/brief-web' : `/${lang}/brief-web`}
              className="w-full sm:w-auto inline-flex items-center justify-center min-h-[42px] gap-2 px-5 sm:px-6 py-2.5 sm:py-3 bg-theme-1 hover:bg-[#ff7a18] text-secondary font-secondary font-bold text-xs sm:text-sm rounded-full shadow-[0_3px_12px_rgba(249,110,3,0.25)] hover:shadow-[0_5px_16px_rgba(249,110,3,0.4)] hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer"
            >
              <span>{p.heroCtaBrief}</span>
              <span aria-hidden>→</span>
            </a>
            <a
              href={CALENDAR_BOOKING_URL}
              target="_blank"
              rel="noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center min-h-[42px] gap-2 px-5 sm:px-6 py-2.5 sm:py-3 bg-white/80 hover:bg-white text-secondary font-secondary font-semibold text-xs sm:text-sm rounded-full border border-secondary/15 hover:border-theme-1 hover:text-accent shadow-2xs hover:shadow-sm backdrop-blur-md hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer"
            >
              <span>{p.heroCta1}</span>
              <span aria-hidden>↗</span>
            </a>
          </div>

          {/* Bento Intent Selector — 3 Direct Focus Paths */}
          <div className="mb-8 max-w-3xl mx-auto">
            <p className="text-[11px] font-mono uppercase tracking-wider text-text mb-3">
              {lang === 'en' ? 'What are you aiming to solve?' : lang === 'pt' ? 'O que você quer resolver hoje?' : '¿Qué buscas resolver hoy?'}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3 text-left">
              <a
                href="#automatizaciones"
                className="group p-3 sm:p-3.5 rounded-xl bg-primary border border-[#E2D8CE] hover:border-theme-1 shadow-xs hover:shadow-md active:scale-[0.98] transition-all flex sm:flex-col items-center sm:items-stretch justify-between gap-3"
              >
                <div className="flex sm:block items-center gap-3">
                  <span className="w-8 h-8 sm:mb-2 rounded-lg bg-[#f96e03]/12 border border-[#f96e03]/25 inline-flex items-center justify-center shrink-0">
                    <Zap className="w-4 h-4 text-[#c2410c]" />
                  </span>
                  <div>
                    <div className="text-xs font-secondary font-bold text-secondary group-hover:text-[#c2410c] transition-colors">
                      {lang === 'en' ? 'Automate with AI' : lang === 'pt' ? 'Automatizar com IA' : 'Automatizar con IA'}
                    </div>
                    <p className="text-[11px] text-text mt-0.5 leading-snug">
                      {lang === 'en' ? 'n8n workflows, agents & zero manual tasks.' : lang === 'pt' ? 'Workflows n8n, agentes e zero tarefas manuais.' : 'Workflows n8n, agentes y cero tareas manuales.'}
                    </p>
                  </div>
                </div>
                <span className="text-[10px] font-mono text-[#c2410c] font-bold sm:mt-1 inline-flex items-center gap-1 shrink-0 group-hover:translate-x-0.5 transition-transform">
                  {lang === 'en' ? 'View flows' : lang === 'pt' ? 'Ver fluxos' : 'Ver flujos'} ↓
                </span>
              </a>

              <a
                href="#saas"
                className="group p-3 sm:p-3.5 rounded-xl bg-primary border border-[#E2D8CE] hover:border-theme-1 shadow-xs hover:shadow-md active:scale-[0.98] transition-all flex sm:flex-col items-center sm:items-stretch justify-between gap-3"
              >
                <div className="flex sm:block items-center gap-3">
                  <span className="w-8 h-8 sm:mb-2 rounded-lg bg-[#f96e03]/12 border border-[#f96e03]/25 inline-flex items-center justify-center shrink-0">
                    <Layers className="w-4 h-4 text-[#c2410c]" />
                  </span>
                  <div>
                    <div className="text-xs font-secondary font-bold text-secondary group-hover:text-[#c2410c] transition-colors">
                      {lang === 'en' ? 'SaaS & Custom Apps' : lang === 'pt' ? 'SaaS e Apps sob Medida' : 'SaaS y Apps a Medida'}
                    </div>
                    <p className="text-[11px] text-text mt-0.5 leading-snug">
                      {lang === 'en' ? 'Next.js 16, PostgreSQL & scalable portals.' : lang === 'pt' ? 'Next.js 16, PostgreSQL e portais escaláveis.' : 'Next.js 16, PostgreSQL y portales escalables.'}
                    </p>
                  </div>
                </div>
                <span className="text-[10px] font-mono text-[#c2410c] font-bold sm:mt-1 inline-flex items-center gap-1 shrink-0 group-hover:translate-x-0.5 transition-transform">
                  {lang === 'en' ? 'Explore 3D' : lang === 'pt' ? 'Explorar 3D' : 'Explorar 3D'} ↓
                </span>
              </a>

              <a
                href="#ecommerce"
                className="group p-3 sm:p-3.5 rounded-xl bg-primary border border-[#E2D8CE] hover:border-theme-1 shadow-xs hover:shadow-md active:scale-[0.98] transition-all flex sm:flex-col items-center sm:items-stretch justify-between gap-3"
              >
                <div className="flex sm:block items-center gap-3">
                  <span className="w-8 h-8 sm:mb-2 rounded-lg bg-[#f96e03]/12 border border-[#f96e03]/25 inline-flex items-center justify-center shrink-0">
                    <ShoppingBag className="w-4 h-4 text-[#c2410c]" />
                  </span>
                  <div>
                    <div className="text-xs font-secondary font-bold text-secondary group-hover:text-[#c2410c] transition-colors">
                      {lang === 'en' ? 'High-Impact E-commerce' : lang === 'pt' ? 'E-commerce de Alta Conversão' : 'E-commerce de Alta Conversión'}
                    </div>
                    <p className="text-[11px] text-text mt-0.5 leading-snug">
                      {lang === 'en' ? 'Headless Shopify, 3D viewers & speed.' : lang === 'pt' ? 'Shopify Headless, 3D e velocidade pura.' : 'Shopify Headless, 3D y velocidad pura.'}
                    </p>
                  </div>
                </div>
                <span className="text-[10px] font-mono text-[#c2410c] font-bold sm:mt-1 inline-flex items-center gap-1 shrink-0 group-hover:translate-x-0.5 transition-transform">
                  {lang === 'en' ? 'See stores' : lang === 'pt' ? 'Ver lojas' : 'Ver tiendas'} ↓
                </span>
              </a>
            </div>
          </div>

          {/* Live Impact Metric Strip */}
          <div className="grid grid-cols-3 gap-2 sm:gap-2.5 max-w-2xl mx-auto pt-4 border-t border-theme-9/60">
            <div className="p-2.5 rounded-xl bg-primary/80 border border-[#E2D8CE]/70 text-center">
              <span className="block font-heading text-base sm:text-xl font-bold text-secondary">
                +500 hrs/m
              </span>
              <span className="text-[10px] text-text font-mono">
                {lang === 'en' ? 'Saved in manual tasks' : lang === 'pt' ? 'Economizadas / mês' : 'Ahorro en tareas'}
              </span>
            </div>
            <div className="p-2.5 rounded-xl bg-primary/80 border border-[#E2D8CE]/70 text-center">
              <span className="block font-heading text-base sm:text-xl font-bold text-secondary">
                {liveProductionCount} Apps
              </span>
              <span className="text-[10px] text-text font-mono">
                {lang === 'en' ? 'Live in production' : lang === 'pt' ? 'Em produção ativa' : 'En producción'}
              </span>
            </div>
            <div className="p-2.5 rounded-xl bg-primary/80 border border-[#E2D8CE]/70 text-center">
              <span className="block font-heading text-base sm:text-xl font-bold text-[#c2410c]">
                100 / 100
              </span>
              <span className="text-[10px] text-text font-mono">
                {lang === 'en' ? 'PageSpeed Score' : lang === 'pt' ? 'Pontuação PageSpeed' : 'PageSpeed'}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Client Work & Automations with Interactive Category Filter */}
      <section id="proyectos" className="pt-6 md:pt-10 pb-14 md:pb-20 bg-theme-5 scroll-mt-24">
        <Reveal stagger className="container-page">
          <div className="text-center mb-10 max-w-2xl mx-auto">
            <p className="text-xs uppercase tracking-widest text-secondary mb-2 font-secondary font-bold">
              {p.featuredEyebrow}
            </p>
            <h2 className="font-heading text-2xl sm:text-3xl md:text-4xl mb-3">
              {p.featuredTitle}
            </h2>
            <p className="text-text">
              {p.featuredSubtitle}
            </p>
          </div>

          <PortfolioInteractiveGrid
            projects={coreProjects}
            automationCases={automationItems}
            lang={lang}
            labels={{
              filterAll: p.filterAll || 'Todos',
              filterSaas: p.filterSaas || 'SaaS & Marketplaces',
              filterEcommerce: p.filterEcommerce || 'E-commerce',
              filterAi: p.filterAi || 'Consultoría & IA',
              filterAutomation: p.filterAutomation || 'Automatización',
              badgeLive: p.cardBadgeLive || 'En vivo',
              badgeArchived: p.cardBadgeArchived || 'Caso Histórico',
              demoCreds: p.cardDemoCreds || 'Credenciales demo',
              email: p.cardEmail || 'Correo',
              pass: p.cardPass || 'Clave',
              viewCase: p.cardViewCase || 'Ver caso de estudio →',
              visitLive: p.cardVisitLive || 'En vivo ↗',
              autoCasePrefix: p.autoCasePrefix || 'Caso #{n}',
              view3d: p.view3d || (lang === 'en' ? '3D Gallery' : lang === 'pt' ? 'Galeria 3D' : 'Galería 3D'),
              viewGrid: p.viewGrid || (lang === 'en' ? 'Grid' : lang === 'pt' ? 'Grade' : 'Cuadrícula'),
              view3dTitle: p.view3dTitle || (lang === 'en' ? 'Interactive 3D Orbital View' : lang === 'pt' ? 'Visualização 3D Orbital Interativa' : 'Vista 3D Orbital Interactiva'),
              viewGridTitle: p.viewGridTitle || (lang === 'en' ? 'Classic Grid View' : lang === 'pt' ? 'Visualização em Grade Clássica' : 'Vista cuadrícula clásica'),
              showcase3dBadge: p.showcase3dBadge || (lang === 'en' ? '3D Interactive Showcase' : lang === 'pt' ? 'Showcase 3D Interativo' : 'Showcase 3D Interactivo'),
              showcase3dInstructions: p.showcase3dInstructions || (lang === 'en' ? 'Drag to rotate in 3D • Click any card to view case study' : lang === 'pt' ? 'Arraste para girar em 3D • Clique em qualquer cartão para ver o caso' : 'Arrastra para rotar en 3D • Clic en cualquier tarjeta para ver caso'),
              viewCaseShort: p.viewCaseShort || (lang === 'en' ? 'View case' : 'Ver caso'),
              rotateLeft: p.rotateLeft || (lang === 'en' ? 'Rotate left' : lang === 'pt' ? 'Girar para a esquerda' : 'Girar hacia la izquierda'),
              rotateRight: p.rotateRight || (lang === 'en' ? 'Rotate right' : lang === 'pt' ? 'Girar para a direita' : 'Girar hacia la derecha'),
              resetRotation: p.resetRotation || (lang === 'en' ? 'Reset rotation' : lang === 'pt' ? 'Redefinir rotação' : 'Reiniciar rotación'),
              metricLabel: p.metricLabel || (lang === 'en' ? 'Metric' : 'Métrica'),
              automationSubtitle: p.automationSubtitle || (lang === 'en' ? 'Workflows with n8n, Make, and AI agents deployed in production.' : lang === 'pt' ? 'Workflows de n8n, Make e agentes de IA implementados em produção.' : 'Workflows de n8n, Make y agentes de IA desplegados en producción.'),
            }}
          />

          {/* El Gato Colectivo Multi-Tenant Storefront Ecosystem (13 live tenant stores) */}
          <div
            id="ecosistema-gato"
            className="mt-14 pt-10 border-t border-theme-9/80 scroll-mt-24"
          >
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-theme-1/15 border border-theme-1/35 text-[11px] font-mono font-bold text-secondary mb-2">
                  <Store className="w-3.5 h-3.5 text-[#c2410c]" />
                  <span>
                    {lang === 'en'
                      ? `Multi-Tenant Architecture · ${GATO_ECOSYSTEM_STORES.length} Live Storefronts`
                      : lang === 'pt'
                      ? `Arquitetura Multi-Tenant · ${GATO_ECOSYSTEM_STORES.length} Lojas em Produção`
                      : `Arquitectura Multi-Tenant · ${GATO_ECOSYSTEM_STORES.length} Tiendas en Producción`}
                  </span>
                </div>
                <h3 className="font-heading text-xl sm:text-2xl md:text-3xl text-secondary">
                  {lang === 'en'
                    ? 'El Gato Colectivo Ecosystem'
                    : lang === 'pt'
                    ? 'Ecossistema El Gato Colectivo'
                    : 'Ecosistema El Gato Colectivo'}
                </h3>
                <p className="text-sm text-text mt-1 max-w-2xl">
                  {lang === 'en'
                    ? 'Independent brand storefronts running on a single multi-tenant Next.js engine with isolated subdomains, custom theming, and Wompi checkout.'
                    : lang === 'pt'
                    ? 'Lojas independentes rodando em um único motor multi-tenant em Next.js com subdomínios isolados, visual próprio e checkout Wompi.'
                    : 'Tiendas independientes desplegadas sobre un mismo motor multi-tenant en Next.js con subdominios propios, identidad visual a medida y pagos con Wompi.'}
                </p>
              </div>
              <div className="flex items-center gap-2.5 shrink-0">
                <Link
                  href={lang === 'en' ? '/work/gato-colectivo' : `/${lang}/work/gato-colectivo`}
                  className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-full bg-secondary text-primary hover:bg-secondary/90 font-secondary font-bold text-xs transition-colors"
                >
                  <span>
                    {lang === 'en'
                      ? 'Architecture case study →'
                      : lang === 'pt'
                      ? 'Ver caso da arquitetura →'
                      : 'Ver arquitectura del caso →'}
                  </span>
                </Link>
                <a
                  href="https://gatocolectivo.com/"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-full bg-primary border border-[#E2D8CE] hover:border-theme-1 text-secondary font-secondary font-bold text-xs transition-colors"
                >
                  <span>gatocolectivo.com</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4">
              {GATO_ECOSYSTEM_STORES.map((store) => {
                const storeTitle = p[`${store.key}Title`] || store.key;
                const storeSubtitle = p[`${store.key}Subtitle`] || '';
                const storeUrl = store.href || 'https://gatocolectivo.com/';
                return (
                  <a
                    key={store.key}
                    href={storeUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="group flex flex-col bg-primary rounded-xl overflow-hidden border border-[#E2D8CE] hover:border-theme-1 shadow-2xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
                  >
                    <div className="relative aspect-[16/10] bg-stone-950 overflow-hidden">
                      <Image
                        src={store.image}
                        alt={storeTitle}
                        fill
                        loading="lazy"
                        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
                        className="object-cover object-top group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                    <div className="p-3 flex flex-col flex-1 justify-between gap-1">
                      <div className="flex items-start justify-between gap-1.5">
                        <h4 className="font-heading text-xs sm:text-sm font-bold text-secondary group-hover:text-[#c2410c] transition-colors line-clamp-1">
                          {storeTitle}
                        </h4>
                        <ExternalLink className="w-3 h-3 text-text group-hover:text-[#c2410c] shrink-0 mt-0.5" />
                      </div>
                      <p className="text-[11px] text-text line-clamp-1">
                        {storeSubtitle}
                      </p>
                    </div>
                  </a>
                );
              })}
            </div>
          </div>
        </Reveal>
      </section>

      {/* Smart Automation in Action — 2x2 grid */}
      <section id="automatizaciones" className="py-14 md:py-20 bg-primary scroll-mt-24">
        <Reveal stagger className="container-page">
          <div className="text-center mb-10 max-w-2xl mx-auto">
            <p className="text-xs uppercase tracking-widest text-secondary mb-2 font-secondary font-bold">
              {p.autoEyebrow}
            </p>
            <h2 className="font-heading text-2xl sm:text-3xl md:text-4xl mb-3 text-secondary">
              {p.autoTitle}
            </h2>
            <p className="text-text leading-relaxed">
              {p.autoSubtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 max-w-5xl mx-auto">
            {AUTOMATION_CASES.map((key, idx) => {
              const title = p[`${key}Title`];
              const subtitle = p[`${key}Subtitle`];
              const metric = p[`${key}Metric`];
              const desc = p[`${key}Desc`];
              const badge = p[`${key}Badge`];
              const tags = (AUTOMATION_TAGS[key] || []).map((t) => localizeTag(t, lang));
              const media = AUTOMATION_MEDIA[key];
              const pipeline = currentPipelines[key];

              return (
                <article
                  key={key}
                  className="group bg-background rounded-2xl overflow-hidden border border-theme-9 hover:border-theme-1 shadow-sm hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 flex flex-col"
                >
                  <div className="relative aspect-[16/10] bg-theme-9 overflow-hidden">
                    {media.type === 'video' ? (
                      <video
                        autoPlay
                        loop
                        muted
                        playsInline
                        preload="metadata"
                        poster={media.poster}
                        aria-label={title}
                        className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      >
                        <source src={media.src} type="video/mp4" />
                      </video>
                    ) : (
                      <Image
                        src={media.src}
                        alt={title}
                        fill
                        loading="lazy"
                        sizes="(max-width: 768px) 100vw, 50vw"
                        className="object-cover group-hover:scale-105 transition-transform duration-700"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none" />
                    <span className="absolute top-3 left-3 text-[10px] uppercase tracking-widest text-secondary font-secondary font-bold px-2.5 py-1 rounded-full bg-theme-1 shadow-md">
                      {badge}
                    </span>
                    <span className="absolute top-3 right-3 text-xs font-mono font-bold text-white px-2.5 py-1 rounded-full bg-secondary/85 backdrop-blur-sm border border-white/10 shadow-md">
                      {metric}
                    </span>
                  </div>

                  <div className="p-6 flex flex-col flex-1 justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-2 flex-wrap">
                        <span className="text-xs font-secondary font-bold text-secondary uppercase tracking-wider">
                          {p.autoCasePrefix.replace('{n}', String(idx + 1).padStart(2, '0'))}
                        </span>
                        <span className="text-xs text-text">·</span>
                        <span className="text-xs text-text">{subtitle}</span>
                      </div>

                      <h3 className="font-heading text-xl md:text-2xl mb-3 text-secondary group-hover:text-[#c2410c] transition-colors">
                        {title}
                      </h3>

                      {(() => {
                        const parsed = parseAutomationDesc(desc);
                        return (
                          <div className="space-y-2.5 mb-3">
                            {parsed.bullets.map((b, bIdx) => (
                              <p key={bIdx} className="text-sm text-text leading-relaxed">
                                {b.label && (
                                  <span className="font-secondary font-bold text-secondary">
                                    {b.label}:{' '}
                                  </span>
                                )}
                                <span>{b.body}</span>
                              </p>
                            ))}
                            {parsed.quote && (
                              <figure className="mt-3 p-3 rounded-xl bg-[#FAF7F2] border border-[#E2D8CE] text-xs leading-relaxed">
                                <div className="flex items-start gap-2">
                                  <Quote className="w-3.5 h-3.5 text-[#c2410c] shrink-0 mt-0.5" />
                                  <div>
                                    <blockquote className="italic text-secondary/90">
                                      “{parsed.quote.text}”
                                    </blockquote>
                                    {parsed.quote.author && (
                                      <figcaption className="mt-1 font-secondary font-bold text-[11px] text-[#c2410c]">
                                        — {parsed.quote.author}
                                      </figcaption>
                                    )}
                                  </div>
                                </div>
                              </figure>
                            )}
                          </div>
                        );
                      })()}

                      {/* Interactive Architecture Pipeline Wire (Mobile Touch & Safe Spacing) */}
                      {pipeline && (
                        <div className="my-3 px-2.5 sm:px-3 py-2 rounded-xl bg-theme-5/60 border border-theme-9/70 flex flex-wrap items-center justify-center sm:justify-between text-[10px] sm:text-[11px] font-mono gap-1.5 shadow-2xs">
                          <div className="flex items-center gap-1 sm:gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-secondary shrink-0" />
                            <span className="text-secondary font-bold text-[10px] sm:text-[11px]">
                              {pipeline.from}
                            </span>
                          </div>
                          <span className="text-theme-1 font-bold text-xs shrink-0 px-0.5">
                            →
                          </span>
                          <div className="flex items-center gap-1 px-2 py-0.5 rounded bg-primary border border-theme-1/40 shrink-0">
                            <span className="w-1 h-1 rounded-full bg-accent animate-ping motion-reduce:animate-none shrink-0" />
                            <span className="text-secondary font-bold text-[9px] sm:text-[10px]">
                              {pipeline.mid}
                            </span>
                          </div>
                          <span className="text-theme-1 font-bold text-xs shrink-0 px-0.5">
                            →
                          </span>
                          <div className="flex items-center gap-1 sm:gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-theme-1 shrink-0" />
                            <span className="text-secondary font-bold text-[10px] sm:text-[11px]">
                              {pipeline.to}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="pt-4 border-t border-theme-9/50 flex items-center justify-between flex-wrap gap-2">
                      <div className="flex flex-wrap gap-1.5">
                        {tags.map((tag) => (
                          <span
                            key={tag}
                            className="text-[11px] font-mono px-2 py-0.5 rounded bg-primary text-secondary border border-theme-9"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>

                      <a
                        href={lang === 'en' ? '/services/ai-automation' : `/${lang}/services/ai-automation`}
                        className="inline-flex items-center gap-1 text-xs font-secondary font-bold text-secondary group-hover:text-accent transition-colors"
                      >
                        <span>{lang === 'en' ? 'Explore automation' : lang === 'pt' ? 'Explorar automação' : 'Explorar flujo'}</span>
                        <span className="group-hover:translate-x-0.5 transition-transform">→</span>
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </Reveal>
      </section>

      {/* Interactive Automation ROI & Hours Reclaimed Simulator */}
      <PortfolioRoiCalculator lang={lang} />

      {/* Performance — PageSpeed Insights scoreboard with 4 100/100 gauges */}
      <section className="py-14 md:py-20 bg-theme-5/70 border-t border-theme-9/50 scroll-mt-24">
        <Reveal className="container-page text-center">
          <p className="text-xs uppercase tracking-widest text-secondary mb-2 font-secondary font-bold">
            {p.perfEyebrow}
          </p>
          <h2 className="font-heading text-2xl sm:text-3xl md:text-4xl mb-3">
            {p.perfTitle}
          </h2>
          <p className="text-text max-w-2xl mx-auto mb-8">
            {p.perfSubtitle}
          </p>

          {/* 4 Interactive Gauges with live metric highlights */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-4xl mx-auto mb-8">
            {[
              {
                label: 'Performance',
                score: 100,
                desc: lang === 'en' ? 'TTFB <200ms • 0ms CLS' : 'TTFB <200ms • 0ms CLS',
              },
              {
                label: 'Accessibility',
                score: 100,
                desc: lang === 'en' ? 'WCAG 2.1 AA Compliant' : 'WCAG 2.1 AA Compliant',
              },
              {
                label: 'Best Practices',
                score: 100,
                desc: lang === 'en' ? 'Strict CSP & HTTPS' : lang === 'pt' ? 'Strict CSP e HTTPS' : 'Strict CSP y HTTPS',
              },
              {
                label: 'SEO',
                score: 100,
                desc: lang === 'en' ? 'Schema JSON-LD & OG' : lang === 'pt' ? 'Schema JSON-LD e OG' : 'Schema JSON-LD y OG',
              },
            ].map((metric) => (
              <div
                key={metric.label}
                className="bg-primary rounded-2xl border border-theme-9 p-5 shadow-sm text-center flex flex-col items-center hover:border-theme-1 hover:shadow-md transition-all duration-300"
              >
                <div className="w-16 h-16 md:w-20 md:h-20 flex items-center justify-center rounded-full border-4 border-theme-1/40 bg-theme-1/10 mb-3 shadow-inner">
                  <span className="font-heading text-2xl md:text-3xl font-bold text-[#c2410c]">
                    {metric.score}
                  </span>
                </div>
                <span className="text-xs font-secondary font-bold text-secondary uppercase tracking-wider mb-1">
                  {metric.label}
                </span>
                <span className="text-[11px] text-text font-mono">
                  {metric.desc}
                </span>
              </div>
            ))}
          </div>

          <div>
            <a
              href="https://pagespeed.web.dev/analysis?url=https%3A%2F%2Fandresmorales.com.co"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary border border-theme-9 hover:border-theme-1 text-xs font-secondary font-bold text-secondary hover:text-accent shadow-sm transition-all"
            >
              <span>{p.perfVerify || 'Verificar reporte en Google PageSpeed Insights'}</span>
              <span>↗</span>
            </a>
          </div>
        </Reveal>
      </section>

      {/* AI Creative in Action — videos migrated from the legacy WP portfolio */}
      <section className="py-12 md:py-16 bg-background border-t border-theme-9/50 scroll-mt-24">
        <Reveal stagger className="container-page">
          <div className="text-center mb-10 max-w-3xl mx-auto">
            <p className="text-xs uppercase tracking-widest text-secondary mb-2 font-secondary font-bold">
              {p.creativeEyebrow}
            </p>
            <h2 className="font-heading text-2xl sm:text-3xl md:text-4xl mb-3">
              {p.creativeTitle}
            </h2>
            <p className="text-text">
              {p.creativeSubtitle}
            </p>
          </div>

          {/* Landscape videos — full-width 16:9 */}
          <div className="grid md:grid-cols-2 gap-6 mb-8">
            {CREATIVE_VIDEOS.filter((v) => v.orientation === 'landscape').map(
              (v) => {
                const title = p[`${v.key}Title`];
                const caption = p[`${v.key}Caption`];
                return (
                  <div key={v.id}>
                    <YoutubeEmbed
                      id={v.id}
                      title={title}
                      orientation="landscape"
                    />
                    <div className="mt-3">
                      <h3 className="font-heading text-lg md:text-xl mb-1">
                        {title}
                      </h3>
                      <p className="text-sm text-text">{caption}</p>
                    </div>
                  </div>
                );
              },
            )}
          </div>

          {/* Portrait / Shorts — 9:16 grid centered */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 max-w-5xl mx-auto">
            {CREATIVE_VIDEOS.filter((v) => v.orientation === 'portrait').map(
              (v) => {
                const title = p[`${v.key}Title`];
                const caption = p[`${v.key}Caption`];
                return (
                  <div key={v.id}>
                    <YoutubeEmbed
                      id={v.id}
                      title={title}
                      orientation="portrait"
                    />
                    <div className="mt-2">
                      <h3 className="font-heading text-sm md:text-base leading-tight mb-1">
                        {title}
                      </h3>
                      <p className="text-xs text-text leading-snug">
                        {caption}
                      </p>
                    </div>
                  </div>
                );
              },
            )}
          </div>
        </Reveal>
      </section>

      {/* Service Categories — 2 categories with descriptions */}
      <section className="py-12 md:py-16 bg-primary scroll-mt-24">
        <Reveal stagger className="container-page">
          <div className="text-center mb-10">
            <p className="text-xs uppercase tracking-widest text-secondary mb-2 font-secondary font-bold">
              {p.catEyebrow}
            </p>
            <h2 className="font-heading text-2xl sm:text-3xl md:text-4xl mb-3">
              {p.catTitle}
            </h2>
            <p className="text-text max-w-2xl mx-auto">
              {p.catSubtitle}
            </p>
          </div>
          <div className="space-y-10">
            {SERVICE_CATEGORIES.map((cat) => {
              const title = p[`${cat.key}Title`];
              const desc = p[`${cat.key}Desc`];
              return (
                <div key={cat.key}>
                  <div className="mb-4">
                    <h3 className="font-heading text-xl md:text-2xl mb-1">
                      {title}
                    </h3>
                    <p className="text-text text-sm max-w-3xl">{desc}</p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
                    {cat.images.map((src, i) => (
                      <div
                        key={i}
                        className="relative aspect-[16/10] rounded-xl overflow-hidden bg-theme-9 border border-[#E2D8CE] shadow-xs"
                      >
                        <Image
                          src={src}
                          alt={`${title} example ${i + 1}`}
                          fill
                          loading="lazy"
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                          className="object-cover object-top"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </Reveal>
      </section>

      {/* SEO Strategic FAQ Section with Rich Result Accordions */}
      <PortfolioFaq lang={lang} items={currentFaqs} />

      {/* Topic-Cluster Internal Links — passes authority from /portfolio to pillar services, guides & comparisons */}
      <section className="py-10 md:py-12 bg-background border-t border-theme-9/60">
        <div className="container-page max-w-5xl">
          <div className="text-center mb-6">
            <p className="text-xs uppercase tracking-widest text-secondary font-secondary font-bold mb-1">
              {lang === 'en'
                ? 'Explore by Capability & Technical Guides'
                : lang === 'pt'
                ? 'Explore por Serviço e Guias Técnicos'
                : 'Explora por Servicio y Guías Técnicas'}
            </p>
            <h2 className="font-heading text-xl sm:text-2xl text-secondary">
              {lang === 'en'
                ? 'Deep dives behind these systems'
                : lang === 'pt'
                ? 'Aprofunde-se na arquitetura desses sistemas'
                : 'Servicios, guías y comparativas técnicas'}
            </h2>
          </div>
          <nav
            aria-label={
              lang === 'en'
                ? 'Related services and guides'
                : lang === 'pt'
                ? 'Serviços e guias relacionados'
                : 'Servicios y guías relacionadas'
            }
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3"
          >
            {[
              {
                href: lang === 'en' ? '/services/ai-automation' : `/${lang}/services/ai-automation`,
                title:
                  lang === 'en'
                    ? 'AI Automation & n8n Workflows'
                    : lang === 'pt'
                    ? 'Automação com IA e Workflows n8n'
                    : 'Automatización con IA y n8n',
                sub:
                  lang === 'en'
                    ? 'WhatsApp bots, CRM/ERP sync & AI agents'
                    : lang === 'pt'
                    ? 'Bots WhatsApp, sync CRM/ERP e agentes IA'
                    : 'Bots WhatsApp, sync CRM/ERP y agentes IA',
              },
              {
                href: lang === 'en' ? '/services/web-development' : `/${lang}/services/web-development`,
                title:
                  lang === 'en'
                    ? 'Full-Stack Next.js Development'
                    : lang === 'pt'
                    ? 'Desenvolvimento Web Full-Stack Next.js'
                    : 'Desarrollo Web Full-Stack Next.js',
                sub:
                  lang === 'en'
                    ? 'Multi-tenant SaaS, marketplaces & headless stores'
                    : lang === 'pt'
                    ? 'SaaS multi-tenant, marketplaces e lojas headless'
                    : 'SaaS multi-tenant, marketplaces y tiendas headless',
              },
              {
                href: lang === 'en' ? '/services/ui-ux-design' : `/${lang}/services/ui-ux-design`,
                title:
                  lang === 'en'
                    ? 'SaaS & E-commerce UI/UX Design'
                    : lang === 'pt'
                    ? 'Design UI/UX para SaaS e E-commerce'
                    : 'Diseño UI/UX para SaaS y E-commerce',
                sub:
                  lang === 'en'
                    ? 'Figma systems & conversion-first interfaces'
                    : lang === 'pt'
                    ? 'Design systems no Figma focados em conversão'
                    : 'Sistemas en Figma enfocados en conversión',
              },
              {
                href:
                  lang === 'en'
                    ? '/guide/ai-automation-latam-2026'
                    : `/${lang}/guide/ai-automation-latam-2026`,
                title:
                  lang === 'en'
                    ? 'AI Automation LATAM Guide (2026)'
                    : lang === 'pt'
                    ? 'Guia de Automação IA LATAM (2026)'
                    : 'Guía de Automatización IA LATAM (2026)',
                sub:
                  lang === 'en'
                    ? 'Real ROI benchmarks, stack & pricing'
                    : lang === 'pt'
                    ? 'Benchmarks reais de ROI, stack e preços'
                    : 'ROI real, arquitectura y costos de proyecto',
              },
              {
                href: lang === 'en' ? '/vs/make-vs-n8n' : `/${lang}/vs/make-vs-n8n`,
                title: 'Make vs n8n (2026)',
                sub:
                  lang === 'en'
                    ? 'Cost & scale comparison for production flows'
                    : lang === 'pt'
                    ? 'Comparativo de custo e escala em produção'
                    : 'Comparativa de costos y escala en producción',
              },
              {
                href: lang === 'en' ? '/audit' : `/${lang}/audit`,
                title:
                  lang === 'en'
                    ? 'Free Speed & SEO Website Audit'
                    : lang === 'pt'
                    ? 'Auditoria Gratuita de Velocidade e SEO'
                    : 'Auditoría Gratis de Velocidad y SEO',
                sub:
                  lang === 'en'
                    ? 'Instant PageSpeed & technical health check'
                    : lang === 'pt'
                    ? 'Diagnóstico instantâneo de PageSpeed e SEO'
                    : 'Diagnóstico inmediato de PageSpeed y SEO técnico',
              },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="group p-4 rounded-xl bg-primary border border-[#E2D8CE] hover:border-theme-1 shadow-2xs hover:shadow-sm transition-all flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="font-secondary font-bold text-xs sm:text-sm text-secondary group-hover:text-[#c2410c] transition-colors truncate">
                    {item.title}
                  </div>
                  <p className="text-[11px] text-text mt-0.5 truncate">{item.sub}</p>
                </div>
                <span className="text-secondary/60 group-hover:text-[#c2410c] group-hover:translate-x-0.5 transition-all shrink-0 text-sm">
                  →
                </span>
              </Link>
            ))}
          </nav>
        </div>
      </section>

      <Cta />

      {/* Floating Quick-Action Dock on Scroll */}
      <PortfolioFloatingDock
        lang={lang}
        labels={{
          status: lang === 'en' ? `${liveProductionCount} Live Apps • 4 Flows` : lang === 'pt' ? `${liveProductionCount} Apps • 4 Fluxos` : `${liveProductionCount} Apps • 4 Flujos`,
          bookCall: lang === 'en' ? 'Book 30 min call' : lang === 'pt' ? 'Agendar 30 min' : 'Agendar 30 min',
          sendBrief: lang === 'en' ? 'Quick brief' : lang === 'pt' ? 'Briefing rápido' : 'Brief rápido',
          scrollTop: lang === 'en' ? 'Scroll to top' : lang === 'pt' ? 'Voltar ao topo' : 'Volver arriba',
        }}
      />

      {/* Interactive Developer Terminal (~ shortcut or CLI dock button) */}
      <DeveloperTerminalModal />
    </>
  );
}
