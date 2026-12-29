import { all } from './dom';

/** Al cambiar de idioma se queda en el mismo proyecto. */
export function initLang(): void {
  for (const link of all<HTMLAnchorElement>('[data-lang]')) link.addEventListener('click', () => (link.hash = location.hash));
}
