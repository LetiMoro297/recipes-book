import { expect, test } from '@playwright/test';

test('manifest is linked and valid', async ({ page, request }) => {
	await page.goto('/');
	const href = await page.locator('link[rel=manifest]').getAttribute('href');
	const response = await request.get(href!);
	expect(response.status()).toBe(200);
	const manifest = await response.json();
	expect(manifest).toMatchObject({ display: 'standalone', start_url: '/' });
	for (const key of ['name', 'short_name', 'theme_color', 'background_color']) {
		expect(manifest[key]).toBeTruthy();
	}
	const sizes = manifest.icons.map((icon: { sizes: string }) => icon.sizes);
	expect(sizes).toEqual(expect.arrayContaining(['192x192', '512x512']));
	expect(manifest.icons.some((icon: { purpose?: string }) => icon.purpose === 'maskable')).toBe(
		true
	);
});

test('icons are reachable and have the declared size', async ({ page, request }) => {
	await page.goto('/');
	const manifest = await (await request.get('/manifest.webmanifest')).json();
	for (const icon of manifest.icons) {
		const response = await request.get(icon.src);
		expect(response.status()).toBe(200);
		expect(response.headers()['content-type']).toMatch(/^image\//);
		const png = await response.body();
		const [width, height] = icon.sizes.split('x').map(Number);
		expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([width, height]);
	}
});

test('service worker is active and controls the page after a reload; responses are unchanged', async ({
	page,
	request
}) => {
	const before = await (await request.get('/')).text();
	await page.goto('/');
	await page.evaluate(() => navigator.serviceWorker.ready);
	await page.reload();
	expect(await page.evaluate(() => navigator.serviceWorker.controller?.state)).toBe('activated');
	expect(await page.evaluate(async () => (await fetch('/')).text())).toBe(before);
});

test('installable on localhost (Chromium only)', async ({ page, browserName }) => {
	test.skip(browserName !== 'chromium', 'Page.getInstallabilityErrors is a Chromium protocol call');
	await page.goto('/');
	await page.evaluate(() => navigator.serviceWorker.ready);
	const cdp = await page.context().newCDPSession(page);
	const { installabilityErrors } = await cdp.send('Page.getInstallabilityErrors');
	expect(installabilityErrors).toEqual([]);
});
