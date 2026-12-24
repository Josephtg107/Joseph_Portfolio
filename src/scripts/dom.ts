/** Busca un elemento que tiene que existir; si falta, falla con un mensaje claro. */
export function must<T extends HTMLElement>(selector: string, root: ParentNode = document): T {
  const el = root.querySelector<T>(selector);
  if (!el) throw new Error(`Falta ${selector} en la página`);
  return el;
}

export const all = <T extends HTMLElement>(selector: string, root: ParentNode = document): T[] => [
  ...root.querySelectorAll<T>(selector),
];

/** Donde vive la versión de celular y tableta. La misma condición que en handheld.css. */
export const handheld = matchMedia(
  '(max-width: 1100px), (max-height: 560px), (max-width: 1400px) and (pointer: coarse)',
);

export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
