import { execFileSync } from 'node:child_process';
import { expect, test } from '@playwright/test';
import { content, serve, tempDir } from './support.ts';

type Site = Awaited<ReturnType<typeof serve>>;

const all = (text: string, pattern: RegExp) => [...text.matchAll(pattern)].map((m) => m[1]);
/** The `[href, text]` of the links of the page content to an ingredient. */
const links = (html: string) =>
	[
		...(html.match(/<main[\s\S]*<\/main>/)?.[0] ?? '').matchAll(
			/<a href="(\/ingredienti\/[^"]*)">([^<]*)<\/a>/g
		)
	].map((m) => [m[1], m[2]]);
const reimport = (site: Site, ingredients: Record<string, string>) =>
	execFileSync('node', ['scripts/import-content.ts'], {
		env: {
			...process.env,
			...site.env,
			PHOTOS_PATH: tempDir(),
			CONTENT_PATH: content({}, ingredients)
		}
	});

test.describe('ingredient list', () => {
	let site: Site;

	test.beforeAll(async () => {
		site = await serve(content({}, { olio: 'Olio', aglio: 'Aglio' }));
	});
	test.afterAll(() => site.stop());

	test('page served: 200, title, one visible h1, the links in order', async () => {
		const response = await site.get('/ingredienti');
		expect(response.status).toBe(200);
		const html = await response.text();
		expect(html.match(/<title>([^<]*)<\/title>/)?.[1]).toBe(
			'Ingredienti – Ricettario collaborativo'
		);
		expect(html.match(/<h1[ >]/g)).toHaveLength(1);
		expect(html).toMatch(/<h1(?! class="sr-only")[^>]*>Ingredienti<\/h1>/);
		expect(links(html)).toEqual([
			['/ingredienti/aglio', 'Aglio'],
			['/ingredienti/olio', 'Olio']
		]);
		expect(html).not.toContain('←');
	});

	test('the links are served', async () => {
		for (const [href, name] of links(await (await site.get('/ingredienti')).text())) {
			const response = await site.get(href);
			expect(response.status, href).toBe(200);
			expect(await response.text(), href).toMatch(new RegExp(`<h1[^>]*>${name}</h1>`));
		}
	});

	test('nothing comes from another origin', async () => {
		const base = `${site.url}/ingredienti`;
		const html = await (await fetch(base)).text();
		const references = [
			...all(html, /(?:href|src)="([^"]+)"/g),
			...all(html, /url\(\s*['"]?([^'")]+)/g)
		];
		for (const sheet of references.filter((r) => /\.css(\?|$)/.test(r))) {
			const css = await (await fetch(new URL(sheet, base))).text();
			references.push(...all(css, /url\(\s*['"]?([^'")]+)/g));
		}
		expect(references.length).toBeGreaterThan(0);
		for (const reference of references)
			expect(new URL(reference, base).origin, reference).toBe(site.url);
	});

	test('reflects a re-import without a restart, names as text, in Italian order', async () => {
		reimport(site, {
			zucca: 'Zucca',
			banana: 'banana',
			aglio: 'Aglio',
			acini: 'àcini',
			pepe: 'Sale & <pepe>'
		});
		const html = await (await site.get('/ingredienti')).text();
		expect(links(html).map(([, name]) => name)).toEqual([
			'àcini',
			'Aglio',
			'banana',
			'Sale &amp; &lt;pepe>',
			'Zucca'
		]);
		expect(html).not.toContain('<pepe>');
	});

	test('empty database: the message and no link', async () => {
		reimport(site, {});
		const response = await site.get('/ingredienti');
		expect(response.status).toBe(200);
		const html = await response.text();
		expect(html).toContain('Nessun ingrediente.');
		expect(html).not.toContain('href="/ingredienti/');
	});
});
