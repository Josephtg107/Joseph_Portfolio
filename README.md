# Portafolio de Ted García

Sitio estático hecho con [Astro](https://astro.build) y servido por Cloudflare Workers. No hay framework de interfaz: HTML, CSS y unos cuantos módulos de TypeScript. Lo único que corre en el servidor es el formulario de contacto.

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

## Idiomas

Inglés en `/` y español en `/es/`, con los mismos componentes. Cada texto se escribe junto a su traducción, `t('español', 'english')`, y si falta uno no compila.

En `/`, el Worker (`worker/lang.ts`) manda a `/es/` a quien tenga el español como primer idioma en su navegador. El enlace "English / Español" guarda la elección en una cookie. Los enlaces directos a `/es/` siempre abren en español. `npm run dev` no usa el Worker, así que ahí no hay redirección; con `npm run preview` sí.

## Dónde está cada cosa

- `src/data/content.ts`: textos en los dos idiomas, experiencia, tarjetas y enlaces. Casi todo cambio de contenido va aquí. Los cursos aparecen en cuanto `studies` tenga algo.
- `src/components/`: una puerta por archivo, montadas sobre `Door.astro`.
- `src/scripts/`: un módulo por interacción. `cues.ts` enseña las señales de "hay más abajo" sólo mientras hacen falta. `doors.ts` usa el hash de la URL como estado, así que `/#vissi` o `/#royal` son enlaces directos y el botón "atrás" funciona.
- `src/components/handheld/`: la versión de celular y tableta, una pantalla de inicio con seis proyectos y los gafetes, que se deslizan de lado y bajan. La información de cada proyecto está en `src/data/apps.ts` y sale igual en las dos versiones con `Blocks.astro`; su lógica está en `src/scripts/apps.ts`. La condición de pantalla vive en `dom.ts` y en `handheld.css`; si cambia una, cambia la otra.
- `worker/`: recibe el formulario en `/api/contacto` y lo manda con Resend. Las reglas de validación están en `src/data/message.ts` y las usan la página y el Worker.
- `src/styles/`: una hoja por puerta. Las medidas usan `--u`, un píxel del diseño de 1440 x 900 escalado a la ventana.
- `public/_headers`: CSP y caché. Si agregas un servicio externo, hay que permitirlo aquí.

## Publicar en Cloudflare

En Workers & Pages, conecta este repositorio con:

- Build command: `npm run build`
- Deploy command: `npx wrangler deploy`
- Variable de build `SITE_URL`: el dominio final, por ejemplo `https://ejemplo.com`. Activa la URL canónica y la imagen para compartir.

## Formulario de contacto

1. Crea una cuenta en [Resend](https://resend.com) con el mismo correo que está en `CONTACT_TO` (`wrangler.jsonc`). Sin dominio propio, Resend sólo entrega al correo dueño de la cuenta.
2. Crea una API key con permiso de sólo enviar.
3. En Cloudflare, abre el Worker `joseph-portfolio`, entra a Settings, Variables and Secrets, y agrégala como secreto con el nombre `RESEND_API_KEY`.

Sin la llave, o si Resend falla, el formulario lo dice y ofrece mandar el mismo texto desde el correo de quien escribe. Los mensajes no se guardan. Hay un límite de 5 por minuto por dirección IP.

Para probarlo en local, pon `RESEND_API_KEY=...` en `.dev.vars` (está en `.gitignore`).
