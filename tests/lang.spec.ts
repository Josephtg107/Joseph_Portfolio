import { expect, test } from '@playwright/test';
import { preferredLang } from '../worker/lang';

/** Nombres propios y lo que se dice en español a propósito. */
const NAMES = /García|Plié|Altán|Colegio|Español|café/g;
const SPANISH = /[áéíóúñ¿¡]|\b(el|los|las|del|para|con|una|que|desde|en|por|sin|abrir|cerrar)\b/i;

test('el idioma del navegador decide, y lo demás es inglés', () => {
  for (const [header, lang] of [
    ['es-MX,es;q=0.9,en;q=0.8', 'es'],
    ['es', 'es'],
    ['en;q=0.5, es-419;q=0.9', 'es'],
    ['en-US,en;q=0.9,es;q=0.8', 'en'],
    ['pt-BR,pt;q=0.9', 'en'],
    ['et-EE', 'en'],
    ['*', 'en'],
    ['', 'en'],
    [null, 'en'],
  ] as const)
    expect(preferredLang(header), String(header)).toBe(lang);
});

test('con el navegador en español entra a /es/ y conserva el proyecto', async ({ page }) => {
  await page.goto('/#teracel');
  await expect(page).toHaveURL(/\/es\/#teracel$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'es-MX');
});

test.describe('en inglés', () => {
  test.use({ locale: 'en-US' });

  test('no queda nada en español', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    const texts = await page.evaluate(() => {
      const found: string[] = [document.title, document.querySelector<HTMLMetaElement>('meta[name="description"]')!.content];
      const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      while (walk.nextNode()) if (!walk.currentNode.parentElement!.closest('script')) found.push(walk.currentNode.textContent!);
      for (const el of document.querySelectorAll('*'))
        for (const name of ['alt', 'aria-label', 'data-result', 'data-why', 'title']) found.push(el.getAttribute(name) ?? '');
      return found.map((text) => text.trim()).filter(Boolean);
    });
    expect(texts.length).toBeGreaterThan(200);
    expect(texts.filter((text) => SPANISH.test(text.replace(NAMES, '')))).toEqual([]);
  });

  test('el enlace cambia a español, lo recuerda y regresa', async ({ page, baseURL }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'Español' }).first().click();
    await expect(page).toHaveURL(/\/es\/$/);
    await page.goto('/');
    await expect(page).toHaveURL(/\/es\/$/);
    await page.getByRole('link', { name: 'English' }).first().click();
    await expect(page).toHaveURL(`${baseURL}/`);
  });

  test('un enlace a /es/ respeta el español', async ({ page }) => {
    await page.goto('/es/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'es-MX');
  });

  test('el formulario contesta en inglés', async ({ page }) => {
    await page.route('**/api/contacto', (route) => route.fulfill({ status: 429, json: { error: 'limit' } }));
    await page.goto('/#contacto');
    await page.getByRole('button', { name: 'Send', exact: true }).click();
    await expect(page.getByRole('alert')).toContainText('Check your name');
    await page.getByLabel('Your name').fill('Ana');
    await page.getByLabel('Your email').fill('ana@example.com');
    await page.getByLabel('Message').fill('Hi');
    await page.getByRole('button', { name: 'Send', exact: true }).click();
    await expect(page.getByRole('alert')).toContainText('several messages in a row');
    await expect(page.getByRole('button', { name: 'Send', exact: true })).toBeEnabled();
  });

  test('la demo de IA contesta en inglés', async ({ page, isMobile }) => {
    test.skip(isMobile, 'la demo es de escritorio');
    await page.goto('/#ia');
    await page.getByRole('button', { name: 'A question the guide doesn’t cover' }).click();
    await expect(page.locator('[data-result-out]')).toHaveText('On its way…');
    await expect(page.locator('[data-result-out]')).toContainText('Gemini answered', { timeout: 8000 });
  });

  for (const [width, height] of [[360, 640], [375, 553], [626, 890], [844, 390], [1180, 820]] as const)
    test(`cabe en ${width} x ${height}`, async ({ page, isMobile }) => {
      test.skip(!isMobile, 'en escritorio hay puertas');
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.setViewportSize({ width, height });
      await page.goto('/');
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
      const wide = await page.locator('[data-page]').evaluateAll((els) => els.filter((el) => el.scrollWidth > el.clientWidth).map((el) => (el as HTMLElement).dataset.page));
      expect(wide).toEqual([]);
      const lang = (await page.locator('.top .lang').boundingBox())!;
      const tile = (await page.locator('[data-tile]').first().boundingBox())!;
      // Acostado, el enlace va a la derecha de "Ted"; parado, debajo del nombre.
      const [ted, garcia] = (await Promise.all((await page.locator('.top h1 span').all()).map((word) => word.evaluate((el) => {
        const range = document.createRange();
        range.selectNodeContents(el);
        const { bottom, top, right } = range.getBoundingClientRect();
        return { bottom, top, right };
      })))) as [DOMRect, DOMRect];
      if (width > height) {
        expect(lang.x).toBeGreaterThan(ted.right);
        expect(lang.y + lang.height).toBeLessThanOrEqual(garcia.top + 12);
      } else expect(lang.y).toBeGreaterThanOrEqual(garcia.bottom - 12);
      if (width < height) expect(lang.y + lang.height).toBeLessThanOrEqual(tile.y);
    });
});
