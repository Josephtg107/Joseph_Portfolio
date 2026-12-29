import { appsFor } from './apps';
import { contentFor } from './content';
import { langOf, translator, type Lang } from './lang';

const build = (lang: Lang) => {
  const t = translator(lang);
  const content = contentFor(t);
  return { lang, t, ...content, apps: appsFor(t, content) };
};
const sites = { es: build('es'), en: build('en') };

/** Todo el contenido en el idioma de la página: `site(Astro.currentLocale)`. */
export const site = (locale?: string) => sites[langOf(locale)];
