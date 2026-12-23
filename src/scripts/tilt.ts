import { all, reducedMotion } from './dom';

/** Inclina un objeto según el cursor. Sólo con mouse y si la persona acepta movimiento. */
export function initTilt(): void {
  if (reducedMotion() || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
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
