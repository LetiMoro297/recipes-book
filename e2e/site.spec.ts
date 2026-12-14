import { execFileSync } from 'node:child_process';
import { expect, test } from '@playwright/test';
import { content, serve, tempDir } from './support.ts';

const links = (html: string, prefix: string) =>
	[...html.matchAll(new RegExp(`<a href="(${prefix}[^"]*)">([^<]*)</a>`, 'g'))].map((m) => [
		m[1],
		m[2]
	]);
const section = (html: string, name: string) =>
	html.match(new RegExp(`<h2>${name}</h2>([\\s\\S]*?)(?=<h2>|</main>)`))?.[1] ?? '';

test.describe('home with content', () => {
	let site: Awaited<ReturnType<typeof serve>>;
	const photoFiles = {
		'recipes/pasta-aglio-olio.jpg': 'recipe photo',
		'ingredients/aglio.png': 'ingredient photo',
		'recipes/torta.webp': 'webp photo',
		'ingredients/olio.JPG': 'upper-case photo'
	};

	test.beforeAll(async () => {
		site = await serve(
			content(
				{ torta: 'Torta', 'pasta-aglio-olio': 'Pasta aglio e olio' },
				{ olio: 'Olio', aglio: 'Aglio' }
			),
			photoFiles
		);
	});
	test.afterAll(() => site.stop());

	test('both lists, in order, with the paths of the URL scheme', async () => {
		const html = await (await site.get('/')).text();
		expect(html.indexOf('<h2>Ricette</h2>')).toBeLessThan(html.indexOf('<h2>Ingredienti</h2>'));
		expect(links(section(html, 'Ricette'), '/ricette/')).toEqual([
			['/ricette/pasta-aglio-olio', 'Pasta aglio e olio'],
			['/ricette/torta', 'Torta']
		]);
		expect(links(section(html, 'Ingredienti'), '/ingredienti/')).toEqual([
			['/ingredienti/aglio', 'Aglio'],
			['/ingredienti/olio', 'Olio']
		]);
	});

	test('neither the home, the card index nor the ingredient list has a back link', async () => {
		for (const path of ['/', '/schedario', '/ingredienti']) {
			const html = await (await site.get(path)).text();
			expect(html, path).not.toMatch(/←|Scheda ricetta/);
		}
	});

	test('the home reflects a re-import without a restart, and names are text', async () => {
		const next = content({ pane: 'Pane & <burro>' }, { aglio: 'Aglio' });
		execFileSync('node', ['scripts/import-content.ts'], {
			env: { ...process.env, ...site.env, PHOTOS_PATH: tempDir(), CONTENT_PATH: next }
		});
		const html = await (await site.get('/')).text();
		expect(links(section(html, 'Ricette'), '/ricette/')).toEqual([
			['/ricette/pane', 'Pane &amp; &lt;burro>']
		]);
		expect(html).not.toContain('<burro>');
		expect(section(html, 'Ingredienti')).not.toContain('olio');
	});
});

test.describe('photos', () => {
	let site: Awaited<ReturnType<typeof serve>>;
	const photos = {
		'recipes/pasta.jpg': 'recipe photo',
		'ingredients/aglio.png': 'ingredient photo',
		'recipes/aglio.webp': 'recipe aglio photo',
		'ingredients/olio.JPG': 'upper-case photo',
		'ingredients/limone.jpeg': 'jpeg photo'
	};

	test.beforeAll(async () => {
		site = await serve(
			content(
				{ pasta: 'Pasta', torta: 'Torta', aglio: 'Aglio' },
				{ aglio: 'Aglio', olio: 'Olio', limone: 'Limone' }
			),
			photos
		);
	});
	test.afterAll(() => site.stop());

	const photo = async (path: string) => {
		const response = await site.get(path);
		return [response.status, response.headers.get('content-type'), await response.text()];
	};

	test('serves the bytes with the content type, by section', async () => {
		expect(await photo('/foto/ricette/pasta')).toEqual([200, 'image/jpeg', 'recipe photo']);
		expect(await photo('/foto/ingredienti/aglio')).toEqual([200, 'image/png', 'ingredient photo']);
		expect(await photo('/foto/ricette/aglio')).toEqual([200, 'image/webp', 'recipe aglio photo']);
		expect(await photo('/foto/ingredienti/olio')).toEqual([200, 'image/jpeg', 'upper-case photo']);
		expect(await photo('/foto/ingredienti/limone')).toEqual([200, 'image/jpeg', 'jpeg photo']);
		const headers = (await site.get('/foto/ricette/pasta')).headers;
		expect(headers.get('content-length')).toBe(String('recipe photo'.length));
		expect(headers.get('x-content-type-options')).toBe('nosniff');
		expect(headers.get('cache-control')).toBe('no-cache');
	});

	test('answers 404 for unknown ids, items without photo and other sections', async () => {
		for (const path of [
			'/foto/ricette/nope',
			'/foto/ricette/torta',
			'/foto/recipes/pasta',
			'/foto/ricette',
			'/foto/ricette/pasta/extra'
		])
			expect((await site.get(path)).status, path).toBe(404);
	});

	test('answers 404 for path traversal and never sends another file', async () => {
		for (const path of [
			'/foto/ricette/..%2F..%2Fingredients%2Faglio',
			'/foto/ricette/%2e%2e',
			'/foto/ricette/..%2Fpackage.json',
			'/foto/ricette/..%2F..%2Fsecret.txt'
		]) {
			const [status, , body] = await photo(path);
			expect(status, path).toBe(404);
			expect(body, path).not.toContain('secret');
			expect(body, path).not.toContain('recipes-book');
		}
	});

	test('answers 404 when the file was removed after the import', async () => {
		const { rmSync } = await import('node:fs');
		rmSync(`${site.env.PHOTOS_PATH}/recipes/pasta.jpg`);
		expect((await site.get('/foto/ricette/pasta')).status).toBe(404);
	});
});

test.describe('home without content', () => {
	test('shows the empty messages and no link', async () => {
		const site = await serve(content({}, {}));
		try {
			const response = await site.get('/');
			expect(response.status).toBe(200);
			const html = await response.text();
			expect(section(html, 'Ricette')).toContain('Nessuna ricetta.');
			expect(section(html, 'Ingredienti')).toContain('Nessun ingrediente.');
			expect(html).not.toMatch(/href="\/(ricette|ingredienti)\//);
		} finally {
			site.stop();
		}
	});

	test('shows the ingredients when there is no recipe', async () => {
		const site = await serve(content({}, { aglio: 'Aglio' }));
		try {
			const html = await (await site.get('/')).text();
			expect(section(html, 'Ricette')).toContain('Nessuna ricetta.');
			expect(links(section(html, 'Ingredienti'), '/ingredienti/')).toEqual([
				['/ingredienti/aglio', 'Aglio']
			]);
		} finally {
			site.stop();
		}
	});
});
