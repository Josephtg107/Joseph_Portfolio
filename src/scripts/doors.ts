import { all, handheld, must } from './dom';
import type { Phone } from './phone';

/**
 * El hash es la única fuente de verdad: #vissi abre una puerta y
 * #zen-roll-to-go abre la de Zen con ese cliente. Así cada proyecto tiene enlace y funciona "atrás".
 */
const HOME = 'ted';

interface Route {
  door: string;
  app: string | null;
}

export function initDoors(phone: Phone): void {
  const root = must('[data-doors]');
  const doors = new Map(all('[data-door]', root).map((el) => [el.dataset.door!, el]));
  const clients = new Set(all('[data-open-app]', root).map((el) => el.dataset.openApp));
  let current = HOME;

  const parse = (): Route => {
    const id = location.hash.slice(1);
    if (id.startsWith('zen-')) return { door: 'zen', app: clients.has(id) ? id : null };
    return { door: doors.has(id) ? id : HOME, app: null };
  };

  const render = (moveFocus: boolean) => {
    // El formulario se abre encima; la puerta de atrás se queda como está.
    if (location.hash === '#contacto') return;
    const { door, app } = parse();
    const changed = door !== current;
    const previous = current;
    current = door;

    root.dataset.mode = door === HOME ? 'home' : 'inside';
    for (const [id, el] of doors) {
      const open = id === door;
      el.dataset.open = open ? 'yes' : 'no';
      must('.cover', el).setAttribute('aria-expanded', String(open));
    }
    phone.show(app);
    if (changed) must('.panel', doors.get(door)!).scrollTop = 0;

    if (!changed || !moveFocus) return;
    const target = door === HOME ? must('.cover', doors.get(previous)!) : must('.panel', doors.get(door)!);
    target.focus({ preventScroll: true });
    root.scrollIntoView({ block: 'start' });
  };

  const go = (id: string) => {
    if (id === (location.hash.slice(1) || HOME)) return;
    history.pushState(null, '', id === HOME ? location.pathname + location.search : `#${id}`);
    render(true);
  };

  for (const [id, el] of doors) must('.cover', el).addEventListener('click', () => go(id));
  for (const button of all('[data-close]', root)) button.addEventListener('click', () => go(HOME));
  phone.onOpen((app) => go(app));
  phone.onHome(() => go('zen'));

  handheld.addEventListener('change', () => render(false));
  addEventListener('popstate', () => render(true));
  addEventListener('keydown', (event) => {
    if (handheld.matches || event.key !== 'Escape' || current === HOME || location.hash === '#contacto') return;
    go(parse().app ? 'zen' : HOME);
  });

  render(false);
}
