import { expect, test } from '@playwright/test';

const title = /<title>([^<]*)<\/title>/;
const headerLink =
	/<header[^>]*>[\s\S]*<a href="\/"[^>]*>Ricettario collaborativo<\/a>[\s\S]*<\/header>/;

test('home page: 200, title, language, header, viewport', async ({ request }) => {
	const response = await request.get('/', { maxRedirects: 0 });
	expect(response.status()).toBe(200);
	const html = await response.text();
	expect(html.match(title)?.[1]).toBe('Ricettario collaborativo');
	expect(html).toContain('<html lang="it">');
	expect(html).toMatch(headerLink);
	expect(html).toMatch(
		/<meta name="viewport" content="width=device-width, initial-scale=1"\s*\/?>/
	);
});

test('unknown route is a 404 page with the header and a link to the home', async ({ request }) => {
	const response = await request.get('/no-such-page');
	expect(response.status()).toBe(404);
	const html = await response.text();
	expect(html.match(title)?.[1]).toBe('Pagina non trovata – Ricettario collaborativo');
	expect(html).toContain('Pagina non trovata');
	expect(html).toMatch(headerLink);
	expect(html).toContain('href="/"');
});

test('the pages of the next changes are not found yet', async ({ request }) => {
	for (const path of ['/ricette/pasta-aglio-olio', '/ingredienti/aglio']) {
		const response = await request.get(path);
		expect(response.status(), path).toBe(404);
		expect(await response.text()).toContain('Pagina non trovata');
	}
});

test('the home loads nothing from another origin', async ({ request, baseURL }) => {
	const html = await (await request.get('/')).text();
	const files = [...html.matchAll(/(?:href|src)="([^"]+)"/g)].map((m) => m[1]);
	const sheets = files.filter((f) => /\.css(\?|$)/.test(f));
	expect(sheets.length).toBeGreaterThan(0);
	const references = [...files];
	for (const sheet of sheets) {
		const css = await (await request.get(new URL(sheet, baseURL).href)).text();
		expect(css).not.toContain('@font-face');
		references.push(...[...css.matchAll(/url\(\s*['"]?([^'")]+)/g)].map((m) => m[1]));
		references.push(...[...css.matchAll(/@import\s+['"]?([^'";\s]+)/g)].map((m) => m[1]));
	}
	for (const reference of references) {
		expect(new URL(reference, baseURL).origin, reference).toBe(new URL(baseURL!).origin);
	}
});
