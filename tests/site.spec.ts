import { expect, test, type Page } from '@playwright/test';

const open = (page: Page, name: string) => page.getByRole('button', { name: `Abrir ${name}`, exact: true }).click();
const door = (page: Page, id: string) => page.locator(`[data-door="${id}"]`);

let problems: string[];
test.beforeEach(({ page }) => {
  problems = [];
  // Incluye las violaciones de la CSP, que Chromium reporta como errores de consola.
  page.on('console', (m) => m.type() === 'error' && problems.push(m.text()));
  page.on('pageerror', (e) => problems.push(e.message));
});
test.afterEach(() => expect(problems).toEqual([]));

test('cada puerta abre, sin desbordar ni romper imágenes', async ({ page, isMobile }) => {
  test.skip(isMobile, 'en celular avanza con el scroll');
  await page.goto('/');
  for (const [name, id] of [['Vissi', 'vissi'], ['Teracel', 'teracel'], ['Zen Solutions', 'zen'], ['IA', 'ia']] as const) {
    await open(page, name);
    await expect(door(page, id)).toHaveAttribute('data-open', 'yes');
    await expect(page).toHaveURL(new RegExp(`#${id}$`));
    await expect(door(page, id).getByRole('heading', { level: 2 }).first()).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
    await door(page, id).getByRole('button', { name: 'Cerrar' }).click();
    await expect(page.locator('[data-doors]')).toHaveAttribute('data-mode', 'home');
  }
  const broken = await page.evaluate(async () => {
    const images = [...document.images];
    for (const img of images) img.loading = 'eager';
    await Promise.all(images.map((img) => img.decode().catch(() => null)));
    return images.filter((img) => !img.naturalWidth).map((img) => img.src);
  });
  expect(broken).toEqual([]);
});

test('el Wallet saca la tarjeta elegida', async ({ page, isMobile }) => {
  test.skip(isMobile, 'en celular avanza con el scroll');
  await page.goto('/#vissi');
  // La tarjeta de arriba tapa casi todo: se toca la franja visible.
  await page.getByRole('button', { name: 'Sacar tarjeta: Barbería' }).click({ position: { x: 60, y: 15 } });
  await expect(page.locator('[data-pass="barber"]')).toHaveAttribute('data-pos', '0');
  await expect(page.locator('#panel-vissi')).toHaveAttribute('data-color', 'barber');
  const positions = await page.locator('[data-pass]').evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset.pos).sort());
  expect(positions).toEqual(['0', '1', '2', '3', '4', '5', '6']);
});

test('el teléfono abre apps, y atrás y Escape regresan', async ({ page, isMobile }) => {
  test.skip(isMobile, 'en celular avanza con el scroll');
  await page.goto('/');
  await open(page, 'Zen Solutions');
  await page.getByRole('button', { name: 'Royal', exact: true }).click();
  await expect(page).toHaveURL(/#royal$/);
  await expect(door(page, 'zen').getByRole('heading', { name: 'Colegio Royal' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Volver al inicio', exact: true }).last()).toBeFocused();
  await page.goBack();
  await expect(page.locator('[data-phone]')).toHaveAttribute('data-app', 'inicio');
  await page.getByRole('button', { name: 'KeepUp!' }).click();
  await expect(page.getByAltText('Pantalla de inicio de KeepUp!')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('[data-phone]')).toHaveAttribute('data-app', 'inicio');
  await page.keyboard.press('Escape');
  await expect(page.locator('[data-doors]')).toHaveAttribute('data-mode', 'home');
  await expect(page.getByRole('button', { name: 'Abrir Zen Solutions' })).toBeFocused();
});

test('un enlace directo abre su proyecto', async ({ page }) => {
  await page.goto('/#keepup');
  await expect(page.locator('[data-phone]')).toHaveAttribute('data-app', 'keepup');
  await expect(page.locator('[data-phone]')).toBeInViewport();
  await expect(page.getByAltText('Pantalla de inicio de KeepUp!')).toBeVisible();
});

test('la demo de IA termina donde dice', async ({ page, isMobile }) => {
  test.skip(isMobile, 'en celular avanza con el scroll');
  await page.goto('/#ia');
  await page.getByRole('button', { name: 'Una duda que no está en la guía' }).click();
  await expect(page.locator('[data-result-out]')).toHaveText('Va en camino…');
  await expect(page.locator('[data-result-out]')).toContainText('Contestó Gemini', { timeout: 8000 });
  await page.getByRole('button', { name: 'Un texto enorme' }).click();
  await expect(page.locator('[data-result-out]')).toHaveText('No pasó de la entrada.');
});

test('con movimiento reducido la demo contesta sin esperar', async ({ page, isMobile }) => {
  test.skip(isMobile, 'en celular avanza con el scroll');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#ia');
  await page.getByRole('button', { name: 'Una duda que no está en la guía' }).click();
  await expect(page.locator('[data-result-out]')).toContainText('Contestó Gemini', { timeout: 300 });
});

test.describe('sin JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('todo el contenido se puede leer', async ({ page }) => {
    await page.goto('/');
    for (const text of ['Tarjetas de lealtad que viven', 'Llevé esta compañía', 'Cinco años como', 'Una app de hábitos', 'Así construí el soporte', 'un bot de WhatsApp para los papás'])
      await expect(page.getByText(text)).toBeVisible();
  });
});

test('una dirección inexistente responde 404', async ({ page }) => {
  const response = await page.goto('/no-existe');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { name: 'Esta puerta no existe' })).toBeVisible();
  problems = problems.filter((p) => !p.includes('404'));
});

test('llegan los encabezados de seguridad', async ({ request }) => {
  const headers = (await request.get('/')).headers();
  expect(headers['content-security-policy']).toContain("script-src 'self'");
  expect(headers['x-content-type-options']).toBe('nosniff');
});

test('los gafetes se voltean con el teclado', async ({ page, isMobile }) => {
  test.skip(isMobile, 'en celular se voltean con el scroll');
  await page.goto('/');
  const button = page.getByRole('button', { name: 'Voltear gafete: Ted García' });
  await button.focus();
  await page.keyboard.press('Enter');
  await expect(button).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.badge-ted')).toHaveAttribute('data-flipped', '');
  await page.keyboard.press('Enter');
  await expect(button).toHaveAttribute('aria-pressed', 'false');
});

test('jalar un gafete lo mece sin voltearlo', async ({ page, isMobile }) => {
  test.skip(isMobile, 'jalar es sólo con mouse');
  await page.goto('/');
  const badge = page.locator('.badge-vissi');
  await badge.scrollIntoViewIfNeeded();
  const box = (await badge.locator('.card').boundingBox())!;
  const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x - 150, y, { steps: 8 });
  const angle = () => badge.evaluate((el) => parseFloat((el as HTMLElement).style.transform.slice(7)) || 0);
  await expect.poll(angle).toBeGreaterThan(8);
  await page.mouse.up();
  await expect(badge).not.toHaveAttribute('data-flipped');
  await expect.poll(angle).toBeLessThan(0);
});

test('con movimiento reducido no hay nada escondido ni meciéndose', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#teracel');
  await expect(page.locator('html')).not.toHaveAttribute('data-motion');
  await expect(page.locator('.teracel .text')).toHaveCSS('opacity', '1');
  await page.locator('.badge-ted').scrollIntoViewIfNeeded();
  await expect(page.locator('.badge-ted')).toHaveCSS('transform', 'none');
});

test.describe('recorrido con scroll en celular', () => {
  test.skip(({ isMobile }) => !isMobile, 'en escritorio hay puertas');

  /** Pone un tramo en cierta parte de su recorrido, de 0 a 1. */
  const scrub = (page: Page, track: string, at: number) =>
    page.locator(track).evaluate((el, f) => {
      const box = el.getBoundingClientRect();
      scrollTo(0, scrollY + box.top + (box.height - innerHeight) * f);
    }, at);

  test('todo está abierto, sin puertas ni desborde', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.cover:visible, .close:visible')).toHaveCount(0);
    for (const id of ['vissi', 'teracel', 'zen', 'ia']) await expect(page.locator(`#panel-${id}`)).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
  });

  test('las tarjetas, las apps y los mensajes avanzan y regresan', async ({ page }) => {
    await page.goto('/');
    for (const [at, id] of [[0.05, 'cafe'], [0.5, 'unas'], [0.98, 'ted'], [0.05, 'cafe']] as const) {
      await scrub(page, '[data-wallet]', at);
      await expect(page.locator(`[data-pass="${id}"]`)).toHaveAttribute('data-pos', '0');
    }
    for (const [at, app] of [[0.1, 'inicio'], [0.4, 'zen'], [0.6, 'royal'], [0.9, 'keepup'], [0.1, 'inicio']] as const) {
      await scrub(page, '[data-door="zen"]', at);
      await expect(page.locator('[data-phone]')).toHaveAttribute('data-app', app);
    }
    await scrub(page, '[data-trial]', 0.3);
    await expect(page.locator('[data-result-out]')).toContainText('Contestó Gemini', { timeout: 8000 });
    await scrub(page, '[data-trial]', 0.95);
    await expect(page.locator('[data-result-out]')).toHaveText('No pasó de la entrada.');
  });

  test('cada gafete llega al centro y se voltea', async ({ page }) => {
    await page.goto('/');
    for (const [i, id] of ['royal', 'zen', 'ted', 'vissi', 'teracel'].entries()) {
      await scrub(page, '[data-hang]', (i + 0.5) / 5);
      const badge = page.locator(`.badge-${id}`);
      await expect(badge).toHaveAttribute('data-flipped', '');
      await expect(page.locator('[data-flipped]')).toHaveCount(1);
      const strap = (await badge.locator('.strap').boundingBox())!;
      expect(Math.abs(strap.x + strap.width / 2 - 195)).toBeLessThan(60);
    }
  });

  test('tocar una tarjeta o una app lleva a ella', async ({ page }) => {
    await page.goto('/');
    await scrub(page, '[data-wallet]', 0.05);
    await page.getByRole('button', { name: 'Sacar tarjeta: Barbería' }).tap({ position: { x: 60, y: 15 } });
    await expect(page.locator('[data-pass="barber"]')).toHaveAttribute('data-pos', '0');
    await scrub(page, '[data-door="zen"]', 0.05);
    await page.getByRole('button', { name: 'KeepUp!' }).tap();
    await expect(page.locator('[data-phone]')).toHaveAttribute('data-app', 'keepup');
  });

  test('con el teléfono acostado siguen las puertas', async ({ page }) => {
    await page.setViewportSize({ width: 844, height: 390 });
    await page.goto('/');
    await open(page, 'Zen Solutions');
    await expect(door(page, 'zen')).toHaveAttribute('data-open', 'yes');
    await page.getByRole('button', { name: 'KeepUp!' }).tap();
    await expect(page.locator('[data-phone]')).toHaveAttribute('data-app', 'keepup');
  });
});
