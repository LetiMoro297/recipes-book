import { expect, test } from '@playwright/test';

test('manifest is linked from the home page and valid', async ({ request }) => {
	const html = await (await request.get('/')).text();
	const href = html.match(/<link[^>]*rel="manifest"[^>]*href="([^"]+)"/)?.[1];
	expect(href).toBeTruthy();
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

test('manifest identity matches the site and the theme-color meta tag', async ({ request }) => {
	const html = await (await request.get('/')).text();
	const meta = html.match(/<meta name="theme-color" content="([^"]+)"/)?.[1];
	const manifest = await (await request.get('/manifest.webmanifest')).json();
	expect(manifest).toMatchObject({ name: 'Ricettario collaborativo', short_name: 'Ricettario' });
	expect(manifest.theme_color).toBe(meta);
});

test('icons are served with the declared size', async ({ request }) => {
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

test('the service worker script is served as JavaScript', async ({ request }) => {
	const response = await request.get('/service-worker.js');
	expect(response.status()).toBe(200);
	expect(response.headers()['content-type']).toMatch(/javascript/);
});

test('the home page and its scripts register no service worker', async ({ request }) => {
	const html = await (await request.get('/')).text();
	const registration = /serviceWorker\s*\.\s*register/;
	expect(html).not.toMatch(registration);
	// Module preloads and the dynamic imports of the inline script.
	const scripts = [...new Set(html.match(/[\w./-]*_app\/immutable\/[\w./-]+\.js/g))];
	expect(scripts.length).toBeGreaterThan(0);
	for (const script of scripts) {
		const response = await request.get(new URL(script, 'http://site/').pathname);
		expect(response.status()).toBe(200);
		expect(await response.text(), script).not.toMatch(registration);
	}
});
