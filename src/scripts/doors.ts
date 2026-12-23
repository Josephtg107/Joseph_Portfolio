import { all, must } from './dom';
import type { Phone } from './phone';
import type { Tour } from './tour';

/**
 * El hash es la única fuente de verdad: #vissi abre una puerta y #royal abre
 * la de Zen con esa app. Así cada proyecto tiene enlace y funciona "atrás".
 */
const HOME = 'ted';
const APPS_IN_ZEN = new Set(['royal', 'keepup']);

interface Route {
  door: string;
  app: string | null;
}

export function initDoors(phone: Phone, tour: Tour): void {
  const root = must('[data-doors]');
  const doors = new Map(all('[data-door]', root).map((el) => [el.dataset.door!, el]));
  let current = HOME;

  const parse = (): Route => {
    const id = location.hash.slice(1);
    if (APPS_IN_ZEN.has(id)) return { door: 'zen', app: id };
    if (id === 'zen-clientes') return { door: 'zen', app: 'zen' };
    return { door: doors.has(id) ? id : HOME, app: null };
  };

  const render = (moveFocus: boolean) => {
    const route = parse();
    const { door, app } = tour.active() ? { door: HOME, app: null } : route;
    const changed = door !== current;
    const previous = current;
    current = door;

    root.dataset.mode = door === HOME ? 'home' : 'inside';
    for (const [id, el] of doors) {
      const open = id === door;
      el.dataset.open = open ? 'yes' : 'no';
      must('.cover', el).setAttribute('aria-expanded', String(open));
    }
    if (tour.active()) {
      if (route.door !== HOME) tour.goTo(route.door, route.app);
      return;
    }
    phone.show(app);

    if (!changed || !moveFocus) return;
    const target = door === HOME ? must('.cover', doors.get(previous)!) : must('.panel', doors.get(door)!);
    target.focus({ preventScroll: true });
    // En pantallas angostas las puertas van apiladas y la abierta puede quedar fuera de vista.
    doors.get(door === HOME ? previous : door)!.scrollIntoView({ block: 'nearest' });
    if (door !== HOME) doors.get(door)!.scrollIntoView({ block: 'start' });
  };

  const go = (id: string) => {
    if (id === (location.hash.slice(1) || HOME)) return;
    history.pushState(null, '', id === HOME ? location.pathname + location.search : `#${id}`);
    render(true);
  };

  for (const [id, el] of doors) must('.cover', el).addEventListener('click', () => go(id));
  for (const button of all('[data-close]', root)) button.addEventListener('click', () => go(HOME));
  phone.onOpen((app) => {
    if (tour.active()) tour.goTo('zen', app);
    else go(app === 'zen' ? 'zen-clientes' : app);
  });
  phone.onHome(() => go('zen'));

  tour.onModeChange(() => render(false));
  addEventListener('popstate', () => render(true));
  addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || current === HOME) return;
    go(parse().app ? 'zen' : HOME);
  });

  render(false);
}
