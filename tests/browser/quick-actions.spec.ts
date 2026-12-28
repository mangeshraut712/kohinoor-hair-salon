import { expect, test } from '@playwright/test';

for (const name of ['Directions', 'Call']) {
  test(`quick action ${name} keeps its destination when the dock disappears`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 700 });
    await page.goto('/');
    await expect(page.locator('[data-navigation-ready]')).toBeAttached();
    const action = page.getByRole('navigation', { name: 'Quick actions' }).getByRole('link', { name });
    const href = await action.getAttribute('href');
    const target = page.locator('#top a').filter({ hasText: name });
    await expect(target).toHaveAttribute('href', href!);
    await page.keyboard.press('Tab');
    await action.focus();
    await page.setViewportSize({ width: 1024, height: 700 });
    await expect(target).toBeFocused({ timeout: 2000 });
    await expect(target).toBeInViewport();
  });
}

test('leaving the quick actions before resizing preserves the new focus', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 700 });
  await page.goto('/');
  await expect(page.locator('[data-navigation-ready]')).toBeAttached();
  await page.getByRole('navigation', { name: 'Quick actions' }).getByRole('link', { name: 'Call' }).focus();
  const footerLink = page.locator('footer a').first();
  await footerLink.focus();
  await page.setViewportSize({ width: 1024, height: 700 });
  await expect(page.getByRole('navigation', { name: 'Primary', exact: true })).toBeVisible();
  await expect(footerLink).toBeFocused();
});
