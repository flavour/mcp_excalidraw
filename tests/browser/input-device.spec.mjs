import { test, expect } from '@playwright/test';

test('plain wheel zooms by default and Trackpad preference survives a reload', async ({ page }) => {
  await page.goto('/');
  const sync = page.getByRole('button', { name: 'Sync to Backend', exact: true });
  await expect(sync).toBeEnabled();
  const zoom = page.getByRole('button', { name: /^Zoom: \d+%$/ });
  const initialZoom = await zoom.innerText();
  await page.mouse.move(640, 500);
  await page.mouse.wheel(0, -180);
  await expect(zoom).not.toHaveText(initialZoom);

  const openPreferences = async () => {
    await page.getByTestId('main-menu-trigger').click();
    await page.getByText('Preferences', { exact: true }).click();
  };
  await openPreferences();
  await expect(page.getByRole('radio', { name: 'Mouse', exact: true })).toBeChecked();
  await page.getByRole('radio', { name: 'Trackpad', exact: true }).click();
  await expect.poll(() => page.evaluate(() => localStorage.getItem('excalidraw-canvas-input-device')))
    .toBe('trackpad');

  await page.reload();
  await expect(sync).toBeEnabled();
  await openPreferences();
  await expect(page.getByRole('radio', { name: 'Trackpad', exact: true })).toBeChecked();
});
