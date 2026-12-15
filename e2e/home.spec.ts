import { expect, test } from '@playwright/test';

const title = /<title>([^<]*)<\/title>/;
const headerLink =
	/<header[^>]*>[\s\S]*<a href="\/"[^>]*>Ricettario collaborativo<\/a>[\s\S]*<\/header>/;

const headerOf = (html: string) => html.match(/<header[^>]*>[\s\S]*?<\/header>/)![0];
const mainOf = (html: string) => html.match(/<main[^>]*>([\s\S]*)<\/main>/)![1];

test('home page: 200, title, one h1 then the box link, language, viewport', async ({ request }) => {
	const response = await request.get('/', { maxRedirects: 0 });
	expect(response.status()).toBe(200);
	const html = await response.text();
	expect(html.match(title)?.[1]).toBe('Ricettario collaborativo');
	expect(html).toContain('<html lang="it">');
	expect(html).toMatch(
		/<meta name="viewport" content="width=device-width, initial-scale=1"\s*\/?>/
	);
	const main = mainOf(html);
	expect(main.match(/<h1/g)).toHaveLength(1);
	expect(main.indexOf('<h1')).toBeLessThan(main.indexOf('<a '));
});

test('the home header has no link to the home and no site name', async ({ request }) => {
	const header = headerOf(await (await request.get('/')).text());
	expect(header).not.toContain('href="/"');
	expect(header).not.toContain('Ricettario collaborativo');
});

test('the box is one plain link to the card index, served, with no visible text', async ({
	request
}) => {
	const main = mainOf(await (await request.get('/')).text());
	const links = [...main.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)];
	expect(links).toHaveLength(1);
	const [, attributes, content] = links[0];
	expect(attributes).toContain('href="/schedario"');
	expect(attributes).toContain('aria-label="Apri lo schedario"');
	expect(
		content
			.replace(/<\/?div\b[^>]*>/g, '')
			.replace(/<img\b[^>]*>/g, '')
			.trim()
	).toBe('');
	const images = [...content.matchAll(/<img\b([^>]*)>/g)].map((m) => m[1]);
	expect(images).toHaveLength(3);
	for (const attributes of images) {
		expect(attributes).toContain('alt=""');
		expect(attributes).toContain('width="1200"');
		expect(attributes).toContain('height="900"');
		const src = attributes.match(/src="([^"]+)"/)![1];
		expect(src).toMatch(/^\//);
		const image = await request.get(src);
		expect(image.status(), src).toBe(200);
		expect(image.headers()['content-type'], src).toBe('image/png');
	}
	const card = await request.get('/schedario');
	expect(card.status()).toBe(200);
	expect(await card.text()).toContain('<title>Schedario – Ricettario collaborativo</title>');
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

test('an unknown recipe is the 404 page', async ({ request }) => {
	const response = await request.get('/ricette/no-such-recipe');
	expect(response.status()).toBe(404);
	expect(await response.text()).toContain('Pagina non trovata');
});

test('the home loads nothing from another origin', async ({ request, baseURL }) => {
	const html = await (await request.get('/')).text();
	expect(html).not.toMatch(/["(]data:/);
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
