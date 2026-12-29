import { expect, test } from '@playwright/test';
import { sendContact, type ContactEnv } from '../worker/contact';

/** El Worker, sin red: Resend se sustituye por una función que anota lo que recibe. */
const good = { name: 'Ana\nBcc: x@y.z', email: 'ana@example.com', text: 'Hola' };
const env = (extra: Partial<ContactEnv> = {}): ContactEnv => ({
  CONTACT_TO: 'ted@example.com',
  CONTACT_FROM: 'Portafolio <a@example.com>',
  RESEND_API_KEY: 'prueba',
  CONTACT_LIMIT: { limit: async () => ({ success: true }) },
  ...extra,
});
const post = (body: unknown, headers: Record<string, string> = {}) =>
  new Request('https://sitio.test/api/contacto', {
    method: 'POST',
    headers: { Origin: 'https://sitio.test', 'Content-Type': 'application/json', ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });

const realFetch = globalThis.fetch;
let calls: { url: string; body: Record<string, unknown> }[];
let status: number;
test.beforeEach(({ isMobile }) => {
  test.skip(isMobile, 'no depende de la pantalla');
  calls = [];
  status = 200;
  globalThis.fetch = async (url, init) => {
    calls.push({ url: String(url), body: JSON.parse(String(init?.body)) });
    return new Response('{}', { status });
  };
});
test.afterEach(() => {
  globalThis.fetch = realFetch;
});

test('manda a Ted y deja contestar a quien escribió', async () => {
  expect((await sendContact(post({ ...good, to: 'otro@example.com' }), env())).status).toBe(200);
  expect(calls).toHaveLength(1);
  expect(calls[0]!.body).toMatchObject({ to: ['ted@example.com'], reply_to: 'ana@example.com', subject: 'Portafolio: mensaje de Ana Bcc: x@y.z' });
});

test('rechaza lo que no debe pasar, sin mandar nada', async () => {
  const cases: [Request, ContactEnv, number][] = [
    [new Request('https://sitio.test/api/contacto'), env(), 405],
    [post(good, { Origin: 'https://otro.test' }), env(), 403],
    [post(good, { 'Content-Type': 'text/plain' }), env(), 415],
    [post(good), env({ CONTACT_LIMIT: { limit: async () => ({ success: false }) } }), 429],
    [post('x'.repeat(20_001)), env(), 413],
    [post('{'), env(), 400],
    [post({ ...good, email: 'no-es-correo' }), env(), 422],
    [post({ ...good, text: 'x'.repeat(4001) }), env(), 422],
    [post(good), env({ RESEND_API_KEY: undefined }), 503],
    // Al bot se le dice que sí, pero no sale nada.
    [post({ ...good, website: 'spam' }), env(), 200],
  ];
  for (const [request, settings, expected] of cases) expect((await sendContact(request, settings)).status).toBe(expected);
  expect(calls).toEqual([]);
});

test('si el proveedor falla no dice que se mandó', async () => {
  status = 500;
  expect((await sendContact(post(good), env())).status).toBe(502);
});
