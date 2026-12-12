import { expect, test, devices } from '@playwright/test';

test('desktop routes, search and heading links use the MDX index', async ({ page }) => {
  await page.goto('/radixip');
  await expect(page.getByRole('heading', { level: 1, name: /RadixIP/ })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Open the interactive simulation' })).toBeVisible();
  await page.getByRole('navigation', { name: 'Documentation' }).getByRole('link', { name: 'Go engine API' }).click();
  await expect(page).toHaveURL(/\/docs\/radixip-go-engine$/);

  await page.getByRole('button', { name: /Search docs/ }).click();
  await page.getByRole('searchbox', { name: 'Search documentation' }).fill('sliding_window_counter');
  await page.getByRole('button', { name: /Five traffic examples/ }).click();
  await expect(page).toHaveURL(/\/docs\/radixip-policy#five-traffic-examples$/);

  await page.goto('/docs/radixip-quickstart#radixip-code-examples');
  await expect(page.locator('#radixip-code-examples')).toBeInViewport();
});

test('copy returns the saved quickstart file byte for byte', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/docs/radixip-go-engine');
  const source = await import('node:fs/promises').then(({ readFile }) =>
    readFile(new URL('../examples/radixip/engine.go', import.meta.url), 'utf8'),
  );
  await page.getByRole('button', { name: 'Copy', exact: true }).click();
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(source);
});

test.describe('mobile', () => {
  test.use({ ...devices['Pixel 7'] });

  test('navigation closes after selection and simulations have their own route', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Toggle navigation' }).click();
    const navigation = page.getByRole('navigation', { name: 'Documentation' }).filter({ visible: true });
    await navigation.getByRole('link', { name: 'Lookup playground' }).click();
    await expect(page).toHaveURL(/\/playgrounds\/radixip$/);
    await expect(page.getByText('This simulation runs in your browser with sample data.')).toBeVisible();
    await page.getByRole('button', { name: '2001:db8:42::1', exact: true }).click();
    await expect(page.locator('output')).toHaveText('2001:db8:42::/48 → Block');
    await expect(page.getByRole('button', { name: 'Toggle navigation' })).toHaveAttribute('aria-expanded', 'false');
  });
});
