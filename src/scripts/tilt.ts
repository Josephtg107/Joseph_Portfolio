import { all, reducedMotion } from './dom';

/** Inclina un objeto según el cursor o, en pantallas táctiles, según el scroll. */
export function initTilt(): void {
  if (reducedMotion()) return;
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) {
    tiltWithScroll();
    return;
  }
  for (const el of all('[data-tilt]')) {
    const area = el.closest<HTMLElement>('.panel')!;
    let frame = 0;
    area.addEventListener('pointermove', (event) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const box = area.getBoundingClientRect();
        el.style.setProperty('--tilt-x', ((event.clientX - box.left) / box.width - 0.5).toFixed(3));
        el.style.setProperty('--tilt-y', ((event.clientY - box.top) / box.height - 0.5).toFixed(3));
      });
    });
    area.addEventListener('pointerleave', () => {
      cancelAnimationFrame(frame);
      el.style.setProperty('--tilt-x', '0');
      el.style.setProperty('--tilt-y', '0');
    });
  }
}

function tiltWithScroll(): void {
  const items = all('[data-tilt]');
  let frame = 0;
  const update = () => {
    frame = 0;
    for (const el of items) {
      const box = el.getBoundingClientRect();
      if (!box.height || box.bottom < 0 || box.top > innerHeight) continue;
      const tilt = Math.max(-1, Math.min(1, ((box.top + box.height / 2) / innerHeight - 0.4) * 2.4));
      el.style.setProperty('--tilt-x', tilt.toFixed(3));
      el.style.setProperty('--tilt-y', (tilt / 3).toFixed(3));
    }
  };
  addEventListener('scroll', () => (frame ||= requestAnimationFrame(update)), { passive: true });
}
