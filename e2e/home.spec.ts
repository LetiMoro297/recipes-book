import { expect, test } from '@playwright/test';

test('home page: 200, title, no login redirect', async ({ request }) => {
	const response = await request.get('/', { maxRedirects: 0 });
	expect(response.status()).toBe(200);
	expect(await response.text()).toMatch(/<title>[^<]*Recipes Book[^<]*<\/title>/);
});

test('unknown route is a 404', async ({ request }) => {
	expect((await request.get('/no-such-page')).status()).toBe(404);
});
