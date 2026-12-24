import { checkMessage, type Message } from '../src/data/message';

export interface ContactEnv {
  /** A quién le llega. Resend, sin dominio propio, sólo entrega al correo dueño de la cuenta. */
  CONTACT_TO: string;
  CONTACT_FROM: string;
  /** Secreto del Worker. Sin él, el formulario ofrece mandar el correo a mano. */
  RESEND_API_KEY?: string;
  CONTACT_LIMIT: { limit(options: { key: string }): Promise<{ success: boolean }> };
}

const MAX_BYTES = 20_000;
const TIMEOUT_MS = 8_000;

const reply = (status: number, error?: string) =>
  Response.json(error ? { error } : { ok: true }, {
    status,
    headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' },
  });

export async function sendContact(request: Request, env: ContactEnv): Promise<Response> {
  if (request.method !== 'POST') return reply(405, 'method');
  // Sólo desde este mismo sitio, y JSON: un formulario ajeno no puede mandarlo.
  if (request.headers.get('Origin') !== new URL(request.url).origin) return reply(403, 'origin');
  if (!request.headers.get('Content-Type')?.startsWith('application/json')) return reply(415, 'type');

  const { success } = await env.CONTACT_LIMIT.limit({ key: request.headers.get('CF-Connecting-IP') ?? 'local' });
  if (!success) return reply(429, 'limit');

  if (Number(request.headers.get('Content-Length') ?? 0) > MAX_BYTES) return reply(413, 'size');
  const body = await request.text();
  if (body.length > MAX_BYTES) return reply(413, 'size');

  let data: unknown;
  try {
    data = JSON.parse(body);
  } catch {
    return reply(400, 'json');
  }
  // Campo invisible: una persona no lo llena. Al bot se le contesta que sí.
  if (typeof data === 'object' && data !== null && 'website' in data && data.website) return reply(200);

  const message = checkMessage(data);
  if (!message) return reply(422, 'fields');
  if (!env.RESEND_API_KEY) return reply(503, 'unconfigured');
  return deliver(message, env, env.RESEND_API_KEY);
}

async function deliver({ name, email, text }: Message, env: ContactEnv, key: string): Promise<Response> {
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: env.CONTACT_FROM,
        to: [env.CONTACT_TO],
        reply_to: email,
        subject: `Portafolio: mensaje de ${name}`,
        text: `${text}\n\n${name}\n${email}`,
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (response.ok) return reply(200);
    // Sin datos de quien escribe: sólo qué contestó el proveedor.
    console.error('contacto: Resend contestó', response.status);
  } catch (error) {
    console.error('contacto: no se pudo llamar a Resend', error instanceof Error ? error.name : 'desconocido');
  }
  return reply(502, 'delivery');
}
