import { expect, test } from '@playwright/test';

test('home page: 200, title, no login redirect', async ({ page }) => {
	const response = await page.goto('/');
	expect(response?.status()).toBe(200);
	expect(page.url()).toMatch(/\/$/);
	await expect(page).toHaveTitle(/Recipes Book/);
});

test('anonymous request gets the page directly', async ({ request }) => {
	const response = await request.get('/', { maxRedirects: 0 });
	expect(response.status()).toBe(200);
	expect(await response.text()).toContain('Recipes Book');
});

test('unknown route is a 404', async ({ request }) => {
	expect((await request.get('/no-such-page')).status()).toBe(404);
});
