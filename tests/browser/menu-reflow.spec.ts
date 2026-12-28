import { expect, test } from '@playwright/test';

for (const [width, height, fontSize] of [[667, 300, 32], [568, 250, 24], [320, 320, 32]]) {
  test(`enlarged menu text keeps Contact reachable at ${width}×${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await page.evaluate(size => { document.documentElement.style.fontSize = `${size}px`; }, fontSize);
    await page.locator('header summary').click();
    const menu = page.getByRole('navigation', { name: 'Primary mobile' });
    await menu.evaluate(node => { node.scrollTop = node.scrollHeight; });
    const contact = menu.getByRole('link', { name: 'Contact' });
    // A locator click would auto-scroll and mask clipping at the bottom of the menu.
    const point = await contact.evaluate(link => {
      const rect = link.getBoundingClientRect();
      const x = rect.left + rect.width / 2;
      const y = rect.top + rect.height / 2;
      return { x, y, reachable: link.contains(document.elementFromPoint(x, y)) };
    });
    expect(point.reachable).toBe(true);
    await page.mouse.click(point.x, point.y);
    await expect(page).toHaveURL(/#appointment$/);
    await expect(menu).toBeHidden();
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}

test('tablet navigation reflows at twice the default text size', async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 600 });
  await page.goto('/');
  await page.evaluate(() => { document.documentElement.style.fontSize = '32px'; });
  const directions = page.getByRole('navigation', { name: 'Primary', exact: true }).getByRole('link', { name: 'Get Directions' });
  await expect(directions).toBeInViewport({ ratio: 1 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(768);
});
