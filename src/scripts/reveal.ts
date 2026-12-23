import { all, reducedMotion } from './dom';

/**
 * Marca lo que entra en pantalla para que motion.css lo anime. Al cerrar una
 * puerta la marca se quita, así que cada vez que se abre vuelve a entrar.
 */
export function initReveal(): void {
  if (reducedMotion()) return;
  document.documentElement.dataset.motion = 'on';
  const observer = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting, boundingClientRect } of entries) {
        if (isIntersecting) target.setAttribute('data-seen', '');
        else if (!boundingClientRect.height) target.removeAttribute('data-seen');
      }
    },
    { rootMargin: '0px 0px -12% 0px' },
  );
  for (const el of all('[data-reveal]')) observer.observe(el);
}
