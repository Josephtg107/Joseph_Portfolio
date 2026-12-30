import { expect, test, type Page } from '@playwright/test';

const ORDER = ['vissi', 'teracel', 'zen', 'royal', 'hybridge', 'ia', 'gafetes'] as const;
const app = (page: Page, id: string) => page.locator(`[data-page="${id}"]`);
const tile = (page: Page, name: string) => page.locator('[data-tile]', { hasText: name });
const overflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

let problems: string[];
test.beforeEach(({ page, isMobile }) => {
  test.skip(!isMobile, 'en escritorio hay puertas');
  problems = [];
  page.on('console', (m) => m.type() === 'error' && problems.push(m.text()));
  page.on('pageerror', (e) => problems.push(e.message));
});
test.afterEach(() => expect(problems ?? []).toEqual([]));

for (const [name, width, height] of [
  ['iPhone SE', 375, 553],
  ['iPhone Pro Max', 440, 956],
  ['iPhone Duo cerrado', 466, 678],
  ['iPhone Duo abierto', 626, 890],
  ['iPhone Duo abierto, acostado', 890, 626],
  ['iPad mini', 744, 1133],
  ['iPad Air acostado', 1180, 820],
  ['iPad Pro', 1024, 1366],
] as const)
  test(`cabe completo en ${name}`, async ({ page }) => {
    // Sin animaciones: se mide dónde quedan, no por dónde pasan.
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1, name: 'Ted García' })).toBeVisible();
    await expect(page.locator('.desktop')).toBeHidden();
    const dock = (await page.locator('.dock').boundingBox())!;
    for (const box of await Promise.all((await page.locator('[data-tile]').all()).map((t) => t.boundingBox()))) {
      expect(box!.x).toBeGreaterThanOrEqual(0);
      expect(box!.x + box!.width).toBeLessThanOrEqual(width);
      expect(box!.y + box!.height).toBeLessThanOrEqual(height - 70);
    }
    expect(dock.x + dock.width).toBeLessThanOrEqual(width);
    expect(await overflow(page)).toBe(0);
    for (const id of ORDER) {
      const extra = await app(page, id).evaluate((el) => el.scrollWidth - el.clientWidth);
      expect(extra, id).toBeLessThanOrEqual(0);
    }
  });

test('abrir, deslizar y regresar', async ({ page }) => {
  await page.goto('/');
  await tile(page, 'Teracel').tap();
  await expect(page).toHaveURL(/#teracel$/);
  await expect(app(page, 'teracel')).toBeInViewport({ ratio: 0.99 });
  await expect(app(page, 'teracel')).toBeFocused();
  await expect(page.locator('[data-home]')).toHaveAttribute('inert', '');

  await page.locator('[data-rail-apps]').evaluate((rail) => rail.scrollTo({ left: rail.clientWidth * 3 }));
  await expect(page).toHaveURL(/#royal$/);
  await expect(page.locator('[aria-current]')).toHaveAttribute('aria-label', 'Royal');

  await page.getByRole('button', { name: 'IA', exact: true }).last().tap();
  await expect(page).toHaveURL(/#ia$/);
  // Deslizar no suma pasos: un solo regreso cierra.
  await page.goBack();
  await expect(page.locator('[data-apps]')).toBeHidden();
  await expect(page.locator('[data-home]')).not.toHaveAttribute('inert');
});

test('un enlace directo abre su app, y la casa la cierra', async ({ page }) => {
  await page.goto('/#zen-roll-to-go');
  await expect(app(page, 'zen')).toBeInViewport({ ratio: 0.99 });
  await page.getByRole('button', { name: 'Volver al inicio' }).tap();
  await expect(page.locator('[data-apps]')).toBeHidden();
  await expect(tile(page, 'Zen Solutions')).toBeFocused();
  await expect(page).toHaveURL(/\/$/);
});

test('la señal de bajar sale en un proyecto y se va al bajar', async ({ page }) => {
  await page.goto('/');
  const cue = page.locator('[data-apps]').getByRole('button', { name: 'Hay más abajo' });
  await page.waitForTimeout(2300);
  await expect(cue).toBeHidden();
  await tile(page, 'Vissi').tap();
  await expect(cue).toBeVisible();
  await cue.tap();
  await expect(cue).toBeHidden();
  await expect.poll(() => app(page, 'vissi').evaluate((el) => el.scrollTop)).toBeGreaterThan(200);
});

test('los gafetes se abren desde su botón y se voltean', async ({ page }) => {
  await page.goto('/');
  await tile(page, 'Gafetes').tap();
  await expect(page).toHaveURL(/#gafetes$/);
  const badge = app(page, 'gafetes').locator('.badge-hybridge');
  await badge.getByRole('button').tap();
  await expect(badge).toHaveAttribute('data-flipped', '');
  await expect(badge.getByRole('heading', { name: 'Hybridge' })).toBeInViewport();
});

test('al girar se queda en la misma app', async ({ page }) => {
  await page.goto('/#royal');
  await expect(app(page, 'royal')).toBeInViewport({ ratio: 0.99 });
  await page.setViewportSize({ width: 844, height: 390 });
  await expect(app(page, 'royal')).toBeInViewport({ ratio: 0.99 });
  await expect(page).toHaveURL(/#royal$/);
});

test('cada app trae imágenes que cargan y sólo las que toca llevan redes', async ({ page }) => {
  await page.goto('/#vissi');
  const broken = await page.locator('.handheld').evaluate(async (root) => {
    const images = [...root.querySelectorAll('img')];
    for (const img of images) img.loading = 'eager';
    await Promise.all(images.map((img) => img.decode().catch(() => null)));
    return images.filter((img) => !img.naturalWidth).map((img) => img.src);
  });
  expect(broken).toEqual([]);
  for (const id of ORDER)
    await expect(app(page, id).locator('a[href*="linktr.ee"]')).toHaveCount(['vissi', 'teracel', 'zen', 'royal'].includes(id) ? 1 : 0);
});

test.describe('formulario', () => {
  const fill = async (page: Page) => {
    await page.getByRole('link', { name: 'Escríbeme' }).first().tap();
    await expect(page).toHaveURL(/#contacto$/);
    await page.getByLabel('Tu nombre').fill('Ana');
    await page.getByLabel('Tu correo').fill('ana@example.com');
    await page.getByLabel('Mensaje').fill('Hola, tengo un proyecto.');
  };

  test('manda el mensaje y lo confirma', async ({ page }) => {
    let sent: unknown;
    await page.route('**/api/contacto', (route) => {
      sent = route.request().postDataJSON();
      return route.fulfill({ json: { ok: true } });
    });
    await page.goto('/');
    await fill(page);
    await page.getByRole('button', { name: 'Mandar' }).tap();
    await expect(page.getByText('tu mensaje ya salió')).toContainText('ana@example.com');
    expect(sent).toEqual({ name: 'Ana', email: 'ana@example.com', text: 'Hola, tengo un proyecto.', website: '' });
    await page.goBack();
    await expect(page.locator('dialog')).toBeHidden();
  });

  test('si falla no pierde el texto y ofrece el correo', async ({ page }) => {
    await page.route('**/api/contacto', (route) => route.fulfill({ status: 503, json: { error: 'unconfigured' } }));
    await page.goto('/');
    await fill(page);
    await page.getByRole('button', { name: 'Mandar' }).tap();
    await expect(page.getByRole('alert')).toContainText('No se pudo mandar');
    await expect(page.getByLabel('Mensaje')).toHaveValue('Hola, tengo un proyecto.');
    const href = await page.getByRole('link', { name: 'Mandarlo desde mi correo' }).getAttribute('href');
    expect(decodeURIComponent(href!)).toContain('Hola, tengo un proyecto.');
    problems = problems.filter((p) => !p.includes('503'));
  });

  test('avisa si falta algo, y se cierra desde un proyecto sin perderlo', async ({ page }) => {
    await page.goto('/#royal');
    await app(page, 'royal').getByRole('link', { name: 'Escríbeme' }).tap();
    await page.getByRole('button', { name: 'Mandar' }).tap();
    await expect(page.getByRole('alert')).toContainText('Revisa tu nombre');
    await page.getByRole('button', { name: 'Cerrar' }).last().tap();
    await expect(page.locator('dialog')).toBeHidden();
    await expect(app(page, 'royal')).toBeInViewport({ ratio: 0.99 });
  });
});
