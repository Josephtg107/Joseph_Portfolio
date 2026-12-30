import { all, handheld, must, reducedMotion } from './dom';

/** Lo que espera antes de salir: quien ya sabe que baja no alcanza a verla. */
const WAIT_MS = 1800;
/** Después de bajar en este número de lugares ya no hace falta en ninguno. */
const LEARNED = 3;
const SCROLLED_PX = 40;
const WORTH_PX = 120;

interface Area {
  scroller: HTMLElement;
  active: () => boolean;
}

const known = new Set<HTMLElement>();
const refreshers: (() => void)[] = [];
const refreshAll = () => refreshers.forEach((refresh) => refresh());

/**
 * Señales discretas de qué se puede hacer. La de bajar sale sólo si hay más
 * abajo y nadie ha bajado ahí; la de los gafetes, hasta que se voltea uno.
 */
export function initCues(): void {
  const root = must('[data-doors]');
  const page = document.documentElement;
  for (const door of all('[data-door]', root)) {
    const home = door.dataset.door === 'ted';
    const scroller = home ? page : must('.panel', door);
    scrollCue(must('[data-cue]', door), [{ scroller, active: () => !handheld.matches && door.dataset.open === 'yes' }]);
  }

  const apps = must('[data-apps]');
  scrollCue(
    must('[data-cue]', apps),
    all('[data-page]', apps).map((scroller) => ({
      scroller,
      active: () => handheld.matches && apps.hasAttribute('data-open') && scroller.hasAttribute('data-on'),
    })),
  );

  // Puertas y apps ya anuncian en sus atributos cuál está abierta.
  const watcher = new MutationObserver(refreshAll);
  watcher.observe(root, { subtree: true, attributeFilter: ['data-open'] });
  watcher.observe(apps, { subtree: true, attributeFilter: ['data-open', 'data-on'] });
  handheld.addEventListener('change', refreshAll);
  refreshAll();

  flipCue();
}

function scrollCue(cue: HTMLElement, areas: Area[]): void {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let shown: HTMLElement | undefined;

  const pending = () => {
    if (known.size >= LEARNED) return undefined;
    const area = areas.find(({ active }) => active())?.scroller;
    if (!area || known.has(area)) return undefined;
    return area.scrollHeight - area.clientHeight - area.scrollTop > WORTH_PX ? area : undefined;
  };
  const refresh = () => {
    if (shown && shown === pending()) return;
    clearTimeout(timer);
    shown = undefined;
    cue.removeAttribute('data-show');
    timer = setTimeout(() => {
      shown = pending();
      cue.toggleAttribute('data-show', shown !== undefined);
    }, WAIT_MS);
  };
  refreshers.push(refresh);

  for (const { scroller, active } of areas) {
    const target = scroller === document.documentElement ? window : scroller;
    target.addEventListener(
      'scroll',
      () => {
        if (known.has(scroller) || !active() || scroller.scrollTop < SCROLLED_PX) return;
        known.add(scroller);
        refreshAll();
      },
      { passive: true },
    );
  }
  cue.addEventListener('click', () => {
    const area = areas.find(({ active }) => active())?.scroller;
    area?.scrollBy({ top: area.clientHeight * 0.8, behavior: reducedMotion() ? 'instant' : 'smooth' });
  });
}

function flipCue(): void {
  const cue = must('[data-cue-flip]');
  const rail = must('.desktop [data-rail]');
  let timer: ReturnType<typeof setTimeout> | undefined;
  const watcher = new IntersectionObserver(
    ([entry]) => {
      clearTimeout(timer);
      if (entry!.isIntersecting) timer = setTimeout(() => cue.setAttribute('data-show', ''), WAIT_MS);
      else cue.removeAttribute('data-show');
    },
    { threshold: 0.6 },
  );
  watcher.observe(rail);
  rail.addEventListener('click', () => {
    clearTimeout(timer);
    watcher.disconnect();
    cue.removeAttribute('data-show');
  });
}
