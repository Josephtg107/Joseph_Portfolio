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
  test.skip(isMobile, 'en celular hay apps: ver handheld.spec.ts');
  await page.goto('/');
  for (const [name, id] of [['Vissi', 'vissi'], ['Teracel', 'teracel'], ['Zen Solutions', 'zen'], ['Colegio Royal', 'royal'], ['Hybridge', 'hybridge'], ['IA', 'ia']] as const) {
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
  test.skip(isMobile, 'en celular hay apps: ver handheld.spec.ts');
  await page.goto('/#vissi');
  // La tarjeta de arriba tapa casi todo: se toca la franja visible.
  await page.getByRole('button', { name: 'Sacar tarjeta: Barbería' }).click({ position: { x: 60, y: 15 } });
  await expect(page.locator('[data-pass="barber"]')).toHaveAttribute('data-pos', '0');
  await expect(page.locator('#panel-vissi')).toHaveAttribute('data-color', 'barber');
  const positions = await page.locator('[data-pass]').evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset.pos).sort());
  expect(positions).toEqual(['0', '1', '2', '3', '4', '5', '6']);
});

test('el teléfono abre apps, y atrás y Escape regresan', async ({ page, isMobile }) => {
  test.skip(isMobile, 'en celular hay apps: ver handheld.spec.ts');
  await page.goto('/');
  await open(page, 'Zen Solutions');
  await page.getByRole('button', { name: 'Roll to Go', exact: true }).click();
  await expect(page).toHaveURL(/#zen-roll-to-go$/);
  await expect(door(page, 'zen').getByRole('heading', { name: 'Roll to Go' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Volver al inicio', exact: true }).last()).toBeFocused();
  await page.goBack();
  await expect(page.locator('[data-phone]')).toHaveAttribute('data-app', 'inicio');
  await page.getByRole('button', { name: 'Lemon Plié', exact: true }).click();
  await expect(door(page, 'zen').getByAltText('Lemon Plié', { exact: true })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('[data-phone]')).toHaveAttribute('data-app', 'inicio');
  await page.keyboard.press('Escape');
  await expect(page.locator('[data-doors]')).toHaveAttribute('data-mode', 'home');
  await expect(page.getByRole('button', { name: 'Abrir Zen Solutions' })).toBeFocused();
});

test('un enlace directo abre su proyecto', async ({ page, isMobile }) => {
  test.skip(isMobile, 'en celular hay apps: ver handheld.spec.ts');
  await page.goto('/#royal');
  await expect(door(page, 'royal').getByRole('heading', { name: 'Colegio Royal' })).toBeInViewport();
  await page.goto('/#zen-four-studio');
  await expect(page.locator('[data-phone]')).toHaveAttribute('data-app', 'zen-four-studio');
});

test('cada puerta baja a la misma información que en celular', async ({ page, isMobile }) => {
  test.skip(isMobile, 'en celular hay apps: ver handheld.spec.ts');
  await page.goto('/#royal');
  // La puerta entra subiendo: hasta que llega, buscar el texto movería la página entera.
  await expect.poll(async () => (await door(page, 'royal').boundingBox())?.y).toBe(0);
  const more = door(page, 'royal').getByRole('heading', { name: 'De 600 a 1,200 usuarios' });
  await more.scrollIntoViewIfNeeded();
  await expect(more).toBeInViewport();
  await expect(door(page, 'royal').getByRole('button', { name: 'Cerrar' })).toBeInViewport();
});

test('el formulario se abre encima de la puerta y la deja igual', async ({ page, isMobile }) => {
  test.skip(isMobile, 'en celular: ver handheld.spec.ts');
  await page.goto('/#teracel');
  await door(page, 'teracel').getByRole('link', { name: 'Escríbeme' }).click();
  await expect(page.getByLabel('Tu nombre')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('dialog')).toBeHidden();
  await expect(door(page, 'teracel')).toHaveAttribute('data-open', 'yes');
  await expect(page).toHaveURL(/#teracel$/);
});

test('la puerta de IA enseña a Ted y sus tres logros sin bajar', async ({ page, isMobile }) => {
  test.skip(isMobile, 'en celular hay apps: ver handheld.spec.ts');
  await page.goto('/#ia');
  const rows = door(page, 'ia').locator('.stage').getByRole('listitem');
  await expect(door(page, 'ia').getByRole('img', { name: 'Ted García' })).toBeInViewport();
  await expect(rows).toHaveCount(3);
  for (const [index, who] of ['Una tarjeta lista', 'Un despacho que ya no captura', 'Mi trabajo diario, en automático'].entries())
    await expect(rows.nth(index).getByRole('heading', { name: who })).toBeInViewport({ ratio: 1 });
});

test('al bajar, los bloques de cada puerta tienen aire', async ({ page, isMobile }) => {
  test.skip(isMobile, 'es el acomodo de escritorio');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const id of ['vissi', 'teracel', 'zen', 'royal', 'hybridge', 'ia']) {
    await page.goto(`/#${id}`);
    await expect(door(page, id)).toHaveAttribute('data-open', 'yes');
    const gaps = await door(page, id).locator('.below').evaluate((below) => {
      const boxes = [...below.children].map((el) => el.getBoundingClientRect());
      // Distancia de cada bloque al más cercano que tiene arriba en su misma columna.
      return boxes.flatMap((box) => {
        const above = boxes.filter((b) => b.bottom <= box.top && b.left < box.right && b.right > box.left);
        return above.length ? [box.top - Math.max(...above.map((b) => b.bottom))] : [];
      });
    });
    expect(gaps.length, id).toBeGreaterThan(0);
    expect(Math.min(...gaps), id).toBeGreaterThan(80);
  }
});

test('la señal de bajar sale sola y se va al bajar', async ({ page, isMobile }) => {
  test.skip(isMobile, 'en celular: ver handheld.spec.ts');
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Mis gafetes' })).toBeVisible();
  await open(page, 'Vissi');
  await expect(page.getByRole('button', { name: 'Mis gafetes' })).toBeHidden();
  const cue = door(page, 'vissi').getByRole('button', { name: 'Hay más abajo' });
  await expect(cue).toBeHidden();
  await expect(cue).toBeVisible();
  await cue.click();
  await expect(cue).toBeHidden();
  await expect.poll(() => door(page, 'vissi').locator('.panel').evaluate((el) => el.scrollTop)).toBeGreaterThan(300);
  // Ya bajó aquí: no vuelve a salir.
  await page.keyboard.press('Escape');
  await open(page, 'Vissi');
  await page.waitForTimeout(2300);
  await expect(cue).toBeHidden();
});

test('la señal de voltear dura hasta que se voltea un gafete', async ({ page, isMobile }) => {
  test.skip(isMobile, 'en celular la página ya lo dice');
  await page.goto('/');
  await page.locator('.desktop [data-rail]').scrollIntoViewIfNeeded();
  const cue = page.getByText('Toca un gafete para voltearlo');
  await expect(cue).toBeVisible();
  await page.getByRole('button', { name: 'Voltear gafete: Vissi' }).click();
  await expect(cue).toBeHidden();
});

test.describe('sin JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('todo el contenido se puede leer', async ({ page }) => {
    await page.goto('/');
    for (const text of ['Tarjetas de lealtad que viven', 'de cero a mil clientes', 'Un despacho que ya no captura', 'De 600 a 1,200', 'Mi trabajo diario, en automático', 'La estudio mientras'])
      await expect(page.locator('.handheld').getByText(text).first()).toBeVisible();
  });
});

test('una dirección inexistente responde 404', async ({ page }) => {
  const response = await page.goto('/no-existe');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { name: 'This door doesn’t exist' })).toBeVisible();
  problems = problems.filter((p) => !p.includes('404'));
});

test('llegan los encabezados de seguridad', async ({ request }) => {
  const headers = (await request.get('/')).headers();
  expect(headers['content-security-policy']).toContain("script-src 'self'");
  expect(headers['x-content-type-options']).toBe('nosniff');
});

test('los gafetes se voltean con el teclado', async ({ page, isMobile }) => {
  test.skip(isMobile, 'en celular: ver handheld.spec.ts');
  await page.goto('/');
  const button = page.getByRole('button', { name: 'Voltear gafete: Ted García' });
  await button.focus();
  await page.keyboard.press('Enter');
  await expect(button).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.desktop .badge-ted')).toHaveAttribute('data-flipped', '');
  await page.keyboard.press('Enter');
  await expect(button).toHaveAttribute('aria-pressed', 'false');
});

test('jalar un gafete lo mece sin voltearlo', async ({ page, isMobile }) => {
  test.skip(isMobile, 'jalar es sólo con mouse');
  await page.goto('/');
  const badge = page.locator('.desktop .badge-vissi');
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

test('con movimiento reducido no hay nada escondido ni meciéndose', async ({ page, isMobile }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#teracel');
  await expect(page.locator('html')).not.toHaveAttribute('data-motion');
  if (isMobile) {
    for (const block of await page.locator('[data-page="teracel"] [data-reveal]').all()) await expect(block).toHaveCSS('opacity', '1');
    return;
  }
  await expect(page.locator('.teracel .text')).toHaveCSS('opacity', '1');
  await page.locator('.desktop .badge-ted').scrollIntoViewIfNeeded();
  await expect(page.locator('.desktop .badge-ted')).toHaveCSS('transform', 'none');
});
