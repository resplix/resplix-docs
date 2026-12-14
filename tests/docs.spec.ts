import { expect, test } from '@playwright/test';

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
  await expect(page.locator('pre code.language-go span[style*="color"]').first()).toBeVisible();
  await page.locator('pre code.language-go').first().locator('xpath=../../..')
    .getByRole('button', { name: 'Copy', exact: true }).click();
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(source);
});

test('shell, environment, YAML and Rust fences have colored tokens', async ({ page }) => {
  await page.goto('/docs/radixip-distributed');
  await expect(page.locator('pre code.language-bash span[style*="color"]').first()).toBeVisible();
  await expect(page.locator('pre code[class="language-.env"] span[style*="color"]').first()).toBeVisible();

  await page.goto('/docs/radixip-policy');
  await expect(page.locator('pre code.language-yaml span[style*="color"]').first()).toBeVisible();

  await page.goto('/docs/radixip-rust-engine');
  await expect(page.locator('pre code.language-rust span[style*="color"]').first()).toBeVisible();
});

test.describe('mobile', () => {
  test.use({ viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true });

  test('navigation closes after selection and the RadixIP WASM playground updates trie rules', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Toggle navigation' }).click();
    const navigation = page.getByRole('navigation', { name: 'Documentation' }).filter({ visible: true });
    await navigation.getByRole('link', { name: 'Lookup playground' }).click();
    await expect(page).toHaveURL(/\/playgrounds\/radixip$/);
    await expect(page.getByText(/Engine ready · 5 prefixes loaded/)).toBeVisible();
    await page.getByRole('button', { name: '2001:db8:42::1', exact: true }).click();
    await expect(page.getByText('Longest match:').locator('strong')).toHaveText('2001:db8:42::/48');
    await expect(page.getByText('Decision:').locator('strong')).toHaveText('Block');

    await page.getByLabel('CIDR prefix').fill('198.51.100.128/25');
    await page.getByLabel('Decision').selectOption('Allow');
    await page.getByRole('button', { name: 'Add rule' }).click();
    await page.getByLabel('Look up an IPv4 or IPv6 address').fill('198.51.100.200');
    await page.getByRole('button', { name: 'Find longest match' }).click();
    await expect(page.getByText('Longest match:').locator('strong')).toHaveText('198.51.100.128/25');
    await expect(page.getByText('Decision:').locator('strong')).toHaveText('Allow');

    await page.getByRole('button', { name: 'Remove 198.51.100.128/25' }).click();
    await expect(page.getByText('Longest match:').locator('strong')).toHaveText('198.51.100.0/24');
    await expect(page.getByText('Decision:').locator('strong')).toHaveText('Block');
    await expect(page.getByRole('button', { name: 'Toggle navigation' })).toHaveAttribute('aria-expanded', 'false');
  });
});
