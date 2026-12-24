import type { ImageMetadata } from 'astro';
import edlKinder from '../assets/edl-kinder.webp';
import edlSpanish from '../assets/edl-espanol.webp';
import four from '../assets/four.webp';
import keepupLogin from '../assets/keepup-entrada.webp';
import keepupToday from '../assets/keepup-hoy.webp';
import lemon from '../assets/lemon.webp';
import sushi from '../assets/sushi.webp';
import tedSuit from '../assets/ted-traje.webp';
import teracelBrand from '../assets/teracel-marca.webp';
import teracelGoal from '../assets/teracel-golazo.webp';
import teracelSwitch from '../assets/teracel-portabilidad.webp';
import vissiPhones from '../assets/vissi-telefonos.webp';
import vissiShop from '../assets/vissi-cafe.webp';
import whatsRoyal from '../assets/whatsroyal.webp';
import { degree, languages, me, passes, supportSteps, tools, type Link } from './content';

interface Photo {
  image: ImageMetadata;
  alt: string;
}

/** Lo que aparece al bajar dentro de un proyecto. */
export type Block =
  | ({ kind: 'photo'; caption?: string; full?: boolean; bare?: boolean } & Photo)
  | { kind: 'gallery'; photos: Photo[]; }
  | { kind: 'text'; title: string; text: string }
  | { kind: 'list'; title: string; items: string[] };

export type AppId = 'vissi' | 'teracel' | 'zen' | 'royal' | 'keepup' | 'ia' | 'hybridge';

export interface App {
  id: AppId;
  /** Nombre bajo el ícono. */
  label: string;
  name: string;
  /** Color de la barra del navegador mientras está abierta. Igual que --bg en apps.css. */
  color: string;
  role?: string;
  text: string;
  links: Link[];
  /** Si al final van las redes de Ted y el botón para escribirle. */
  social: boolean;
  blocks: Block[];
}

/** Las siete apps del celular, en el orden en que se deslizan. */
export const apps: App[] = [
  {
    id: 'vissi',
    label: 'Vissi',
    name: 'Vissi',
    color: '#4a2bff',
    role: 'Fundador y full stack, desde 2025',
    text: 'Tarjetas de lealtad que viven en el Wallet del teléfono. La programé completa.',
    links: [{ label: 'Visitar Vissi', href: 'https://vissi.digital/' }],
    social: true,
    blocks: [
      { kind: 'photo', image: vissiShop, alt: 'Tarjeta de lealtad de Vissi en un iPhone, dentro de una cafetería', full: true },
      { kind: 'text', title: 'Sin descargar nada', text: 'El cliente guarda la tarjeta en Apple Wallet o en Google Wallet. Ahí mismo ve sus puntos y le llegan los avisos del negocio.' },
      { kind: 'photo', image: vissiPhones, alt: 'Tres tarjetas de Vissi abiertas en el Wallet de tres teléfonos', bare: true },
      { kind: 'gallery', photos: passes.map((p) => ({ image: p.image, alt: `Tarjeta de Vissi: ${p.name}` })) },
      {
        kind: 'list',
        title: 'Lo que programé',
        items: [
          'La plataforma web para muchos negocios a la vez, con Next.js, Node y PostgreSQL.',
          'Los pases de Apple y de Google, con sus notificaciones.',
          'Los cobros con Stripe.',
          'Una IA que arma la tarjeta de un negocio nuevo en menos de cinco minutos.',
        ],
      },
    ],
  },
  {
    id: 'teracel',
    label: 'Teracel',
    name: 'Teracel',
    color: '#4a0b82',
    role: 'Product Manager, desde 2025',
    text: 'Telefonía móvil, de cero a mil clientes activos: SIM, eSIM y portabilidad.',
    links: [{ label: 'Visitar Teracel', href: 'https://teracel.com/' }],
    social: true,
    blocks: [
      { kind: 'photo', image: teracelBrand, alt: 'Anuncio de Teracel: la telefonía que te da más por menos', full: true },
      { kind: 'text', title: 'De cero a lanzamiento en doce meses', text: 'Coordiné desarrollo, diseño, marketing y a Altán Redes hasta tener la compañía operando en Nuevo Laredo.' },
      {
        kind: 'gallery',
        photos: [
          { image: teracelSwitch, alt: 'Campaña de portabilidad de Teracel, Semana Santa de 2026' },
          { image: teracelGoal, alt: 'Campaña de Teracel para el verano de 2026: activa tu línea y anota un golazo' },
        ],
      },
      {
        kind: 'list',
        title: 'Lo que salió a la calle',
        items: [
          'Activación con SIM y con eSIM.',
          'Portabilidad, para cambiarse sin perder el número.',
          'Recargas en Walmart y BBVA.',
          'Las APIs de un centro de atención con IA, que especifiqué con ingeniería y el proveedor.',
        ],
      },
    ],
  },
  {
    id: 'zen',
    label: 'Zen Solutions',
    name: 'Zen Solutions',
    color: '#cdb2d3',
    role: 'Cofundador, desarrollo, desde 2024',
    text: 'Mi agencia. Sitios, apps y una automatización con IA que procesa documentos legales.',
    links: [],
    social: true,
    blocks: [
      { kind: 'photo', image: sushi, alt: 'Rollos de sushi de Roll to Go', caption: 'Roll to Go', full: true },
      { kind: 'photo', image: four, alt: 'Bloque de yoga de Four Studio junto a unas pesas', caption: 'Four Studio' },
      { kind: 'photo', image: lemon, alt: 'Letrero luminoso de Lemon Plié', caption: 'Lemon Plié' },
      { kind: 'text', title: 'Un despacho que ya no captura a mano', text: 'La automatización lee documentos, mueve el trabajo interno y contesta consultas de clientes. La hice con n8n, PostgreSQL y OpenRouter.' },
      { kind: 'text', title: 'Dirijo el desarrollo', text: 'Levanto requisitos, estimo, defino la arquitectura y reviso la calidad de varios proyectos al mismo tiempo.' },
    ],
  },
  {
    id: 'royal',
    label: 'Royal',
    name: 'Colegio Royal',
    color: '#0b2459',
    role: 'Desarrollador iOS principal, 2020 a 2025',
    text: 'Libros interactivos en iPad y un bot de WhatsApp que atiende a los papás.',
    links: [{ label: 'Ver en App Store', href: 'https://apps.apple.com/us/app/id1526869693' }],
    social: true,
    blocks: [
      { kind: 'photo', image: whatsRoyal, alt: 'WhatsRoyal, el bot de WhatsApp del colegio, en tres teléfonos', full: true },
      { kind: 'text', title: 'WhatsRoyal', text: 'Los papás escriben por WhatsApp y el bot contesta sus dudas sobre el colegio. Lo hice desde cero, con la API de WhatsApp.' },
      {
        kind: 'gallery',
        photos: [
          { image: edlSpanish, alt: 'Libro interactivo de español, donde se escribe con lápiz sobre el iPad' },
          { image: edlKinder, alt: 'Menú de libros interactivos de kínder' },
        ],
      },
      { kind: 'text', title: 'De 600 a 1,200 usuarios', text: 'Eso creció la app del colegio en los cinco años que la llevé: arquitectura, versiones y App Store.' },
      { kind: 'list', title: 'Con qué', items: ['Swift y SwiftUI.', 'Firebase y AWS S3.', 'GitHub Actions para sacar cada versión.'] },
    ],
  },
  {
    id: 'keepup',
    label: 'KeepUp!',
    name: 'KeepUp!',
    color: '#35d0e6',
    text: 'Una app de hábitos que no te cree: te pide una foto para comprobar que sí lo hiciste.',
    links: [{ label: 'Ver el código', href: 'https://github.com/Josephtg107/keepup-' }],
    social: false,
    blocks: [
      { kind: 'text', title: 'Sin foto no cuenta', text: 'Apuntas lo que vas a hacer hoy y, al terminar, la cámara es la que lo da por hecho.' },
      {
        kind: 'gallery',
        photos: [
          { image: keepupToday, alt: 'KeepUp!: las actividades del día' },
          { image: keepupLogin, alt: 'KeepUp!: la entrada con Apple o con Google' },
        ],
      },
      { kind: 'list', title: 'La hice yo solo', items: ['Diseño y código en SwiftUI.', 'Cuentas y datos en Firebase.', 'Entrada con Apple o con Google.'] },
    ],
  },
  {
    id: 'ia',
    label: 'IA',
    name: 'Un buen prompt también sabe cuándo no usarse',
    color: '#ff7a1a',
    text: 'Así construí el soporte con IA de Vissi: cuatro filtros antes de gastar en un modelo.',
    links: [],
    social: false,
    blocks: [
      { kind: 'list', title: 'El camino de un mensaje', items: supportSteps.map((s) => `${s.name}. ${s.text}`) },
      { kind: 'text', title: 'Si no sabe, no inventa', text: 'El modelo contesta con la guía como única referencia. Si duda, manda con una persona. No puede tocar cuentas, planes ni cobros.' },
      { kind: 'text', title: 'Con lo que trabajo', text: tools },
    ],
  },
  {
    id: 'hybridge',
    label: 'Hybridge',
    name: degree.name,
    color: '#0c2d83',
    role: `${degree.from}, en curso`,
    text: 'La estudio mientras construyo todo lo demás.',
    links: [],
    social: false,
    blocks: [
      { kind: 'photo', image: tedSuit, alt: 'Ted García de traje', bare: true },
      { kind: 'text', title: 'Lo aplico el mismo día', text: 'El soporte de Vissi y la automatización del despacho en Zen ya corren con IA que construí.' },
      { kind: 'text', title: me.place, text: languages },
    ],
  },
];
