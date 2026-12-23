# Portafolio de Ted García

Sitio estático hecho con [Astro](https://astro.build) y servido por Cloudflare Workers Static Assets. No hay servidor ni framework de interfaz: HTML, CSS y unos cuantos módulos de TypeScript.

## Desarrollo

Requiere Node 22.23.4 o posterior.

```bash
npm install
npm run dev
```

| Comando | Qué hace |
| --- | --- |
| `npm run build` | Revisa tipos y compila en `dist/` |
| `npm run preview` | Sirve `dist/` con Wrangler, con los encabezados reales |
| `npm test` | Compila y prueba en escritorio y celular |
| `npm run deploy` | Compila y publica en Cloudflare |

## Dónde está cada cosa

- `src/data/content.ts`: textos, experiencia, tarjetas y enlaces. Casi todo cambio de contenido va aquí. Los estudios aparecen en cuanto `studies` tenga algo.
- `src/components/`: una puerta por archivo, montadas sobre `Door.astro`.
- `src/scripts/`: un módulo por interacción. `doors.ts` usa el hash de la URL como estado, así que `/#vissi` o `/#keepup` son enlaces directos y el botón "atrás" funciona.
- En celular y tableta no hay puertas: `tour.ts` y `tour.css` dejan todo abierto y el scroll avanza tarjetas, apps, mensajes y gafetes. Con el teléfono acostado regresan las puertas.
- `src/styles/`: una hoja por puerta. Las medidas usan `--u`, un píxel del diseño de 1440 x 900 escalado a la ventana.
- `public/_headers`: CSP y caché. Si agregas un servicio externo, hay que permitirlo aquí.

## Publicar en Cloudflare

En Workers & Pages, conecta este repositorio con:

- Build command: `npm run build`
- Deploy command: `npx wrangler deploy`
- Variable de build `SITE_URL`: el dominio final, por ejemplo `https://ejemplo.com`. Activa la URL canónica y la imagen para compartir.
