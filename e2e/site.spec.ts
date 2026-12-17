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
