import { HOME, isLang, type Lang } from '../src/data/lang';

const YEAR = 60 * 60 * 24 * 365;

/** Español si es el primer idioma del navegador; con cualquier otro, inglés. Sin encabezado (buscadores), inglés. */
export function preferredLang(acceptLanguage: string | null): Lang {
  const ranked = (acceptLanguage ?? '')
    .split(',')
    .map((entry) => {
      const [tag = '', ...params] = entry.trim().toLowerCase().split(';');
      const q = params.map((p) => p.trim()).find((p) => p.startsWith('q='));
      return { tag, q: q ? Number(q.slice(2)) || 0 : 1 };
    })
    .filter(({ tag, q }) => tag && tag !== '*' && q > 0)
    .sort((a, b) => b.q - a.q);
  const first = ranked[0]?.tag;
  return first?.split('-')[0] === 'es' ? 'es' : 'en';
}

const chosenLang = (cookies: string | null): Lang | undefined => {
  const value = cookies?.match(/(?:^|;\s*)lang=([^;]*)/)?.[1];
  return isLang(value) ? value : undefined;
};

const redirect = (location: string, cookie?: string) =>
  new Response(null, {
    status: 302,
    headers: { Location: location, 'Cache-Control': 'no-store', ...(cookie && { 'Set-Cookie': cookie }) },
  });

/**
 * Las portadas. Sólo "/" adivina el idioma: quien abre un enlace a /es/ ve
 * español aunque su navegador esté en inglés.
 */
export async function serveHome(request: Request, assets: { fetch(request: Request): Promise<Response> }): Promise<Response> {
  const url = new URL(request.url);
  const asked = url.searchParams.get('lang');
  if (isLang(asked)) {
    url.searchParams.delete('lang');
    return redirect(HOME[asked] + url.search, `lang=${asked}; Path=/; Max-Age=${YEAR}; SameSite=Lax; Secure; HttpOnly`);
  }
  if (url.pathname !== HOME.en) return assets.fetch(request);

  const lang = chosenLang(request.headers.get('Cookie')) ?? preferredLang(request.headers.get('Accept-Language'));
  if (lang !== 'en') return redirect(HOME[lang] + url.search);
  const page = await assets.fetch(request);
  const response = new Response(page.body, page);
  response.headers.append('Vary', 'Accept-Language, Cookie');
  return response;
}
