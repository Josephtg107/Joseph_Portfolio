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

test('cada puerta abre, sin desbordar ni romper imágenes', async ({ page }) => {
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

test('el Wallet saca la tarjeta elegida', async ({ page }) => {
  await page.goto('/#vissi');
  // La tarjeta de arriba tapa casi todo: se toca la franja visible.
  await page.getByRole('button', { name: 'Sacar tarjeta: Barbería' }).click({ position: { x: 60, y: 15 } });
  await expect(page.locator('[data-pass="barber"]')).toHaveAttribute('data-pos', '0');
  await expect(page.locator('#panel-vissi')).toHaveAttribute('data-color', 'barber');
  const positions = await page.locator('[data-pass]').evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset.pos).sort());
  expect(positions).toEqual(['0', '1', '2', '3', '4', '5', '6']);
});

test('el teléfono abre apps, y atrás y Escape regresan', async ({ page }) => {
  await page.goto('/');
  await open(page, 'Zen Solutions');
  await page.getByRole('button', { name: 'Royal' }).click();
  await expect(page).toHaveURL(/#royal$/);
  await expect(page.getByRole('heading', { name: 'Colegio Royal' })).toBeVisible();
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
  await expect(door(page, 'zen')).toHaveAttribute('data-open', 'yes');
  await expect(page.getByAltText('Pantalla de inicio de KeepUp!')).toBeVisible();
});

test('la demo de IA termina donde dice', async ({ page }) => {
  await page.goto('/#ia');
  await page.getByRole('button', { name: 'Una duda que no está en la guía' }).click();
  await expect(page.locator('[data-result-out]')).toHaveText('Va en camino…');
  await expect(page.locator('[data-result-out]')).toContainText('Contestó Gemini', { timeout: 8000 });
  await page.getByRole('button', { name: 'Un texto enorme' }).click();
  await expect(page.locator('[data-result-out]')).toHaveText('No pasó de la entrada.');
});

test('con movimiento reducido la demo contesta sin esperar', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#ia');
  await page.getByRole('button', { name: 'Una duda que no está en la guía' }).click();
  await expect(page.locator('[data-result-out]')).toContainText('Contestó Gemini', { timeout: 300 });
});

test.describe('sin JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('todo el contenido se puede leer', async ({ page }) => {
    await page.goto('/');
    for (const text of ['Tarjetas de lealtad', 'Llevé esta compañía', 'Cinco años como', 'Una app de hábitos', 'Así construí el soporte'])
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
