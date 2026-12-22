import { readdirSync, readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { content, serve } from './support.ts';

test.describe('home with content', () => {
	let site: Awaited<ReturnType<typeof serve>>;

	test.beforeAll(async () => {
		site = await serve(content({ torta: 'Torta' }, { aglio: 'Aglio' }));
	});
	test.afterAll(() => site.stop());

	test('lists nothing from the database', async () => {
		const html = await (await site.get('/')).text();
		expect(html).not.toMatch(/Torta|Aglio|Nessuna ricetta\.|Nessun ingrediente\./);
		expect(html).not.toMatch(/href="\/(ricette|ingredienti)\//);
	});

	test('neither the home, the card index nor the ingredient list has a back link in its content', async () => {
		for (const path of ['/', '/schedario', '/ingredienti']) {
			const html = await (await site.get(path)).text();
			const main = html.match(/<main[\s\S]*<\/main>/)?.[0] ?? '';
			expect(main, path).not.toBe('');
			expect(main, path).not.toMatch(/←|Scheda ricetta/);
		}
	});
});

test('the home is served with an empty database', async () => {
	const site = await serve(content({}, {}));
	try {
		const response = await site.get('/');
		expect(response.status).toBe(200);
		const html = await response.text();
		expect(html).toContain('<title>Ricettario collaborativo</title>');
		expect(html).toContain('aria-label="Apri lo schedario"');
	} finally {
		site.stop();
	}
});

test.describe('photos', () => {
	let site: Awaited<ReturnType<typeof serve>>;

	// The site serves the photos of the repository, so the items with one have the ids of real photos.
	test.beforeAll(async () => {
		site = await serve(
			content(
				{ 'pasta-aglio-olio': 'Pasta', torta: 'Torta', aglio: 'Aglio', pasta: 'Pasta corta' },
				{ aglio: 'Aglio' }
			),
			[
				'recipes/pasta-aglio-olio.webp',
				'recipes/aglio.webp',
				'recipes/pasta.webp',
				'ingredients/aglio.webp'
			]
		);
	});
	test.afterAll(() => site.stop());

	test('serves the bytes of the build with their headers, by section', async () => {
		for (const [path, file] of [
			['/foto/ricette/pasta-aglio-olio', 'recipes/pasta-aglio-olio.webp'],
			['/foto/ingredienti/aglio', 'ingredients/aglio.webp']
		]) {
			const response = await site.get(path);
			const bytes = readFileSync(`content/photos/${file}`);
			expect(response.status, path).toBe(200);
			expect(response.headers.get('content-type')).toBe('image/webp');
			expect(response.headers.get('x-content-type-options')).toBe('nosniff');
			expect(response.headers.get('cache-control')).toBe('private, no-cache');
			expect(Buffer.from(await response.arrayBuffer()).equals(bytes), path).toBe(true);
		}
	});

	test('answers 404 for unknown ids, items without photo, photos not in the build and other sections', async () => {
		for (const path of [
			'/foto/ricette/nope',
			'/foto/ricette/torta',
			// In the database but not in the build: the second is there only as the photo of an ingredient.
			'/foto/ricette/pasta',
			'/foto/ricette/aglio',
			'/foto/recipes/pasta',
			'/foto/ricette',
			'/foto/ricette/pasta/extra'
		])
			expect((await site.get(path)).status, path).toBe(404);
	});

	test('answers 404 for path traversal and never sends a file', async () => {
		for (const path of [
			'/foto/ricette/..%2F..%2Fingredients%2Faglio',
			'/foto/ricette/%2e%2e',
			'/foto/ricette/..%2Fpackage.json'
		]) {
			const response = await site.get(path);
			expect(response.status, path).toBe(404);
			const body = await response.text();
			expect(body, path).not.toContain('recipes-book');
			expect(body, path).not.toContain('WEBP');
		}
	});
});

test('the content of the repository: every page and every photo is served', async ({ request }) => {
	const ids = (folder: string) =>
		readdirSync(folder)
			.filter((name) => !name.startsWith('.'))
			.map((name) => name.replace(/\.\w+$/, ''));
	for (const [kind, section, list] of [
		['recipes', 'ricette', '/schedario'],
		['ingredients', 'ingredienti', '/ingredienti']
	]) {
		const listed = await request.get(list);
		expect(listed.status()).toBe(200);
		const html = await listed.text();
		for (const id of ids(`content/${kind}`)) {
			expect(html, id).toMatch(new RegExp(`href="[^"]*[#/]${id}"`));
			expect((await request.get(`/${section}/${id}`)).status(), id).toBe(200);
		}
		for (const id of ids(`content/photos/${kind}`)) {
			const photo = await request.get(`/foto/${section}/${id}`);
			expect(photo.status(), id).toBe(200);
			const bytes = readFileSync(`content/photos/${kind}/${id}.webp`);
			expect((await photo.body()).equals(bytes), id).toBe(true);
		}
	}
});
