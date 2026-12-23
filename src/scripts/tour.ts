import type { Badges } from './badges';
import { must } from './dom';
import type { Phone } from './phone';
import type { Support } from './support';
import type { Wallet } from './wallet';

/** Donde aplica, no hay puertas que tocar: todo va abierto y el scroll es el que avanza. Igual que en tour.css. */
const scrolls = matchMedia('(max-width: 1100px) and (min-height: 500px)');

const VIEWS = [null, 'zen', 'royal', 'keepup'];

export interface Tour {
  active(): boolean;
  /** Baja hasta un proyecto y, si se pide, hasta una app del teléfono. */
  goTo(door: string, app: string | null): void;
  onModeChange(listener: () => void): void;
}

interface Scene {
  scrollTo(step: number, smooth?: boolean): void;
  update(): void;
}

/** Un tramo alto con algo fijo adentro: lo que sobra de alto se reparte entre los pasos. */
function scene(track: HTMLElement, pinned: HTMLElement, steps: number, paint: (step: number, within: number) => void): Scene {
  const measure = () => ({
    top: track.getBoundingClientRect().top,
    length: Math.max(1, track.offsetHeight - pinned.offsetHeight),
  });
  return {
    scrollTo(step, smooth = true) {
      const { top, length } = measure();
      scrollBy({ top: top + ((step + 0.5) / steps) * length, behavior: smooth ? 'smooth' : 'instant' });
    },
    update() {
      const { top, length } = measure();
      const position = Math.max(0, Math.min(steps - 0.001, (-top / length) * steps));
      paint(Math.floor(position), position % 1);
    },
  };
}

export function initTour(parts: { wallet: Wallet; phone: Phone; support: Support; badges: Badges }): Tour {
  const { wallet, phone, support, badges } = parts;
  const scenes = {
    vissi: scene(must('[data-wallet]'), must('.stack'), wallet.count, (step) => wallet.show(step)),
    zen: scene(must('[data-door="zen"]'), must('#panel-zen'), VIEWS.length, (step) => phone.show(VIEWS[step]!)),
    ia: scene(must('[data-trial]'), must('[data-support]'), support.count, (step) => support.send(step)),
    badges: scene(must('[data-hang]'), must('[data-rail]'), badges.count, (step, within) => badges.present(step, within)),
  };
  const everyScene = Object.values(scenes);

  let frame = 0;
  const update = () => {
    frame = 0;
    if (scrolls.matches) for (const s of everyScene) s.update();
  };
  const schedule = () => (frame ||= requestAnimationFrame(update));
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule);

  // Tocar sigue sirviendo: lleva al punto del scroll donde eso se ve.
  wallet.onPick((i) => (scrolls.matches ? scenes.vissi.scrollTo(i) : wallet.show(i)));
  support.onPick((i) => (scrolls.matches ? scenes.ia.scrollTo(i) : support.send(i)));
  update();

  return {
    active: () => scrolls.matches,
    goTo(door, app) {
      if (app) scenes.zen.scrollTo(VIEWS.indexOf(app), false);
      else must(`[data-door="${door}"]`).scrollIntoView({ block: 'start', behavior: 'instant' });
      schedule();
    },
    onModeChange(listener) {
      scrolls.addEventListener('change', () => {
        listener();
        schedule();
      });
    },
  };
}
