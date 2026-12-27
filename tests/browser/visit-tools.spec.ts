import { expect, test } from '@playwright/test';

test('opening status follows Pune hours even on a device set to New York', async ({ browser }) => {
  const context = await browser.newContext({ timezoneId: 'America/New_York' });
  try {
    const page = await context.newPage();
    for (const [instant, expected] of [
      ['2026-11-23T06:30:00Z', 'Closed now'], // Monday in Pune
      ['2026-11-24T01:59:00Z', 'Closed now'],
      ['2026-11-24T02:00:00Z', 'Open now'],
      ['2026-11-24T16:30:00Z', 'Closed now'],
    ]) {
      await page.clock.setFixedTime(new Date(instant));
      await page.goto('/');
      await expect(page.getByText(expected + ' · Pune time', { exact: true })).toBeVisible();
    }
  } finally {
    await context.close();
  }
});

test('sharing sends the verified shop pin to the device share sheet', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'share', { value: async (data: ShareData) => {
      document.documentElement.dataset.sharedPin = data.url;
    } });
  });
  await page.goto('/');
  await page.getByRole('button', { name: 'Share the shop location' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-shared-pin', 'https://maps.app.goo.gl/141XQMZtooLVQQN29?g_st=ic');
});

test('cancelling a retry clears the previous directions sharing error', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => {
    let attempts = 0;
    Object.defineProperty(navigator, 'share', { value: async () => {
      attempts += 1;
      throw new DOMException('Share unavailable', attempts === 1 ? 'NotAllowedError' : 'AbortError');
    } });
  });
  await page.goto('/');
  const share = page.getByRole('button', { name: 'Share the shop location' });
  const status = page.locator('#location').getByRole('status');
  await share.click();
  await expect(status).toContainText('Open Google Maps');
  await share.click();
  await expect(status).toBeEmpty();
  await expect(share).toBeEnabled();
});

test('a share rejection from another window is silent only for cancellation', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => {
    const frame = document.createElement('iframe');
    frame.hidden = true;
    document.body.append(frame);
    const other = frame.contentWindow as Window & typeof globalThis;
    const denied = new other.DOMException('Share unavailable', 'NotAllowedError');
    const cancelled = new other.DOMException('Cancelled', 'AbortError');
    frame.remove();
    let attempts = 0;
    Object.defineProperty(navigator, 'share', { value: async () => {
      throw attempts++ === 0 ? denied : cancelled;
    } });
  });
  const share = page.getByRole('button', { name: 'Share the shop location' });
  const status = page.locator('#location').getByRole('status');
  await share.click();
  await expect(status).toContainText('Open Google Maps');
  await share.click();
  await expect(share).toBeEnabled();
  await expect(status).toBeEmpty();
});

test('a pending clipboard write cannot be overtaken by another share attempt', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'share', { value: undefined });
    let copies = 0;
    Object.defineProperty(navigator, 'clipboard', { value: {
      writeText: () => new Promise<void>(resolve => {
        copies += 1;
        document.documentElement.dataset.copies = String(copies);
        window.addEventListener('finish-copy', () => resolve(), { once: true });
      }),
    } });
  });
  await page.goto('/');
  const share = page.getByRole('button', { name: 'Share the shop location' });
  await share.press('Enter');
  await expect(page.locator('html')).toHaveAttribute('data-copies', '1');
  await page.keyboard.press('Enter');
  await expect(page.locator('html')).toHaveAttribute('data-copies', '1');
  await expect(share).toBeDisabled();
  await expect(share).toBeFocused();
  await page.evaluate(() => window.dispatchEvent(new Event('finish-copy')));
  await expect(page.locator('#location').getByRole('status')).toHaveText('Google Maps link copied.');
  await expect(share).toBeEnabled();
});

test('an aborted clipboard write offers directions and lets the reader retry', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'share', { value: undefined });
    let attempts = 0;
    Object.defineProperty(navigator, 'clipboard', { value: {
      writeText: async (url: string) => {
        if (++attempts === 1) throw new DOMException('Copy interrupted', 'AbortError');
        document.documentElement.dataset.copiedPin = url;
      },
    } });
  });
  await page.goto('/');
  const share = page.getByRole('button', { name: 'Share the shop location' });
  const status = page.locator('#location').getByRole('status');
  await share.press('Enter');
  await expect(status).toContainText('Open Google Maps');
  await expect(share).toBeFocused();
  await expect(share).toBeEnabled();
  await share.press('Enter');
  await expect(status).toHaveText('Google Maps link copied.');
  await expect(page.locator('html')).toHaveAttribute('data-copied-pin', 'https://maps.app.goo.gl/141XQMZtooLVQQN29?g_st=ic');
});
