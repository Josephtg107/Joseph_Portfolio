import { all, reducedMotion } from './dom';

/**
 * Marca lo que entra en pantalla para que apps.css lo anime. Al cerrar una
 * app la marca se queda: sólo entra la primera vez.
 */
export function initReveal(): void {
  if (reducedMotion()) return;
  document.documentElement.dataset.motion = 'on';
  const observer = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting) target.setAttribute('data-seen', '');
      }
    },
    { rootMargin: '0px 0px -12% 0px' },
  );
  for (const el of all('[data-reveal]')) observer.observe(el);
}
