import { sendContact, type ContactEnv } from './contact';

interface Env extends ContactEnv {
  ASSETS: { fetch(request: Request): Promise<Response> };
}

/** El sitio es estático; este Worker sólo atiende el formulario de contacto. */
export default {
  fetch(request: Request, env: Env): Promise<Response> {
    if (new URL(request.url).pathname === '/api/contacto') return sendContact(request, env);
    return env.ASSETS.fetch(request);
  },
};
