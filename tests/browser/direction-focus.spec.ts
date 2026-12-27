import { expect, test } from '@playwright/test';

for (const width of [390, 1440]) {
  test(`filled directions links have a visible keyboard outline at ${width}px`, async ({ page, browserName }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/');
    const tab = browserName === 'webkit' && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab';
    const links = page.getByRole('link', { name: 'Get Directions', exact: true });
    await expect(links).toHaveCount(width === 390 ? 1 : 2);
    for (const link of await links.all()) {
      for (let step = 0; step < 12 && !(await link.evaluate(el => el === document.activeElement)); step++) {
        await page.keyboard.press(tab);
      }
      await expect(link).toBeFocused();
      const ring = await link.evaluate(el => {
        const style = getComputedStyle(el);
        return {
          outline: style.outlineColor,
          fill: style.backgroundColor,
          text: style.color,
          width: parseFloat(style.outlineWidth),
        };
      });
      expect(ring.width).toBeGreaterThanOrEqual(2);
      expect(ring.outline).not.toBe(ring.fill);
      expect(ring.outline).toBe(ring.text);
    }
  });
}
