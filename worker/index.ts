import { HOME } from '../src/data/lang';
import { sendContact, type ContactEnv } from './contact';
import { serveHome } from './lang';

interface Env extends ContactEnv {
  ASSETS: { fetch(request: Request): Promise<Response> };
}

/** El sitio es estático; este Worker atiende el formulario y elige el idioma de la portada. */
export default {
  fetch(request: Request, env: Env): Promise<Response> {
    const { pathname } = new URL(request.url);
    if (pathname === '/api/contacto') return sendContact(request, env);
    if (Object.values(HOME).includes(pathname)) return serveHome(request, env.ASSETS);
    return env.ASSETS.fetch(request);
  },
};
