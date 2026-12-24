import type { ImageMetadata } from 'astro';
import cafe from '../assets/pase-cafe.webp';
import helado from '../assets/pase-helado.webp';
import spa from '../assets/pase-spa.webp';
import unas from '../assets/pase-unas.webp';
import barber from '../assets/pase-barber.webp';
import matcha from '../assets/pase-matcha.webp';

export const me = {
  name: 'Ted García',
  role: 'AI engineer',
  email: 'teddev107@gmail.com',
  linkedin: 'https://www.linkedin.com/in/teddev107/',
  github: 'https://github.com/Josephtg107',
  instagram: 'https://www.instagram.com/josephtg107/',
  tiktok: 'https://www.tiktok.com/@ted_dev107',
  linktree: 'https://linktr.ee/teddev107',
  place: 'Nuevo Laredo, México',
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

/** Tarjetas de la pila de Vissi. El color de fondo de cada una vive en vissi.css. */
export const passes: Pass[] = [
  { id: 'cafe', name: 'Cafetería', image: cafe },
  { id: 'helado', name: 'Heladería', image: helado },
  { id: 'spa', name: 'Spa', image: spa },
  { id: 'unas', name: 'Salón de uñas', image: unas },
  { id: 'barber', name: 'Barbería', image: barber },
  { id: 'matcha', name: 'Café de matcha', image: matcha },
];

export interface Fact {
  label: string;
  value: string;
}

export interface PhoneView {
  id: 'inicio' | 'zen' | 'royal' | 'keepup';
  name: string;
  text: string;
  facts: Fact[];
  link: { href: string; label: string };
}

const zenFacts: Fact[] = [
  { label: 'Desde', value: '2024' },
  { label: 'Rol', value: 'Cofundador, desarrollo' },
  { label: 'Hecho con', value: 'n8n, PostgreSQL, OpenRouter' },
];
const github = { href: me.github, label: 'Ver en GitHub' };

/** Lo que se lee a los lados del teléfono según la app abierta. */
export const phoneViews: PhoneView[] = [
  {
    id: 'inicio',
    name: 'Zen Solutions',
    text: 'La agencia que cofundé. Dirijo el desarrollo: sitios, apps y una automatización con IA que procesa documentos para un despacho legal.',
    facts: zenFacts,
    link: github,
  },
  {
    id: 'zen',
    name: 'Zen Solutions',
    text: 'Trabajo que hicimos para clientes: Roll to Go, Lemon Plié y Four Studio.',
    facts: zenFacts,
    link: github,
  },
  {
    id: 'royal',
    name: 'Colegio Royal',
    text: 'Cinco años como desarrollador iOS principal. Libros interactivos en iPad y un bot de WhatsApp que atiende a los papás.',
    facts: [
      { label: 'De', value: '2020 a 2025' },
      { label: 'Rol', value: 'Desarrollador iOS principal' },
      { label: 'Hecho con', value: 'Swift, API de WhatsApp' },
    ],
    link: { href: me.linkedin, label: 'Ver en LinkedIn' },
  },
  {
    id: 'keepup',
    name: 'KeepUp!',
    text: 'Una app de hábitos que no te cree: te pide una foto para comprobar que sí lo hiciste.',
    facts: [
      { label: 'Comprueba con', value: 'Una foto' },
      { label: 'Rol', value: 'Todo' },
      { label: 'Hecho con', value: 'SwiftUI y Firebase' },
    ],
    link: { href: 'https://github.com/Josephtg107/keepup-', label: 'Ver el código' },
  },
];

export const supportSteps = [
  { name: 'Revisa el mensaje', text: 'Forma, tamaño y quién habla.' },
  { name: 'Busca en la guía', text: 'Respuestas ya escritas.' },
  { name: 'Pide la sesión', text: 'Sólo cuentas reales siguen.' },
  { name: 'Aparta cupo', text: 'Por usuario y para todos.' },
  { name: 'Pregunta al modelo', text: 'Con límites y tiempo máximo.' },
];

/** `stop` es el índice del paso donde termina cada mensaje. */
export const supportMessages = [
  {
    label: '¿Cómo agrego mi tarjeta al Wallet?',
    stop: 1,
    result: 'Contestó la guía.',
    why: 'La respuesta ya estaba escrita y revisada, en español y en inglés. No se llamó a ningún modelo.',
  },
  {
    label: 'Una duda que no está en la guía',
    stop: 4,
    result: 'Contestó Gemini, con la guía como única referencia.',
    why: 'Si no está seguro, manda con una persona del equipo. No puede tocar cuentas, planes ni cobros.',
  },
  {
    label: 'La misma duda, sin iniciar sesión',
    stop: 2,
    result: 'Pidió iniciar sesión.',
    why: 'Las guías son para todos. El modelo es sólo para negocios con cuenta.',
  },
  {
    label: 'Demasiadas preguntas seguidas',
    stop: 3,
    result: 'Se acabó el cupo por ahora.',
    why: 'El cupo se aparta en PostgreSQL antes de llamar al modelo, así que dos mensajes a la vez no se lo brincan.',
  },
  {
    label: 'Un texto enorme',
    stop: 0,
    result: 'No pasó de la entrada.',
    why: 'Se rechaza por tamaño antes de buscar, consultar o gastar nada.',
  },
];

export type BadgeId = 'royal' | 'zen' | 'ted' | 'vissi' | 'teracel';

export interface Badge {
  id: BadgeId;
  name: string;
  role: string;
  what: string;
  when: string;
}

/** Gafetes del cierre, en orden. */
export const badges: Badge[] = [
  { id: 'royal', name: 'Colegio Royal', role: 'Desarrollador iOS principal', what: 'Libros interactivos en iPad y un bot de WhatsApp para los papás.', when: '2020 a 2025' },
  { id: 'zen', name: 'Zen Solutions', role: 'Cofundador, desarrollo', what: 'Sitios, apps y una automatización con IA para un despacho legal.', when: '2024 a hoy' },
  { id: 'ted', name: me.name, role: me.role, what: 'Diseño el producto, lo programo y lo saco.', when: me.place },
  { id: 'vissi', name: 'Vissi', role: 'Fundador y full stack', what: 'Tarjetas de lealtad en el Wallet, de la web a los pagos.', when: '2025 a hoy' },
  { id: 'teracel', name: 'Teracel', role: 'Product Manager', what: 'De cero a mil clientes activos: SIM, eSIM, portabilidad y recargas.', when: '2025 a hoy' },
];

export const tools =
  'Claude, Codex, MCP, Gemini, OpenRouter y n8n. Next.js, Node, PostgreSQL y Stripe. Swift, SwiftUI y Firebase.';

/** La carrera, que también sale en la portada. */
export const degree = { name: 'Ingeniería en Inteligencia Artificial', from: 'Hybridge' };

/** Cursos y certificados. Mientras esté vacío, no se muestran. */
export const studies: { name: string; from: string; href?: string }[] = [];

export const languages = 'Español nativo, inglés C1.';
