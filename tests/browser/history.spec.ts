import { expect, test } from '@playwright/test';

test('history navigation dismisses the mobile menu without covering the destination', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 640 });
  await page.goto('/');
  const menu = page.locator('header details');
  const toggle = menu.locator('summary');
  await expect(menu).toHaveAttribute('data-navigation-ready', 'true');
  await toggle.press('Enter');
  await menu.locator('a[href="#services"]').press('Enter');
  // Let the menu link finish its scheduled focus handoff before reopening.
  await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => resolve())));
  await expect(page.locator('#services')).toBeFocused();
  await toggle.press('Enter');
  await expect(menu).toHaveAttribute('open');
  await menu.locator('a[href="#location"]').focus();
  await page.goBack();
  await expect(page).toHaveURL(/\/$/);
  await expect(menu).not.toHaveAttribute('open');
  await expect(toggle).toBeFocused();
  await toggle.press('Enter');
  await expect(menu).toHaveAttribute('open');
  await page.goForward();
  await expect(page).toHaveURL(/#services$/);
  await expect(menu).not.toHaveAttribute('open');
});
