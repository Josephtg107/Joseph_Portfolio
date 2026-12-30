import type { ImageMetadata } from 'astro';
import cafe from '../assets/pase-cafe.webp';
import helado from '../assets/pase-helado.webp';
import spa from '../assets/pase-spa.webp';
import unas from '../assets/pase-unas.webp';
import barber from '../assets/pase-barber.webp';
import matcha from '../assets/pase-matcha.webp';
import type { Translate } from './lang';

export const me = {
  name: 'Ted García',
  role: 'AI engineer',
  email: 'teddev107@gmail.com',
  linkedin: 'https://www.linkedin.com/in/teddev107/',
  github: 'https://github.com/Josephtg107',
  instagram: 'https://www.instagram.com/josephtg107/',
  tiktok: 'https://www.tiktok.com/@ted_dev107',
  linktree: 'https://linktr.ee/teddev107',
} as const;

export interface Link {
  label: string;
  href: string;
}

/** Redes de Ted, en orden. Salen en el formulario, en los proyectos y en el pie de escritorio. */
export const socials: Link[] = [
  { label: 'LinkedIn', href: me.linkedin },
  { label: 'GitHub', href: me.github },
  { label: 'Instagram', href: me.instagram },
  { label: 'TikTok', href: me.tiktok },
  { label: 'Linktree', href: me.linktree },
];

export interface Pass {
  id: string;
  name: string;
  image: ImageMetadata;
}

export interface Fact {
  label: string;
  value: string;
}

export interface PhoneView {
  /** También es el hash de su enlace directo. */
  id: 'inicio' | 'zen-roll-to-go' | 'zen-lemon-plie' | 'zen-four-studio';
  name: string;
  text: string;
}

export interface Badge {
  id: BadgeId;
  name: string;
  role: string;
  what: string;
  when: string;
}

export type BadgeId = 'royal' | 'zen' | 'ted' | 'vissi' | 'teracel' | 'hybridge';

/** Todo lo que cambia con el idioma. */
export function contentFor(t: Translate) {
  const place = t('Nuevo Laredo, México', 'Nuevo Laredo, Mexico');

  /** Tarjetas de la pila de Vissi. El color de fondo de cada una vive en vissi.css. */
  const passes: Pass[] = [
    { id: 'cafe', name: t('Cafetería', 'Coffee shop'), image: cafe },
    { id: 'helado', name: t('Heladería', 'Ice cream shop'), image: helado },
    { id: 'spa', name: 'Spa', image: spa },
    { id: 'unas', name: t('Salón de uñas', 'Nail salon'), image: unas },
    { id: 'barber', name: t('Barbería', 'Barbershop'), image: barber },
    { id: 'matcha', name: t('Café de matcha', 'Matcha café'), image: matcha },
  ];

  const zenFacts: Fact[] = [
    { label: t('Desde', 'Since'), value: '2024' },
    { label: t('Rol', 'Role'), value: t('Cofundador, desarrollo', 'Co-founder, engineering') },
    { label: t('Hecho con', 'Built with'), value: 'n8n, PostgreSQL, OpenRouter' },
  ];

  /** Lo que se lee junto al teléfono según el cliente abierto. */
  const phoneViews: PhoneView[] = [
    {
      id: 'inicio',
      name: 'Zen Solutions',
      text: t('La agencia que cofundé. Dirijo el desarrollo: sitios, apps y una automatización con IA que procesa documentos para un despacho legal. Abre un cliente en el teléfono.', 'The agency I co-founded. I lead engineering: websites, apps and an AI automation that processes documents for a law firm. Open a client on the phone.'),
    },
    { id: 'zen-roll-to-go', name: 'Roll to Go', text: t('Cliente de Zen Solutions.', 'A Zen Solutions client.') },
    { id: 'zen-lemon-plie', name: 'Lemon Plié', text: t('Cliente de Zen Solutions.', 'A Zen Solutions client.') },
    { id: 'zen-four-studio', name: 'Four Studio', text: t('Cliente de Zen Solutions.', 'A Zen Solutions client.') },
  ];

  const feats = [
    {
      title: t('Una tarjeta lista en menos de cinco minutos', 'A card ready in under five minutes'),
      text: t('Hice la IA que le arma su tarjeta de lealtad a cada negocio nuevo.', 'I built the AI that designs a loyalty card for every new business.'),
      where: 'Vissi',
    },
    {
      title: t('Un despacho que ya no captura a mano', 'A law firm that stopped typing by hand'),
      text: t('Mi automatización lee los documentos, mueve el trabajo interno y contesta consultas de clientes.', 'My automation reads the documents, moves internal work along and answers client questions.'),
      where: 'Zen Solutions',
    },
    {
      title: t('Mi trabajo diario, en automático', 'My daily work, on autopilot'),
      text: t('Automaticé con IA mis tareas de todos los días como Product Manager, correos incluidos.', 'I used AI to automate my everyday tasks as a Product Manager, emails included.'),
      where: 'Teracel',
    },
  ];

  /** Logros sin IA, para la misma sección. */
  const numbers = [
    { value: '1,000', text: t('clientes activos en Teracel, empezando de cero.', 'active customers at Teracel, starting from zero.') },
    { value: '12', text: t('meses para lanzar una compañía de telefonía.', 'months to launch a mobile carrier.') },
    { value: '2', text: t('empresas: fundé Vissi y cofundé Zen Solutions.', 'companies: I founded Vissi and co-founded Zen Solutions.') },
  ];

  /** La carrera, que también sale en la portada. */
  const degree = { name: t('Ingeniería en Inteligencia Artificial', 'Artificial Intelligence Engineering'), from: 'Hybridge' };

  /** Gafetes del cierre, en orden. */
  const badges: Badge[] = [
    { id: 'vissi', name: 'Vissi', role: t('Fundador y full stack', 'Founder and full stack'), what: t('Tarjetas de lealtad en el Wallet, de la web a los pagos.', 'Loyalty cards in Wallet, from the web app to payments.'), when: t('2025 a hoy', '2025 to present') },
    { id: 'zen', name: 'Zen Solutions', role: t('Cofundador, desarrollo', 'Co-founder, engineering'), what: t('Sitios, apps y una automatización con IA para un despacho legal.', 'Websites, apps and an AI automation for a law firm.'), when: t('2024 a hoy', '2024 to present') },
    { id: 'ted', name: me.name, role: me.role, what: t('Diseño el producto, lo programo y lo saco.', 'I design the product, build it and ship it.'), when: place },
    { id: 'teracel', name: 'Teracel', role: 'Product Manager', what: t('De cero a mil clientes activos: SIM, eSIM, portabilidad y recargas.', 'From zero to a thousand active customers: SIM, eSIM, number porting and top-ups.'), when: t('2025 a hoy', '2025 to present') },
    { id: 'hybridge', name: degree.from, role: degree.name, what: t('La estudio mientras construyo todo lo demás.', 'I study it while I build everything else.'), when: t('En curso', 'In progress') },
    { id: 'royal', name: 'Colegio Royal', role: t('Desarrollador iOS principal', 'Lead iOS developer'), what: t('Libros interactivos en iPad y un bot de WhatsApp para los papás.', 'Interactive iPad books and a WhatsApp bot for parents.'), when: t('2020 a 2025', '2020 to 2025') },
  ];

  const tools =
    t('Claude, Codex, MCP, Gemini, OpenRouter y n8n. Next.js, Node, PostgreSQL y Stripe. Swift, SwiftUI y Firebase.', 'Claude, Codex, MCP, Gemini, OpenRouter and n8n. Next.js, Node, PostgreSQL and Stripe. Swift, SwiftUI and Firebase.');

  /** Cursos y certificados. Mientras esté vacío, no se muestran. */
  const studies: { name: string; from: string; href?: string }[] = [];

  const languages = t('Español nativo, inglés C1.', 'Native Spanish, C1 English.');

  return { place, passes, zenFacts, phoneViews, feats, numbers, degree, badges, tools, studies, languages };
}

export type Content = ReturnType<typeof contentFor>;
