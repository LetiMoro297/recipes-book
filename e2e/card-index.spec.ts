import { execFileSync } from 'node:child_process';
import { expect, test } from '@playwright/test';
import { content, serve, tempDir } from './support.ts';

type Site = Awaited<ReturnType<typeof serve>>;

const headerLink =
	/<header[^>]*>[\s\S]*<a href="\/"[^>]*>Ricettario collaborativo<\/a>[\s\S]*<\/header>/;
const all = (text: string, pattern: RegExp) => [...text.matchAll(pattern)].map((m) => m[1]);
/** The HTML of a page without comments and without the scoping classes of Svelte. */
const page = async (site: Site, path = '/schedario') =>
	(await (await site.get(path)).text())
		.replace(/<!--.*?-->/g, '')
		.replace(/ ?svelte-\w+/g, '')
		.replace(/class="\s+/g, 'class="')
		.replace(/ class=""/g, '');
const letters = (html: string) => all(html, /class="divider"><span>([A-Z])</g);
/** The ids of the tabs after each divider that has any. */
const filed = (html: string) =>
	Object.fromEntries(
		html
			.split('class="divider"')
			.slice(1)
			.map((part) => [part.match(/<span>([A-Z])</)![1], all(part, /href="\/schedario#([^"]+)"/g)])
			.filter(([, ids]) => ids.length)
	);
const alphabet = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];

test.describe('card index', () => {
	let site: Site;

	test.beforeAll(async () => {
		site = await serve(
			content(
				{
					'pasta-aglio-olio': { title: 'Pasta aglio e olio', indexTitle: 'aglio e olio' },
					'spaghetti-aglio-olio': { title: 'Spaghetti aglio e olio', indexTitle: 'aglio e olio' },
					pane: { title: 'Pane & <burro>', ingredients: ['aglio', 'uova'] },
					eclair: { title: 'Éclair al caffè', ingredients: ['speck'] }
				},
				{
					aglio: 'Aglio',
					uova: { name: 'Uova', diet: 'vegetarian' },
					speck: { name: 'Speck', diet: 'none' }
				}
			),
			{ 'recipes/pasta-aglio-olio.jpg': 'photo', 'recipes/eclair.png': 'photo' }
		);
	});
	test.afterAll(() => site.stop());

	test('the page is served with its title, header and hidden h1', async () => {
		const response = await site.get('/schedario');
		expect(response.status).toBe(200);
		const html = await response.text();
		expect(html).toContain('<title>Schedario – Ricettario collaborativo</title>');
		expect(html).toMatch(headerLink);
		expect(html.match(/<h1/g)).toHaveLength(1);
		expect(html).toMatch(/<h1 class="sr-only[^"]*">Schedario<\/h1>/);
	});

	test('the recipes are filed by index key under the 26 dividers', async () => {
		const html = await page(site);
		expect(letters(html)).toEqual(alphabet);
		expect(filed(html)).toEqual({
			A: ['pasta-aglio-olio', 'spaghetti-aglio-olio'],
			E: ['eclair'],
			P: ['pane']
		});
		expect(html).toContain(
			'<a href="/schedario#pasta-aglio-olio" data-diet="vegan">Pasta <strong>aglio e olio</strong></a>'
		);
		expect(html).toContain('href="/schedario#pane" data-diet="vegetarian"');
		expect(html).toContain('href="/schedario#eclair" data-diet="none"');
	});

	test('the box is rendered with no open card', async () => {
		const html = await page(site);
		expect(html).not.toMatch(/<dialog|card-title/);
	});

	test('titles are text', async () => {
		const html = await page(site);
		expect(html).toContain('<strong>Pane &amp; &lt;burro></strong>');
		expect(html).not.toContain('<burro>');
	});

	test('nothing comes from another origin', async () => {
		const base = `${site.url}/schedario`;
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

	test('the page reflects a re-import without a restart', async () => {
		const next = content({ pane: 'Pane nuovo' }, { aglio: 'Aglio' });
		execFileSync('node', ['scripts/import-content.ts'], {
			env: { ...process.env, ...site.env, PHOTOS_PATH: tempDir(), CONTENT_PATH: next }
		});
		const html = await page(site);
		expect(html).toContain('<strong>Pane nuovo</strong>');
		expect(filed(html)).toEqual({ P: ['pane'] });
	});
});

test('the card index of an empty database has the 26 dividers and no link', async () => {
	const site = await serve(content({}, {}));
	try {
		const response = await site.get('/schedario');
		expect(response.status).toBe(200);
		const html = await page(site);
		expect(letters(html)).toEqual(alphabet);
		expect(html).not.toMatch(/href="\/(schedario#|ricette\/)/);
	} finally {
		site.stop();
	}
});
