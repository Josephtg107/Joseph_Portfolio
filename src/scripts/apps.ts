import type { Contact } from './contact';
import { all, handheld, must, reducedMotion } from './dom';

const CONTACT = 'contacto';
/** Nombres que en escritorio llevan a otra parte de la misma puerta. */
const ALIASES: Record<string, string> = { 'zen-clientes': 'zen' };

/**
 * La pantalla de inicio de celular y tableta. El hash manda, igual que en
 * doors.ts: #vissi abre esa app y #contacto el formulario, así que el gesto de
 * regresar cierra lo que esté abierto. Deslizar entre apps cambia el hash sin
 * sumar pasos al historial.
 */
export function initApps(contact: Contact): void {
  const root = must('[data-handheld]');
  const home = must('[data-home]', root);
  const screen = must('[data-apps]', root);
  const rail = must('[data-rail-apps]', screen);
  const pages = all('[data-page]', rail);
  const tiles = all('[data-tile]', home);
  const tabs = all('[data-tab]', screen);
  const themes = all<HTMLMetaElement>('meta[name="theme-color"]').map((meta) => ({ meta, base: meta.content }));
  const ids = pages.map((page) => page.dataset.page!);

  let current = -1;
  let open = false;
  let settle: ReturnType<typeof setTimeout> | undefined;

  const mark = (index: number) => {
    if (index === current) return;
    current = index;
    pages.forEach((page, i) => {
      page.toggleAttribute('data-on', i === index);
      page.inert = i !== index;
    });
    tabs.forEach((tab, i) => {
      if (i === index) tab.setAttribute('aria-current', 'true');
      else tab.removeAttribute('aria-current');
    });
    paintBrowser();
  };

  const paintBrowser = () => {
    const color = open && handheld.matches ? pages[current]?.dataset.color : undefined;
    for (const { meta, base } of themes) meta.content = color ?? base;
  };

  const align = (index: number, smooth: boolean) =>
    rail.scrollTo({ left: index * rail.clientWidth, behavior: smooth && !reducedMotion() ? 'smooth' : 'instant' });

  /** El recorte arranca y termina en el ícono de la app. */
  const fromTile = (index: number) => {
    const box = tiles[index]!.querySelector('[data-icon]')!.getBoundingClientRect();
    const { clientWidth: width, clientHeight: height } = screen;
    const sides = { top: box.top, right: width - box.right, bottom: height - box.bottom, left: box.left };
    for (const [side, value] of Object.entries(sides)) screen.style.setProperty(`--${side}`, `${Math.round(value)}px`);
  };

  const show = (index: number, moveFocus: boolean) => {
    if (open) {
      align(index, true);
      return;
    }
    fromTile(index);
    pages[index]!.scrollTop = 0;
    align(index, false);
    open = true;
    mark(index);
    paintBrowser();
    home.inert = true;
    document.documentElement.toggleAttribute('data-locked', true);
    // Un cuadro para que el recorte quede puesto en el ícono antes de abrir.
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        if (!open) return;
        screen.setAttribute('data-open', '');
        if (moveFocus) pages[current]!.focus({ preventScroll: true });
      }),
    );
  };

  const hide = (moveFocus: boolean) => {
    if (!open) return;
    clearTimeout(settle);
    open = false;
    home.inert = false;
    document.documentElement.removeAttribute('data-locked');
    fromTile(current);
    screen.removeAttribute('data-open');
    if (moveFocus) tiles[current]!.focus({ preventScroll: true });
    mark(-1);
  };

  const render = (moveFocus: boolean) => {
    const hash = location.hash.slice(1);
    contact.show(hash === CONTACT && handheld.matches);
    if (hash === CONTACT) return;
    const index = ids.indexOf(ALIASES[hash] ?? hash);
    if (index < 0) hide(moveFocus);
    else show(index, moveFocus);
  };

  const go = (id: string) => {
    if (location.hash === `#${id}`) return;
    history.pushState({ inside: true }, '', `#${id}`);
    render(true);
  };
  const leave = () => {
    if (history.state?.inside) return history.back();
    // Llegó con un enlace directo: no hay a dónde regresar.
    history.replaceState(null, '', location.pathname + location.search);
    render(true);
  };

  tiles.forEach((tile, i) => tile.addEventListener('click', () => go(ids[i]!)));
  tabs.forEach((tab, i) =>
    tab.addEventListener('click', () => {
      if (i === current) pages[i]!.scrollTo({ top: 0, behavior: reducedMotion() ? 'instant' : 'smooth' });
      else align(i, true);
    }),
  );
  must('[data-close-app]', screen).addEventListener('click', leave);
  for (const link of all('[data-write]', root))
    link.addEventListener('click', (event) => {
      event.preventDefault();
      go(CONTACT);
    });
  contact.onClose(leave);

  rail.addEventListener(
    'scroll',
    () => {
      if (!open || !rail.clientWidth) return;
      mark(Math.max(0, Math.min(ids.length - 1, Math.round(rail.scrollLeft / rail.clientWidth))));
      clearTimeout(settle);
      settle = setTimeout(() => {
        if (open && location.hash !== `#${CONTACT}`) history.replaceState(history.state, '', `#${ids[current]}`);
      }, 150);
    },
    { passive: true },
  );

  // Al girar o desdoblar el teléfono cambia el ancho: se queda en la misma app.
  let width = 0;
  new ResizeObserver(() => {
    if (rail.clientWidth === width) return;
    width = rail.clientWidth;
    if (open && width) align(current, false);
  }).observe(rail);

  addEventListener('popstate', () => render(true));
  addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && open && handheld.matches && !event.defaultPrevented && location.hash !== `#${CONTACT}`) leave();
  });
  handheld.addEventListener('change', () => render(false));

  // Las fotos de portada se piden antes de abrir, para que no aparezcan tarde.
  if (handheld.matches)
    addEventListener('load', () => {
      for (const img of all<HTMLImageElement>('.hero img', rail)) img.loading = 'eager';
    });

  render(false);
}
