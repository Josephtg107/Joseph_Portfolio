import type { ImageMetadata } from 'astro';
import edlKinder from '../assets/edl-kinder.webp';
import edlSpanish from '../assets/edl-espanol.webp';
import four from '../assets/four.webp';
import lemon from '../assets/lemon.webp';
import sushi from '../assets/sushi.webp';
import tedSuit from '../assets/ted-traje.webp';
import teracelBrand from '../assets/teracel-marca.webp';
import teracelGoal from '../assets/teracel-golazo.webp';
import teracelSwitch from '../assets/teracel-portabilidad.webp';
import vissiPhones from '../assets/vissi-telefonos.webp';
import vissiShop from '../assets/vissi-cafe.webp';
import whatsRoyal from '../assets/whatsroyal.webp';
import type { Content, Link } from './content';
import type { Translate } from './lang';

interface Photo {
  image: ImageMetadata;
  alt: string;
}

/** Lo que aparece al bajar dentro de un proyecto. */
export type Block = (
  | ({ kind: 'photo'; caption?: string; full?: boolean; bare?: boolean } & Photo)
  | { kind: 'gallery'; photos: Photo[]; }
  | { kind: 'text'; title: string; text: string }
  | { kind: 'list'; title: string; items: string[] }
  | { kind: 'answers' }
) & {
  /** Sólo en celular: en escritorio la puerta ya lo enseña arriba. */
  handheldOnly?: boolean;
};

export type AppId = 'vissi' | 'teracel' | 'zen' | 'royal' | 'hybridge' | 'ia';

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

/** Los proyectos, en el orden en que se deslizan en celular. */
export const appsFor = (t: Translate, { place, passes, degree, tools, languages }: Content): App[] => [
  {
    id: 'vissi',
    label: 'Vissi',
    name: 'Vissi',
    color: '#4a2bff',
    role: t('Fundador y full stack, desde 2025', 'Founder and full stack, since 2025'),
    text: t('Tarjetas de lealtad que viven en el Wallet del teléfono. La programé completa.', 'Loyalty cards that live in your phone’s Wallet. I built all of it.'),
    links: [{ label: t('Visitar Vissi', 'Visit Vissi'), href: 'https://vissi.digital/' }],
    social: true,
    blocks: [
      { kind: 'photo', image: vissiShop, alt: t('Tarjeta de lealtad de Vissi en un iPhone, dentro de una cafetería', 'A Vissi loyalty card on an iPhone, inside a coffee shop'), full: true, handheldOnly: true },
      { kind: 'text', title: t('Sin descargar nada', 'Nothing to download'), text: t('El cliente guarda la tarjeta en Apple Wallet o en Google Wallet. Ahí mismo ve sus puntos y le llegan los avisos del negocio.', 'Customers save the card to Apple Wallet or Google Wallet. That’s where they see their points and get updates from the business.') },
      { kind: 'photo', image: vissiPhones, alt: t('Tres tarjetas de Vissi abiertas en el Wallet de tres teléfonos', 'Three Vissi cards open in Wallet on three phones'), bare: true },
      { kind: 'gallery', handheldOnly: true, photos: passes.map((p) => ({ image: p.image, alt: `${t('Tarjeta de Vissi', 'Vissi card')}: ${p.name}` })) },
      {
        kind: 'list',
        title: t('Lo que programé', 'What I built'),
        items: [
          t('La plataforma web para muchos negocios a la vez, con Next.js, Node y PostgreSQL.', 'The multi-tenant web platform, with Next.js, Node and PostgreSQL.'),
          t('Los pases de Apple y de Google, con sus notificaciones.', 'The Apple and Google passes, with their notifications.'),
          t('Los cobros con Stripe.', 'Billing with Stripe.'),
          t('Una IA que arma la tarjeta de un negocio nuevo en menos de cinco minutos.', 'An AI that sets up a new business’s card in under five minutes.'),
        ],
      },
    ],
  },
  {
    id: 'teracel',
    label: 'Teracel',
    name: 'Teracel',
    color: '#4a0b82',
    role: t('Product Manager, desde 2025', 'Product Manager, since 2025'),
    text: t('Telefonía móvil, de cero a mil clientes activos: SIM, eSIM y portabilidad.', 'A mobile carrier, from zero to a thousand active customers: SIM, eSIM and number porting.'),
    links: [{ label: t('Visitar Teracel', 'Visit Teracel'), href: 'https://teracel.com/' }],
    social: true,
    blocks: [
      { kind: 'photo', image: teracelBrand, alt: t('Anuncio de Teracel: la telefonía que te da más por menos', 'Teracel ad, in Spanish: the carrier that gives you more for less'), full: true },
      { kind: 'text', title: t('De cero a lanzamiento en doce meses', 'From zero to launch in twelve months'), text: t('Coordiné desarrollo, diseño, marketing y a Altán Redes hasta tener la compañía operando en Nuevo Laredo.', 'I coordinated engineering, design, marketing and Altán Redes, the network operator, until the company was up and running in Nuevo Laredo, Mexico.') },
      {
        kind: 'gallery',
        photos: [
          { image: teracelSwitch, alt: t('Campaña de portabilidad de Teracel, Semana Santa de 2026', 'Teracel’s number porting campaign, in Spanish, Easter 2026') },
          { image: teracelGoal, alt: t('Campaña de Teracel para el verano de 2026: activa tu línea y anota un golazo', 'Teracel’s summer 2026 campaign, in Spanish: activate your line and score a goal') },
        ],
      },
      {
        kind: 'list',
        title: t('Lo que salió a la calle', 'What shipped'),
        items: [
          t('Activación con SIM y con eSIM.', 'SIM and eSIM activation.'),
          t('Portabilidad, para cambiarse sin perder el número.', 'Number porting, so people can switch and keep their number.'),
          t('Recargas en Walmart y BBVA.', 'Top-ups at Walmart and BBVA.'),
          t('Las APIs de un centro de atención con IA, que especifiqué con ingeniería y el proveedor.', 'The APIs for an AI support center, which I specified with engineering and the vendor.'),
        ],
      },
    ],
  },
  {
    id: 'zen',
    label: 'Zen Solutions',
    name: 'Zen Solutions',
    color: '#cdb2d3',
    role: t('Cofundador, desarrollo, desde 2024', 'Co-founder, engineering, since 2024'),
    text: t('Mi agencia. Sitios, apps y una automatización con IA que procesa documentos legales.', 'My agency. Websites, apps and an AI automation that processes legal documents.'),
    links: [],
    social: true,
    blocks: [
      { kind: 'photo', image: sushi, alt: t('Rollos de sushi de Roll to Go', 'Sushi rolls from Roll to Go'), caption: 'Roll to Go', full: true },
      { kind: 'photo', image: four, alt: t('Bloque de yoga de Four Studio junto a unas pesas', 'A Four Studio yoga block next to some weights'), caption: 'Four Studio' },
      { kind: 'photo', image: lemon, alt: t('Letrero luminoso de Lemon Plié', 'Lemon Plié’s neon sign'), caption: 'Lemon Plié' },
      { kind: 'text', title: t('Un despacho que ya no captura a mano', 'A law firm that stopped typing by hand'), text: t('La automatización lee documentos, mueve el trabajo interno y contesta consultas de clientes. La hice con n8n, PostgreSQL y OpenRouter.', 'The automation reads documents, moves internal work along and answers client questions. I built it with n8n, PostgreSQL and OpenRouter.') },
      { kind: 'text', title: t('Dirijo el desarrollo', 'I lead engineering'), text: t('Levanto requisitos, estimo, defino la arquitectura y reviso la calidad de varios proyectos al mismo tiempo.', 'I gather requirements, estimate, define the architecture and review quality across several projects at once.') },
    ],
  },
  {
    id: 'royal',
    label: 'Royal',
    name: 'Colegio Royal',
    color: '#0b2459',
    role: t('Desarrollador iOS principal, 2020 a 2025', 'Lead iOS developer, 2020 to 2025'),
    text: t('Libros interactivos en iPad y un bot de WhatsApp que atiende a los papás.', 'Interactive iPad books and a WhatsApp bot that helps parents, for a K-12 school.'),
    links: [{ label: t('Ver en App Store', 'View on the App Store'), href: 'https://apps.apple.com/us/app/id1526869693' }],
    social: true,
    blocks: [
      { kind: 'photo', image: whatsRoyal, alt: t('WhatsRoyal, el bot de WhatsApp del colegio, en tres teléfonos', 'WhatsRoyal, the school’s WhatsApp bot, on three phones'), full: true },
      { kind: 'text', title: 'WhatsRoyal', text: t('Los papás escriben por WhatsApp y el bot contesta sus dudas sobre el colegio. Lo hice desde cero, con la API de WhatsApp.', 'Parents text on WhatsApp and the bot answers their questions about the school. I built it from scratch on the WhatsApp API.') },
      {
        kind: 'gallery',
        photos: [
          { image: edlSpanish, alt: t('Libro interactivo de español, donde se escribe con lápiz sobre el iPad', 'Interactive Spanish book, written on with a pencil on the iPad') },
          { image: edlKinder, alt: t('Menú de libros interactivos de kínder', 'Kindergarten interactive book menu') },
        ],
      },
      { kind: 'text', title: t('De 600 a 1,200 usuarios', 'From 600 to 1,200 users'), text: t('Eso creció la app del colegio en los cinco años que la llevé: arquitectura, versiones y App Store.', 'That’s how much the school’s app grew in the five years I ran it: architecture, releases and App Store.') },
      { kind: 'list', title: t('Con qué', 'Built with'), items: [t('Swift y SwiftUI.', 'Swift and SwiftUI.'), t('Firebase y AWS S3.', 'Firebase and AWS S3.'), t('GitHub Actions para sacar cada versión.', 'GitHub Actions to ship every release.')] },
    ],
  },
  {
    id: 'hybridge',
    label: 'Hybridge',
    name: degree.name,
    color: '#0c2d83',
    role: `${degree.from}, ${t('en curso', 'in progress')}`,
    text: t('La estudio mientras construyo todo lo demás.', 'I study it while I build everything else.'),
    links: [],
    social: false,
    blocks: [
      { kind: 'photo', image: tedSuit, alt: t('Ted García de traje', 'Ted García in a suit'), bare: true },
      { kind: 'text', title: t('Lo aplico el mismo día', 'I use it the same day'), text: t('El soporte de Vissi y la automatización del despacho en Zen ya corren con IA que construí.', 'Vissi’s support and Zen’s law firm automation already run on AI I built.') },
      { kind: 'text', title: place, text: languages },
    ],
  },
  {
    id: 'ia',
    label: t('IA', 'AI'),
    name: t('No todo necesita IA', 'Not everything needs AI'),
    color: '#ff7a1a',
    text: t(
      'Así construí el soporte de Vissi, mi app de tarjetas de lealtad. Cuando un negocio pregunta algo, el sistema elige quién contesta.',
      'This is how I built support for Vissi, my loyalty card app. When a business asks something, the system picks who answers.',
    ),
    links: [],
    social: false,
    blocks: [
      { kind: 'answers', handheldOnly: true },
      {
        kind: 'text',
        title: t('Sin sorpresas en la cuenta', 'No surprise bills'),
        text: t(
          'La IA sólo atiende a negocios con cuenta y con un cupo de preguntas. Un mensaje enorme se rechaza antes de gastar nada.',
          'The AI only answers businesses with an account, within a question quota. A huge message is rejected before it costs anything.',
        ),
      },
      { kind: 'text', title: t('Con lo que trabajo', 'What I work with'), text: tools },
    ],
  },
];
