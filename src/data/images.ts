import type { ImageMetadata } from 'astro';

/** Ancho real en pantalla: completo en teléfono, media columna en tableta. */
export const sizes = (full?: boolean) => (full ? '(min-width: 600px) 900px, 100vw' : '(min-width: 600px) 450px, 100vw');
export const widths = (image: ImageMetadata) => [480, 900, 1400].filter((w) => w < image.width).concat(Math.min(image.width, 1800));
