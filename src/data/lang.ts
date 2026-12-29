/** Lo usan la página, el navegador y el Worker, para que el idioma se decida igual en todos lados. */
export type Lang = 'es' | 'en';

/** Cada texto se escribe junto a su traducción. Los dos son obligatorios: si falta uno, no compila. */
export type Translate = <T>(es: T, en: T) => T;

export const isLang = (value: unknown): value is Lang => value === 'es' || value === 'en';
/** Inglés es el principal: lo que no sea español, o no se sepa, va en inglés. */
export const langOf = (locale?: string): Lang => (locale?.toLowerCase().startsWith('es') ? 'es' : 'en');
export const translator =
  (lang: Lang): Translate =>
  (es, en) =>
    lang === 'en' ? en : es;

export const HOME: Record<Lang, string> = { en: '/', es: '/es/' };
